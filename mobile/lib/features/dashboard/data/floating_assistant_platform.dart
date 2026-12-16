// Bridge to the native Android floating-assistant service.
//
// The overlay bubble is a real SYSTEM_ALERT_WINDOW view owned by a foreground
// service, so it keeps working after the Flutter activity is gone. Only the
// enable/disable toggle and tap actions cross this channel.
import 'dart:io';

import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

enum FloatingAssistantAction { scan, upload }

class FloatingAssistantPlatform {
  const FloatingAssistantPlatform();

  static const _channel = MethodChannel('yene_verify/floating_assistant');

  Future<bool> isSupported() async {
    if (!Platform.isAndroid) return false;
    try {
      return await _channel.invokeMethod<bool>('isSupported') ?? true;
    } on MissingPluginException {
      return false;
    } catch (_) {
      return false;
    }
  }

  Future<bool> hasOverlayPermission() async {
    if (!Platform.isAndroid) return false;
    try {
      return await _channel.invokeMethod<bool>('hasOverlayPermission') ?? false;
    } catch (_) {
      return false;
    }
  }

  Future<void> requestOverlayPermission() async {
    if (!Platform.isAndroid) return;
    try {
      await _channel.invokeMethod<void>('requestOverlayPermission');
    } catch (_) {
      // The settings screen may not exist on heavily customized ROMs; the
      // dashboard copy still tells the user where to grant the permission.
    }
  }

  Future<bool> isEnabled() async {
    if (!Platform.isAndroid) return false;
    try {
      return await _channel.invokeMethod<bool>('isEnabled') ?? false;
    } catch (_) {
      return false;
    }
  }

  Future<bool> setEnabled(bool enabled) async {
    if (!Platform.isAndroid) return false;
    try {
      return await _channel.invokeMethod<bool>(
            'setEnabled',
            enabled,
          ) ??
          false;
    } catch (_) {
      return false;
    }
  }

  Future<FloatingAssistantAction?> consumePendingAction() async {
    if (!Platform.isAndroid) return null;
    try {
      final raw = await _channel.invokeMethod<String>('consumePendingAction');
      return _parse(raw);
    } catch (_) {
      return null;
    }
  }

  Future<void> clearPendingAction() async {
    if (!Platform.isAndroid) return;
    try {
      await _channel.invokeMethod<void>('clearPendingAction');
    } catch (_) {
      // Best effort: a stale action would only reopen Verify on next launch.
    }
  }

  /// Installs the receiver for taps on the overlay while the app is running.
  /// Pass null to release the channel.
  void setActionHandler(
    void Function(FloatingAssistantAction action)? handler,
  ) {
    if (handler == null) {
      _channel.setMethodCallHandler(null);
      return;
    }
    _channel.setMethodCallHandler((call) async {
      if (call.method != 'onAction') return null;
      final action =
          _parse(call.arguments is String ? call.arguments as String : null);
      if (action == null) return null;
      // The listener decides whether the action can run yet. If the session is
      // still locked, the native pending action stays queued and is drained as
      // soon as auth unlocks.
      handler(action);
      return null;
    });
  }

  FloatingAssistantAction? _parse(String? raw) {
    return switch (raw) {
      'camera' => FloatingAssistantAction.scan,
      'gallery' => FloatingAssistantAction.upload,
      _ => null,
    };
  }
}

final floatingAssistantPlatformProvider = Provider<FloatingAssistantPlatform>(
  (ref) => const FloatingAssistantPlatform(),
);
