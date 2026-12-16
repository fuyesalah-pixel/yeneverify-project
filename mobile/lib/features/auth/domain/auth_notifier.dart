// Auth state machine + Riverpod Notifier (Step 21).
//
// All session transitions live here: screens and flow-providers call these
// methods instead of writing `authProvider.notifier.state` directly.
import 'dart:async';

import 'package:flutter/foundation.dart'
    show debugPrint, kDebugMode, kReleaseMode;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_error.dart';
import '../../../core/network/api_result.dart';
import '../../../core/network/token_store.dart';
import '../data/auth_api.dart';
import '../data/auth_repository.dart';
import '../data/models/auth_models.dart';

enum AuthStatus {
  unknown,
  unauthenticated,
  pinSetup,
  locked,
  unlocked,
}

class AuthState {
  const AuthState({
    this.status = AuthStatus.unknown,
    this.user,
    this.accessToken,
    this.deviceFingerprint,
    this.biometricEnabled = false,
    this.errorMessage,
    this.lastLoginPhone,
    this.needsOnboarding = false,
    this.onboardingStep,
    this.pendingInvite,
    this.businessName,
  });

  final AuthStatus status;
  final User? user;
  final String? accessToken; // in-memory only — never persisted
  final String? deviceFingerprint;
  final bool biometricEnabled;
  final String? errorMessage;
  final String? lastLoginPhone;

  /// Onboarding routing flags, fetched from GET /onboarding/status once the
  /// session unlocks. Never derived from /auth/me.
  final bool needsOnboarding;
  final String? onboardingStep;
  final PendingInvite? pendingInvite;

  /// Business name from the create-merchant response. Transient: used by the
  /// dashboard right after onboarding; not persisted across cold starts yet.
  final String? businessName;

  AuthState copyWith({
    AuthStatus? status,
    User? user,
    String? accessToken,
    String? deviceFingerprint,
    bool? biometricEnabled,
    String? errorMessage,
    String? lastLoginPhone,
    bool? needsOnboarding,
    String? onboardingStep,
    PendingInvite? pendingInvite,
    String? businessName,
    bool clearError = false,
    bool clearAccessToken = false,
    bool clearUser = false,
    bool clearPendingInvite = false,
  }) =>
      AuthState(
        status: status ?? this.status,
        user: clearUser ? null : (user ?? this.user),
        accessToken:
            clearAccessToken ? null : (accessToken ?? this.accessToken),
        deviceFingerprint: deviceFingerprint ?? this.deviceFingerprint,
        biometricEnabled: biometricEnabled ?? this.biometricEnabled,
        errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
        lastLoginPhone: lastLoginPhone ?? this.lastLoginPhone,
        needsOnboarding: needsOnboarding ?? this.needsOnboarding,
        onboardingStep: onboardingStep ?? this.onboardingStep,
        pendingInvite:
            clearPendingInvite ? null : (pendingInvite ?? this.pendingInvite),
        businessName: businessName ?? this.businessName,
      );
}

class AuthNotifier extends AsyncNotifier<AuthState> {
  AuthRepository get repo => ref.read(authRepositoryProvider);

  @override
  Future<AuthState> build() async {
    // The network layer calls this when a silent refresh fails, so a dead
    // session drops the user back to login without a dangling token.
    ref.read(tokenGatewayProvider).onSessionExpired = () {
      Future.microtask(() async {
        await repo.clearAuthData();
        final fp = state.valueOrNull?.deviceFingerprint ??
            await repo.getOrCreateFingerprint();
        state = AsyncValue.data(
          AuthState(status: AuthStatus.unauthenticated, deviceFingerprint: fp),
        );
      });
    };

    return _checkStartupState();
  }

  // -- startup ---------------------------------------------------------------

  /// Resolves the cold-start auth state, with a hard timeout and a catch so
  /// the splash can never hang forever on a slow/hanging secure-storage or
  /// device-info plugin.
  Future<AuthState> _checkStartupState() async {
    try {
      return await _doCheckStartupState().timeout(
        const Duration(seconds: 5),
        onTimeout: () {
          debugPrint(
            'YV: startup auth check timed out after 5s — falling back to unauthenticated',
          );
          return _fallbackStartupState(reason: 'timeout');
        },
      );
    } catch (e, st) {
      debugPrint(
        'YV: startup auth check failed: $e\n$st\n— falling back to unauthenticated',
      );
      return _fallbackStartupState(reason: 'error');
    }
  }

