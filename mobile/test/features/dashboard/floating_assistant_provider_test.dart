import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yene_verify/features/dashboard/data/floating_assistant_platform.dart';
import 'package:yene_verify/features/dashboard/presentation/providers/floating_assistant_provider.dart';

class _FakePlatform extends FloatingAssistantPlatform {
  _FakePlatform({
    this.supported = true,
    this.enabled = false,
    this.overlay = true,
  });

  bool supported;
  bool enabled;
  bool overlay;
  int setEnabledCalls = 0;

  @override
  Future<bool> isSupported() async => supported;

  @override
  Future<bool> isEnabled() async => enabled;

  @override
  Future<bool> hasOverlayPermission() async => overlay;

  @override
  Future<void> requestOverlayPermission() async {}

  @override
  Future<bool> setEnabled(bool value) async {
    setEnabledCalls++;
    enabled = value;
    return true;
  }

  @override
  Future<void> clearPendingAction() async {}
}

void main() {
  test('reads the native assistant state', () async {
    final platform = _FakePlatform(enabled: true);
    final container = ProviderContainer(
      overrides: [
        floatingAssistantPlatformProvider.overrideWithValue(platform)
      ],
    );
    addTearDown(container.dispose);

    final state = await container.read(floatingAssistantProvider.future);

    expect(state.supported, isTrue);
    expect(state.enabled, isTrue);
    expect(state.overlayGranted, isTrue);
    expect(state.active, isTrue);
  });

  test('hides the feature when the native channel is unavailable', () async {
    final container = ProviderContainer(
      overrides: [
        floatingAssistantPlatformProvider
            .overrideWithValue(_FakePlatform(supported: false)),
      ],
    );
    addTearDown(container.dispose);

    final state = await container.read(floatingAssistantProvider.future);

    expect(state.supported, isFalse);
    expect(state.active, isFalse);
  });

  test('enable starts the service and disable stops it', () async {
    final platform = _FakePlatform();
    final container = ProviderContainer(
      overrides: [
        floatingAssistantPlatformProvider.overrideWithValue(platform)
      ],
    );
    addTearDown(container.dispose);
    await container.read(floatingAssistantProvider.future);

    final notifier = container.read(floatingAssistantProvider.notifier);
    expect(await notifier.enable(), isTrue);
    expect(
        container.read(floatingAssistantProvider).valueOrNull?.active, isTrue);

    await notifier.disable();
    expect(platform.setEnabledCalls, 2);
    expect(
        container.read(floatingAssistantProvider).valueOrNull?.active, isFalse);
  });

  test('waits for overlay access, then finishes enabling on resume', () async {
    final platform = _FakePlatform(overlay: false);
    final container = ProviderContainer(
      overrides: [
        floatingAssistantPlatformProvider.overrideWithValue(platform)
      ],
    );
    addTearDown(container.dispose);
    await container.read(floatingAssistantProvider.future);

    final notifier = container.read(floatingAssistantProvider.notifier);
    expect(await notifier.enable(), isFalse);

    var state = container.read(floatingAssistantProvider).valueOrNull;
    expect(state?.failed, isFalse);
    expect(state?.active, isFalse);
    expect(platform.setEnabledCalls, 0);

    // The user grants access in Android settings and returns to the app.
    platform.overlay = true;
    await notifier.refresh();

    state = container.read(floatingAssistantProvider).valueOrNull;
    expect(state?.active, isTrue);
    expect(state?.failed, isFalse);
    expect(platform.setEnabledCalls, 1);
  });
}
