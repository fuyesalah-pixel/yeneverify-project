// Floating assistant state (Android overlay bubble).
//
// The bubble itself lives in a native foreground service so it survives the
// app being closed. Flutter only needs to know whether the service is running,
// whether the overlay/notification permissions are in place, and how to turn
// it on or off.
import 'dart:io';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:permission_handler/permission_handler.dart';

import '../../data/floating_assistant_platform.dart';

class FloatingAssistantState {
  const FloatingAssistantState({
    this.supported = false,
    this.enabled = false,
    this.overlayGranted = false,
    this.notificationsGranted = true,
    this.busy = false,
    this.failed = false,
  });

  /// True only on Android builds where the native channel is registered.
  final bool supported;

  /// The user asked for the assistant and the native service is running.
  final bool enabled;

  /// SYSTEM_ALERT_WINDOW was granted in Android settings.
  final bool overlayGranted;

  /// POST_NOTIFICATIONS (Android 13+) allows the foreground notification.
  final bool notificationsGranted;

  final bool busy;

  /// The last enable attempt failed (usually because overlay access is off).
  final bool failed;

  /// The bubble is only useful when the service is wanted and Android still
  /// allows it to draw over other apps.
  bool get active => supported && enabled && overlayGranted;

  bool get needsPermission => supported && !overlayGranted;

  FloatingAssistantState copyWith({
    bool? supported,
    bool? enabled,
    bool? overlayGranted,
    bool? notificationsGranted,
    bool? busy,
    bool? failed,
  }) {
    return FloatingAssistantState(
      supported: supported ?? this.supported,
      enabled: enabled ?? this.enabled,
      overlayGranted: overlayGranted ?? this.overlayGranted,
      notificationsGranted: notificationsGranted ?? this.notificationsGranted,
      busy: busy ?? this.busy,
      failed: failed ?? this.failed,
    );
  }
}

class FloatingAssistantNotifier extends AsyncNotifier<FloatingAssistantState> {
  /// Set when the user turns the switch on but Android still has to grant the
  /// "display over other apps" permission. The toggle completes automatically
  /// when the app resumes with the permission in place.
  bool _enableAfterPermission = false;

  FloatingAssistantPlatform get _platform =>
      ref.read(floatingAssistantPlatformProvider);

  @override
  Future<FloatingAssistantState> build() => _read();

  Future<FloatingAssistantState> _read() async {
    final supported = await _platform.isSupported();
    if (!supported) return const FloatingAssistantState();

    final results = await Future.wait<bool>([
      _platform.isEnabled(),
      _platform.hasOverlayPermission(),
      _notificationPermission(),
    ]);
    return FloatingAssistantState(
      supported: true,
      enabled: results[0],
      overlayGranted: results[1],
      notificationsGranted: results[2],
    );
  }

  Future<bool> _notificationPermission() async {
    if (!Platform.isAndroid) return true;
    try {
      final status = await Permission.notification.status;
      return status.isGranted || status.isLimited;
    } catch (_) {
      // Older Android versions have no runtime notification permission.
      return true;
    }
  }

  /// Re-reads native state. Called when the app resumes so returning from the
  /// Android "display over other apps" settings is reflected immediately.
  Future<void> refresh() async {
    final previous = state.valueOrNull;
    if (previous != null) {
      state = AsyncData(previous.copyWith(busy: true, failed: false));
    }
    final next = await AsyncValue.guard(_read);
    state = next;

    final value = next.valueOrNull;
    if (_enableAfterPermission && value != null && value.supported) {
      if (value.enabled || !value.overlayGranted) {
        // Already running, or still waiting for the user to grant access.
        if (value.enabled) _enableAfterPermission = false;
        return;
      }
      _enableAfterPermission = false;
      await enable();
    }
  }

  Future<void> openOverlaySettings() async {
    await _platform.requestOverlayPermission();
  }

  Future<bool> enable() async {
    final current = state.valueOrNull ?? await future;
    if (!current.supported || current.busy) return false;

    state = AsyncData(current.copyWith(busy: true, failed: false));

    if (!current.overlayGranted) {
      _enableAfterPermission = true;
      await _platform.requestOverlayPermission();
      final overlayNow = await _platform.hasOverlayPermission();
      if (!overlayNow) {
        // The user is in Android settings right now. Do not flag this as a
        // failure; refresh() finishes the toggle when they come back.
        state = AsyncData(
          current.copyWith(
            busy: false,
            overlayGranted: false,
            failed: false,
          ),
        );
        return false;
      }
    }

    await _requestNotifications();
    _enableAfterPermission = false;

    final started = await _platform.setEnabled(true);
    final next = await _read();
    final enabled = started && next.enabled;
    state = AsyncData(
      next.copyWith(busy: false, failed: !enabled),
    );
    return enabled;
  }

  Future<void> disable() async {
    final current = state.valueOrNull ?? await future;
    if (!current.supported || current.busy) return;

    _enableAfterPermission = false;
    state = AsyncData(current.copyWith(busy: true, failed: false));
    await _platform.setEnabled(false);
    await _platform.clearPendingAction();
    final next = await _read();
    state = AsyncData(next.copyWith(busy: false));
  }

  Future<void> _requestNotifications() async {
    if (!Platform.isAndroid) return;
    try {
      final status = await Permission.notification.status;
      if (!status.isGranted && !status.isLimited) {
        await Permission.notification.request();
      }
    } catch (_) {
      // A denied notification permission does not prevent the overlay on
      // Android versions below 13; the native service still starts.
    }
  }
}

final floatingAssistantProvider =
    AsyncNotifierProvider<FloatingAssistantNotifier, FloatingAssistantState>(
  FloatingAssistantNotifier.new,
);