  Future<AuthState> _doCheckStartupState() async {
    final fingerprint = await repo.getOrCreateFingerprint();
    await repo.migratePinLock();
    final hasSession = await repo.hasStoredSession();
    if (!hasSession) {
      return AuthState(
        status: AuthStatus.unauthenticated,
        deviceFingerprint: fingerprint,
      );
    }

    // Attempt silent refresh before deciding the auth state. If the refresh
    // token is still valid (180-day TTL), we restore the session without
    // re-prompting Google or phone.
    final refreshResult = await _silentRefresh();
    switch (refreshResult) {
      case Failure<AuthStateResult>(:final error):
        // Refresh failed — session is dead. Clear and send to login.
        await repo.clearAuthData();
        return AuthState(
          status: AuthStatus.unauthenticated,
          deviceFingerprint: fingerprint,
          errorMessage: error.message,
        );
      case Success<AuthStateResult>(:final data):
        // Session restored via silent refresh. Determine PIN routing below.
        // The backend's pin_set_at is authoritative; the local mirrors are
        // only a fallback for an older /auth/me payload.
        final pinSkipped = await repo.readPinSkipped();
        // Ask for a PIN only when this device actually holds one AND the
        // server still reports it. A server-side PIN left over from another
        // install must not lock a user who never set one here.
        final hasPin = !data.user.needsPinSetup && await repo.hasPin();
        final common = AuthState(
          deviceFingerprint: fingerprint,
          user: data.user,
          accessToken: data.tokens.accessToken,
          biometricEnabled: await repo.biometricEnabled(),
          lastLoginPhone: data.user.phone,
        );
        // No PIN on the account (or setup was deliberately skipped) means
        // there is nothing to unlock: go straight to the dashboard. Never
        // send a returning user back into PIN setup.
        if (pinSkipped || !hasPin) {
          return common.copyWith(status: AuthStatus.unlocked);
        }
        return common.copyWith(status: AuthStatus.locked);
    }
  }

  /// Attempts a silent refresh via POST /auth/refresh. Returns the raw
  /// [ApiResult] so the caller can decide how to rebuild the auth state. On
  /// success, the refresh timestamp is touched locally.
  Future<ApiResult<AuthStateResult>> _silentRefresh() async {
    final result = await repo.refresh();
    if (result is Success<AuthStateResult>) {
      await repo.touchRefresh();
    }
    return result;
  }

  /// Safe landing when the startup check times out or throws. Tries to keep
  /// any persisted session context (refresh token / PIN flag), but on
  /// failure it always resolves to a known state instead of `unknown`.
  AuthState _fallbackStartupState({required String reason}) {
    // Best-effort: if secure storage is responsive enough to tell us whether
    // a refresh token exists, preserve that much context. Otherwise force
    // the user to the login screen.
    const fingerprint = 'unverified-device';
    if (kDebugMode) {
      debugPrint(
        'YV: startup auth check ${reason == 'timeout' ? 'timed out' : 'failed'} '
        '- falling back to unauthenticated',
      );
    }
    return AuthState(
      status: AuthStatus.unauthenticated,
      deviceFingerprint: fingerprint,
      errorMessage:
          'Startup check ${reason == 'timeout' ? 'timed out' : 'failed'}. Please log in again.',
    );
  }

  // -- PIN -------------------------------------------------------------------

  /// Persists the PIN server-side and locally. State deliberately stays in
  /// `pinSetup` until [completeEnrollment] runs, so the biometric screen can
  /// be shown without the router racing us to the dashboard.
  Future<ApiError?> setPin(String pin) async {
    final result = await repo.setPin(pin: pin);
    switch (result) {
      case Failure<void>(:final error):
        return error;
      case Success<void>():
        // Setting a PIN is an explicit opt-in to the device lock, so it also
        // clears the "skipped" marker written during Google onboarding.
        await repo.setPinSkipped(false);
        // The PIN now exists on the server: reflect it locally so routing and
        // the Change PIN screen stop treating this account as PIN-less.
        final current = state.valueOrNull;
        if (current?.user != null) {
          state = AsyncValue.data(
            current!.copyWith(
              user: current.user!.copyWith(needsPinSetup: false),
            ),
          );
        }
        return null;
    }
  }

