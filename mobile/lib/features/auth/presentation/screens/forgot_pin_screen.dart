// Forgot PIN — proves Google account + phone ownership, then sets a new PIN.
//
// Steps: (1) Google account picker, (2) registered phone number,
// (3) new PIN. The backend enforces the match (google_uid + phone) and a
// 6-attempt lockout; this screen renders that lockout with admin contacts.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/network/api_error.dart';
import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/buttons/app_button.dart';
import '../../../../core/widgets/inputs/app_text_field.dart';
import '../../domain/auth_notifier.dart';
import '../../domain/google_auth_provider.dart';

const kSupportEmail = 'support@togttrading.com';
const kSupportPhone = '+251 911 000 111';

enum _Step { google, phone, pin, done, locked }

class ForgotPinScreen extends ConsumerStatefulWidget {
  const ForgotPinScreen({super.key});

  @override
  ConsumerState<ForgotPinScreen> createState() => _ForgotPinScreenState();
}

class _ForgotPinScreenState extends ConsumerState<ForgotPinScreen> {
  final _phoneController = TextEditingController();
  final _pinController = TextEditingController();
  final _confirmController = TextEditingController();

  _Step _step = _Step.google;
  String? _googleIdToken;
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _phoneController.dispose();
    _pinController.dispose();
    _confirmController.dispose();
    super.dispose();
  }

  Future<void> _pickGoogle() async {
    final l10n = AppLocalizations.of(context);
    setState(() {
      _busy = true;
      _error = null;
    });
    final token = await ref.read(googleAuthProvider.notifier).obtainIdToken();
    if (!mounted) return;
    setState(() {
      _busy = false;
      if (token == null || token.isEmpty) {
        _error = l10n.genericError;
      } else {
        _googleIdToken = token;
        _step = _Step.phone;
      }
    });
  }

  void _continueToPin() {
    final l10n = AppLocalizations.of(context);
    final phone = _phoneController.text.trim();
    if (!RegExp(r'^\+251[79]\d{8}$').hasMatch(phone.replaceAll(' ', ''))) {
      setState(() => _error = l10n.phoneInvalid);
      return;
    }
    setState(() {
      _phoneController.text = phone.replaceAll(' ', '');
      _error = null;
      _step = _Step.pin;
    });
  }

  Future<void> _submit() async {
    final l10n = AppLocalizations.of(context);
    if (_pinController.text != _confirmController.text) {
      setState(() => _error = l10n.pinMismatch);
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    final error = await ref.read(authProvider.notifier).resetPinWithGoogle(
          googleIdToken: _googleIdToken!,
          phone: _phoneController.text.trim(),
          newPin: _pinController.text,
        );
    if (!mounted) return;
    setState(() {
      _busy = false;
      if (error == null) {
        _step = _Step.done;
      } else if (error.code == 'AUTH_PIN_RESET_LOCKED' ||
          error.httpStatus == 429) {
        _step = _Step.locked;
      } else if (error.code == 'AUTH_PIN_RESET_MISMATCH') {
        _error = l10n.forgotPinMismatch;
      } else {
        _error = error.userFacingMessage(l10n);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(title: Text(l10n.forgotPinTitle)),
      body: ListView(
        padding: AppSpacing.screen,
        children: [
          if (_step == _Step.locked) ...[
            const SizedBox(height: AppSpacing.xxl),
            Icon(Icons.lock_outline, size: 72, color: colors.error),
            const SizedBox(height: AppSpacing.lg),
            Text(
              l10n.forgotPinLockedTitle,
              style: AppTypography.headingMedium,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AppSpacing.sm),
            Text(
              l10n.forgotPinLockedBody,
              style: AppTypography.bodyMedium
                  .copyWith(color: colors.textSecondary),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AppSpacing.xl),
            const _ContactRow(icon: Icons.email_outlined, value: kSupportEmail),
            const SizedBox(height: AppSpacing.sm),
            const _ContactRow(icon: Icons.phone_outlined, value: kSupportPhone),
          ] else if (_step == _Step.done) ...[
            const SizedBox(height: AppSpacing.xxl),
            Icon(Icons.check_circle_outline,
                size: 72, color: colors.primaryAction),
            const SizedBox(height: AppSpacing.lg),
            Text(
              l10n.forgotPinSuccess,
              style: AppTypography.bodyMedium
                  .copyWith(color: colors.textSecondary),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AppSpacing.xl),
            AppButton(
              label: l10n.continueLabel,
              onPressed: () => context.go(Routes.login),
            ),
          ] else ...[
            Text(
              l10n.forgotPinSubtitle,
              style: AppTypography.bodyMedium
                  .copyWith(color: colors.textSecondary),
            ),
            const SizedBox(height: AppSpacing.xl),
            if (_step == _Step.google) ...[
              Text(l10n.forgotPinGoogleStep,
                  style: AppTypography.bodySmall
                      .copyWith(color: colors.textSecondary)),
              const SizedBox(height: AppSpacing.md),
              AppButton(
                label: l10n.forgotPinGoogleContinue,
                onPressed: _busy ? null : _pickGoogle,
                isLoading: _busy,
              ),
            ] else if (_step == _Step.phone) ...[
              Row(
                children: [
                  Icon(Icons.verified_user, color: colors.primaryAction),
                  const SizedBox(width: AppSpacing.sm),
                  Expanded(
                    child: Text(
                      l10n.forgotPinGoogleDone,
                      style: AppTypography.bodySmall
                          .copyWith(color: colors.textSecondary),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.lg),
              Text(l10n.forgotPinPhoneStep,
                  style: AppTypography.bodySmall
                      .copyWith(color: colors.textSecondary)),
              const SizedBox(height: AppSpacing.md),
              AppTextField(
                label: l10n.forgotPinPhoneLabel,
                hint: '+2519XXXXXXXX',
                controller: _phoneController,
                keyboardType: TextInputType.phone,
              ),
              const SizedBox(height: AppSpacing.xl),
              AppButton(label: l10n.forgotPinSubmit, onPressed: _continueToPin),
            ] else ...[
              Text(l10n.forgotPinPinStep,
                  style: AppTypography.bodySmall
                      .copyWith(color: colors.textSecondary)),
              const SizedBox(height: AppSpacing.md),
              AppTextField(
                label: l10n.newPin,
                controller: _pinController,
                obscureText: true,
                keyboardType: TextInputType.number,
                maxLength: 6,
              ),
              const SizedBox(height: AppSpacing.lg),
              AppTextField(
                label: l10n.confirmPin,
                controller: _confirmController,
                obscureText: true,
                keyboardType: TextInputType.number,
                maxLength: 6,
              ),
              const SizedBox(height: AppSpacing.xl),
              AppButton(
                label: l10n.forgotPinSubmit,
                onPressed: _busy ? null : _submit,
                isLoading: _busy,
              ),
            ],
            if (_error != null) ...[
              const SizedBox(height: AppSpacing.md),
              Text(
                _error!,
                style: AppTypography.bodySmall.copyWith(color: colors.error),
                textAlign: TextAlign.center,
              ),
            ],
          ],
        ],
      ),
    );
  }
}

class _ContactRow extends StatelessWidget {
  const _ContactRow({required this.icon, required this.value});

  final IconData icon;
  final String value;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(icon, size: 18, color: colors.textSecondary),
        const SizedBox(width: AppSpacing.sm),
        SelectableText(
          value,
          style: AppTypography.bodyMedium.copyWith(color: colors.textPrimary),
        ),
      ],
    );
  }
}
