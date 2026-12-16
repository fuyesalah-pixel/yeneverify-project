// Change PIN — POST /auth/pin/change (step-up) or /auth/pin/set when no PIN
// exists yet. Also offers fingerprint enrollment for the current device.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/buttons/app_button.dart';
import '../../../../core/widgets/inputs/app_text_field.dart';
import '../../../../core/widgets/feedback/app_snackbar.dart';
import '../../../auth/data/biometric_service.dart';
import '../../../auth/domain/auth_notifier.dart';
import '../../../../core/network/api_error.dart';

class ChangePinScreen extends ConsumerStatefulWidget {
  const ChangePinScreen({super.key});

  @override
  ConsumerState<ChangePinScreen> createState() => _ChangePinScreenState();
}

class _ChangePinScreenState extends ConsumerState<ChangePinScreen> {
  final _formKey = GlobalKey<FormState>();
  final _currentPinController = TextEditingController();
  final _newPinController = TextEditingController();
  final _confirmPinController = TextEditingController();
  bool _submitting = false;
  bool _fingerprintWanted = false;

  @override
  void dispose() {
    _currentPinController.dispose();
    _newPinController.dispose();
    _confirmPinController.dispose();
    super.dispose();
  }

  /// hasPin comes from the server's pin_set_at via /auth/me. A null user is
  /// treated as "no PIN" so the screen never demands a current PIN it cannot
  /// verify.
  bool get _hasPin {
    final user = ref.read(authProvider).valueOrNull?.user;
    return !(user?.needsPinSetup ?? true);
  }

  void _snack(String message, {bool error = false}) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: error ? Theme.of(context).colorScheme.error : null,
      ),
    );
  }

  Future<bool> _promptBiometric(String reason) {
    return ref.read(biometricServiceProvider).authenticate(reason: reason);
  }

  Future<void> _toggleFingerprint(bool value) async {
    final l10n = AppLocalizations.of(context);
    if (!value) return;

    // Fingerprint enrollment is a step-up action and the backend needs a PIN
    // to mint the step-up token. With no PIN yet, defer to the save action.
    final pin = _hasPin ? _currentPinController.text : _newPinController.text;
    if (pin.isEmpty) {
      _snack(
        _hasPin ? l10n.requiredField : l10n.fingerprintNeedsPin,
        error: true,
      );
      return;
    }

    final passed = await _promptBiometric(l10n.biometricPrompt);
    if (!passed) {
      if (mounted) _snack(l10n.biometricFailed, error: true);
      return;
    }
    if (!mounted) return;

    if (!_hasPin) {
      // The PIN is not persisted yet; enabling happens right after save.
      setState(() => _fingerprintWanted = true);
      return;
    }

    final error =
        await ref.read(authProvider.notifier).enableBiometric(pin: pin);
    if (!mounted) return;
    if (error != null) {
      _snack(error.userFacingMessage(l10n), error: true);
      return;
    }
    setState(() => _fingerprintWanted = true);
    AppSnackbar.show(context, message: l10n.enableFingerprintHint);
  }

  Future<void> _save() async {
    final l10n = AppLocalizations.of(context);
    if (!_formKey.currentState!.validate()) return;
    if (_newPinController.text != _confirmPinController.text) {
      _snack(l10n.pinMismatch, error: true);
      return;
    }
    setState(() => _submitting = true);
    final notifier = ref.read(authProvider.notifier);
    final hasPin = _hasPin;
    final error = hasPin
        ? await notifier.changePin(
            currentPin: _currentPinController.text,
            newPin: _newPinController.text,
          )
        : await notifier.setPin(_newPinController.text);

    if (!mounted) return;

    if (error != null) {
      setState(() => _submitting = false);
      _snack(error.userFacingMessage(l10n), error: true);
      return;
    }

    // A first-time PIN can only enable fingerprint now that it exists.
    if (!hasPin && _fingerprintWanted) {
      final passed = await _promptBiometric(l10n.biometricPrompt);
      if (passed) {
        await notifier.enableBiometric(pin: _newPinController.text);
      }
    }

    if (!mounted) return;
    setState(() => _submitting = false);
    AppSnackbar.show(context,
        message: hasPin ? l10n.pinChanged : l10n.forgotPinSuccess);
    context.pop(true);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final hasPin = _hasPin;
    final biometricEnabled =
        ref.watch(authProvider).valueOrNull?.biometricEnabled ?? false;

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(title: Text(l10n.pinChangeTitle)),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: AppSpacing.screen,
          children: [
            Text(
              hasPin ? l10n.pinChangeSubtitle : l10n.changePinNoCurrentSubtitle,
              style: AppTypography.bodyMedium.copyWith(
                color: colors.textSecondary,
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            if (hasPin) ...[
              AppTextField(
                label: l10n.currentPin,
                controller: _currentPinController,
                obscureText: true,
                keyboardType: TextInputType.number,
                maxLength: 6,
                validator: (v) {
                  if (v == null || v.isEmpty) return l10n.requiredField;
                  return null;
                },
              ),
              const SizedBox(height: AppSpacing.lg),
            ],
            AppTextField(
              label: l10n.newPin,
              controller: _newPinController,
              obscureText: true,
              keyboardType: TextInputType.number,
              maxLength: 6,
              validator: (v) {
                if (v == null || v.isEmpty) return l10n.requiredField;
                if (v.length < 4 || v.length > 6) return l10n.authWeakPin;
                return null;
              },
            ),
            const SizedBox(height: AppSpacing.lg),
            AppTextField(
              label: l10n.confirmPin,
              controller: _confirmPinController,
              obscureText: true,
              keyboardType: TextInputType.number,
              maxLength: 6,
              validator: (v) {
                if (v == null || v.isEmpty) return l10n.requiredField;
                return null;
              },
            ),
            const SizedBox(height: AppSpacing.xl),
            Card(
              color: colors.surface,
              child: SwitchListTile(
                value: biometricEnabled || _fingerprintWanted,
                onChanged: _submitting ? null : _toggleFingerprint,
                secondary: Icon(Icons.fingerprint, color: colors.primaryAction),
                title: Text(l10n.enableFingerprint),
                subtitle: Text(
                  l10n.enableFingerprintHint,
                  style: AppTypography.bodySmall.copyWith(
                    color: colors.textSecondary,
                  ),
                ),
              ),
            ),
            const SizedBox(height: AppSpacing.lg),
            TextButton(
              onPressed: () => context.push(Routes.forgotPin),
              child: Text(
                l10n.pinEntryForgot,
                style: AppTypography.bodyMedium.copyWith(
                  color: colors.textSecondary,
                ),
              ),
            ),
            const SizedBox(height: AppSpacing.md),
            AppButton(
              label: l10n.saveLabel,
              onPressed: _submitting ? null : _save,
              isLoading: _submitting,
            ),
          ],
        ),
      ),
    );
  }
}