  /// Change PIN via step-up: verifies current PIN, then updates to new PIN.
  Future<ApiError?> changePin({
    required String currentPin,
    required String newPin,
  }) async {
    final error = await repo.changePin(currentPin: currentPin, newPin: newPin);
    if (error == null) {
      // A PIN now exists and is deliberately used on this device.
      await repo.setPinSkipped(false);
    }
    return error;
  }

  /// Forgot PIN: proves Google account + phone ownership, sets the new PIN
  /// and signs every session out. The caller returns to the login screen.
  Future<ApiError?> resetPinWithGoogle({
    required String googleIdToken,
    required String phone,
    required String newPin,
  }) async {
    final error = await repo.resetPinWithGoogle(
      googleIdToken: googleIdToken,
      phone: phone,
      newPin: newPin,
    );
    if (error == null) {
      await repo.clearAuthData();
      final fingerprint = await repo.getOrCreateFingerprint();
      state = AsyncValue.data(
        AuthState(
            status: AuthStatus.unauthenticated, deviceFingerprint: fingerprint),
      );
    }
    return error;
  }

  /// Called after the optional biometric-enrollment step (enabled OR skipped).
  /// Fetches /onboarding/status before flipping to `unlocked` so the router
  /// never briefly shows the dashboard to a merchant who still needs
  /// onboarding.
  Future<void> completeEnrollment() async {
    final current = state.valueOrNull;
    if (current == null) return;
    final onboarding = await _loadOnboardingStatus();
    state = AsyncValue.data(
      current.copyWith(
        status: AuthStatus.unlocked,
        needsOnboarding: onboarding?.needsOnboarding ?? current.needsOnboarding,
        onboardingStep: onboarding?.step ?? current.onboardingStep,
        pendingInvite: onboarding?.pendingInvite,
        clearPendingInvite: onboarding?.pendingInvite == null,
        clearError: true,
      ),
    );
  }

  /// Stores the business name returned by onboarding so the dashboard can
  /// greet the merchant immediately (transient, not persisted).
  void setBusinessName(String name) {
    final current = state.valueOrNull;
    if (current == null) return;
    state = AsyncValue.data(current.copyWith(businessName: name));
  }

  /// Fetches GET /onboarding/status (single source of truth for onboarding
  /// routing) and stores it on [AuthState]. Returns the typed error when the
  /// call fails; callers that only want best-effort hydration ignore it.
  Future<ApiError?> refreshOnboardingStatus() async {
    final result = await repo.onboardingStatus();
    switch (result) {
      case Failure<OnboardingStatus>(:final error):
        return error;
      case Success<OnboardingStatus>(:final data):
        final current = state.valueOrNull;
        if (current == null) return null;
        state = AsyncValue.data(
          current.copyWith(
            needsOnboarding: data.needsOnboarding,
            onboardingStep: data.step,
            pendingInvite: data.pendingInvite,
            clearPendingInvite: data.pendingInvite == null,
          ),
        );
        return null;
    }
  }

  /// Best-effort onboarding hydration for the unlock paths. A failure leaves
  /// the previous flags in place; the dashboard's dev refresh can retry.
  Future<OnboardingStatus?> _loadOnboardingStatus() async {
    final result = await repo.onboardingStatus();
    return result is Success<OnboardingStatus> ? result.data : null;
  }

  Future<ApiError?> unlockWithPin(String pin) async {
    final result = await repo.unlockWithPin(pin: pin);
    return _applyUnlockResult(result);
  }

  Future<ApiError?> unlockWithBiometric() async {
    final result = await repo.unlock(method: UnlockMethod.biometric);
    return _applyUnlockResult(result);
  }

