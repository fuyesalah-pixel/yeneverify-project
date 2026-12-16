// Global bridge between the native floating assistant and Flutter.
//
// Installed above the router so it can receive a bubble action while any tab
// is visible, switch to Verify, and hand the intent to that screen.
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/router/app_router.dart';
import '../../../auth/domain/auth_notifier.dart';
import '../../../verify/presentation/providers/verify_action_provider.dart';
import '../../data/floating_assistant_platform.dart';
import '../providers/floating_assistant_provider.dart';

class FloatingAssistantActionBinder extends ConsumerStatefulWidget {
  const FloatingAssistantActionBinder({super.key, required this.child});

  final Widget child;

  @override
  ConsumerState<FloatingAssistantActionBinder> createState() =>
      _FloatingAssistantActionBinderState();
}

class _FloatingAssistantActionBinderState
    extends ConsumerState<FloatingAssistantActionBinder>
    with WidgetsBindingObserver {
  bool _draining = false;
  late final FloatingAssistantPlatform _platform;

  @override
  void initState() {
    super.initState();
    _platform = ref.read(floatingAssistantPlatformProvider);
    WidgetsBinding.instance.addObserver(this);
    _platform.setActionHandler(_handleAction);
    // A bubble tap that cold-started the app leaves a pending action natively;
    // pick it up once the first frame is ready.
    WidgetsBinding.instance.addPostFrameCallback((_) => _drainPending());
  }

  @override
  void dispose() {
    _platform.setActionHandler(null);
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state != AppLifecycleState.resumed) return;
    // Returning from Android overlay/notification settings: re-read the
    // permission state and catch any action queued while we were away.
    unawaited(ref.read(floatingAssistantProvider.notifier).refresh());
    unawaited(_drainPending());
  }

  void _handleAction(FloatingAssistantAction action) {
    if (!mounted || !_sessionReady) return;
    unawaited(_platform.clearPendingAction());
    _dispatch(action);
  }

  Future<void> _drainPending() async {
    if (_draining) return;
    if (!_sessionReady) return;

    _draining = true;
    try {
      final action = await _platform.consumePendingAction();
      if (!mounted || action == null) return;
      _dispatch(action);
    } finally {
      _draining = false;
    }
  }

  bool get _sessionReady {
    final auth = ref.read(authProvider).valueOrNull;
    return auth != null &&
        auth.status == AuthStatus.unlocked &&
        !auth.needsOnboarding;
  }

  void _dispatch(FloatingAssistantAction action) {
    if (!mounted || !_sessionReady) return;
    // A pending action may also arrive from the cold-start drain; make sure
    // the native queue is empty before navigating.
    unawaited(_platform.clearPendingAction());
    ref.read(verifyLaunchActionProvider.notifier).state =
        action == FloatingAssistantAction.scan
            ? VerifyLaunchAction.scan
            : VerifyLaunchAction.upload;
    appRouter.go(Routes.verify);
  }

  @override
  Widget build(BuildContext context) {
    // Cold start: auth may still be resolving when the first drain runs, so
    // retry as soon as the session becomes usable.
    ref.listen<AsyncValue<AuthState>>(authProvider, (previous, next) {
      final auth = next.valueOrNull;
      if (auth != null &&
          auth.status == AuthStatus.unlocked &&
          !auth.needsOnboarding) {
        unawaited(_drainPending());
      }
    });
    return widget.child;
  }
}