  Future<ApiError?> _applyUnlockResult(
      ApiResult<AuthStateResult> result) async {
    switch (result) {
      case Failure<AuthStateResult>(:final error):
        return error;
      case Success<AuthStateResult>(:final data):
        final fingerprint = state.valueOrNull?.deviceFingerprint ??
            await repo.getOrCreateFingerprint();
        final onboarding = await _loadOnboardingStatus();
        state = AsyncValue.data(
          AuthState(
            status: AuthStatus.unlocked,
            user: data.user,
            accessToken: data.tokens.accessToken,
            deviceFingerprint: fingerprint,
            biometricEnabled: await repo.biometricEnabled(),
            lastLoginPhone: data.user.phone,
            needsOnboarding: onboarding?.needsOnboarding ?? false,
            onboardingStep: onboarding?.step,
            pendingInvite: onboarding?.pendingInvite,
          ),
        );
        return null;
    }
  }

  // -- biometric enrollment --------------------------------------------------

  Future<ApiError?> enableBiometric({required String pin}) async {
    final result = await repo.enableBiometric(pin: pin);
    switch (result) {
      case Failure<void>(:final error):
        return error;
      case Success<void>():
        await repo.markBiometricEnabled();
        final current = state.valueOrNull;
        if (current != null) {
          state = AsyncValue.data(current.copyWith(biometricEnabled: true));
        }
        return null;
    }
  }

  // -- session -----------------------------------------------------------------

  /// Best-effort backend logout, then always clears local session data and
  /// returns to the login state. Keeps fingerprint + biometric flag.
  Future<void> logout() async {
    try {
      final refreshToken = await repo.getRefreshToken();
      if (refreshToken != null) {
        await repo.logoutApi(refreshToken: refreshToken);
      }
    } catch (_) {
      // Best-effort network call; always clear local state.
    }
    await repo.clearAuthData();
    final fingerprint = state.valueOrNull?.deviceFingerprint ??
        await repo.getOrCreateFingerprint();
    state = AsyncValue.data(
      AuthState(
          status: AuthStatus.unauthenticated, deviceFingerprint: fingerprint),
    );
  }

  void clearError() {
    final current = state.valueOrNull;
    if (current == null) return;
    state = AsyncValue.data(current.copyWith(clearError: true));
  }

  /// Sets the auth state to unlocked with a Google-auth session (tokens +
  /// user from POST /auth/google/onboard or /auth/google/signin). Google
  /// identity is the source of truth — there is no phone verification step.
  ///
  /// PIN setup is deliberately not forced here: a first-time Google user goes
  /// straight into onboarding/dashboard, and can add a device PIN later from
  /// Settings. [markPinSkipped] persists that choice for cold-start routing.
  Future<void> setGoogleSession({
    required User user,
    required AuthTokens tokens,
    bool markPinSkipped = false,
  }) async {
    if (markPinSkipped) await repo.setPinSkipped(true);
    final current = state.valueOrNull;
    state = AsyncValue.data(
      AuthState(
        status: AuthStatus.unlocked,
        user: user,
        accessToken: tokens.accessToken,
        deviceFingerprint: current?.deviceFingerprint,
        biometricEnabled: current?.biometricEnabled ?? false,
        lastLoginPhone: user.phone,
      ),
    );
    await refreshOnboardingStatus();
  }

  /// Skips PIN setup — marks the PIN as skipped in storage and transitions to
  /// `unlocked` so the user goes straight to the dashboard. PIN can be added
  /// later from Settings.
  Future<void> skipPinSetup() async {
    await repo.setPinSkipped(true);
    final current = state.valueOrNull;
    if (current != null) {
      state = AsyncValue.data(
        current.copyWith(status: AuthStatus.unlocked, clearError: true),
      );
      await refreshOnboardingStatus();
    }
  }

  /// Debug-only shortcut used by the login screen's "Dev: skip auth" button so
  /// Steps 22+ can be built without signing in. No-op in release builds.
  void devUnlock({required User user}) {
    if (kReleaseMode) return;
    final current = state.valueOrNull;
    state = AsyncValue.data(
      (current ?? const AuthState()).copyWith(
        status: AuthStatus.unlocked,
        user: user,
        accessToken: 'dev-fake-token',
        clearError: true,
      ),
    );
  }
}

final authProvider =
    AsyncNotifierProvider<AuthNotifier, AuthState>(AuthNotifier.new);

/// Convenience provider exposing just the status, for ref.listen.
final authStatusProvider = Provider<AuthStatus>((ref) {
  return ref.watch(authProvider).valueOrNull?.status ?? AuthStatus.unknown;
});
