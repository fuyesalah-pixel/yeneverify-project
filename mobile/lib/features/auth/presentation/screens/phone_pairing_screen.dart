// Optional profile completion screen - shown only as a fallback when
// auto-onboarding a new Google user needs manual input.
// Collects optional name/phone, then calls POST /auth/google/onboard.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/network/api_error.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/buttons/app_button.dart';
import '../../../../core/widgets/inputs/app_text_field.dart';
import '../../../auth/domain/google_auth_provider.dart';
import '../providers/auth_flow_providers.dart';

class PhonePairingScreen extends ConsumerStatefulWidget {
  const PhonePairingScreen({super.key});

  @override
  ConsumerState<PhonePairingScreen> createState() => _PhonePairingScreenState();
}

class _PhonePairingScreenState extends ConsumerState<PhonePairingScreen> {
  final _phoneController = TextEditingController();
  final _nameController = TextEditingController();
  final _agentCodeController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  bool _prefilledName = false;
  bool _cameFromAgent = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) ref.read(googleAuthProvider.notifier).clearError();
    });
  }

  @override
  void dispose() {
    _phoneController.dispose();
    _nameController.dispose();
    _agentCodeController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    final l10n = AppLocalizations.of(context);
    final googleAuth = ref.watch(googleAuthProvider);

    // Prefill name from the Google account once.
    if (!_prefilledName) {
      final googleName = googleAuth.googleAccount?.displayName?.trim();
      if (googleName != null && googleName.isNotEmpty) {
        _nameController.text = googleName;
      }
      _prefilledName = true;
    }

    final isLoading = googleAuth.status == GoogleAuthStatus.signingIn;

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(
        title: Text(l10n.googlePairPhoneTitle),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: isLoading ? null : () => Navigator.of(context).pop(),
        ),
      ),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 520),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      l10n.googlePairPhoneSubtitle,
                      style: AppTypography.headingMedium.copyWith(
                        color: colors.textPrimary,
                      ),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    Text(
                      l10n.googlePairPhoneBody,
                      style: AppTypography.bodyMedium.copyWith(
                        color: colors.textSecondary,
                      ),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: AppSpacing.xxl),
                    AppTextField(
                      label: l10n.fullName,
                      hint: l10n.fullNameHint,
                      controller: _nameController,
                      textCapitalization: TextCapitalization.words,
                    ),
                    const SizedBox(height: AppSpacing.lg),
                    AppTextField(
                      label: l10n.phoneNumber,
                      hint: l10n.phoneHint,
                      controller: _phoneController,
                      keyboardType: TextInputType.phone,
                      validator: (v) {
                        final value = (v ?? '').trim();
                        if (value.isEmpty) return null; // optional
                        if (validateEthiopianPhone(value) != null) {
                          return l10n.phoneInvalid;
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Optional. You can add or change this later in settings.',
                      style: AppTypography.bodySmall.copyWith(color: colors.textSecondary),
                    ),
                    const SizedBox(height: AppSpacing.lg),
                    CheckboxListTile(
                      contentPadding: EdgeInsets.zero,
                      title: const Text('Did you come from an agent?'),
                      value: _cameFromAgent,
                      onChanged: isLoading
                          ? null
                          : (v) => setState(() => _cameFromAgent = v ?? false),
                    ),
                    if (_cameFromAgent) ...[
                      const SizedBox(height: AppSpacing.sm),
                      AppTextField(
                        label: 'Agent code',
                        hint: 'Enter agent code',
                        controller: _agentCodeController,
                      ),
                    ],
                    const SizedBox(height: AppSpacing.lg),
                    if (googleAuth.error != null)
                      Text(
                        googleAuth.error!.userFacingMessage(l10n),
                        style: AppTypography.bodySmall
                            .copyWith(color: colors.error),
                        textAlign: TextAlign.center,
                      ),
                    const SizedBox(height: AppSpacing.xl),
                    AppButton(
                      label: l10n.googlePairPhoneButton,
                      onPressed: isLoading ? null : _submit,
                      isLoading: isLoading,
                    ),
                    const SizedBox(height: AppSpacing.md),
                    TextButton(
                      onPressed: isLoading ? null : _skip,
                      child: Text(
                        l10n.biometricSkip,
                        style: AppTypography.bodyMedium.copyWith(
                          color: colors.textSecondary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    final rawPhone = _phoneController.text.trim();
    final normalized =
        rawPhone.isEmpty ? null : normalizeEthiopianPhone(rawPhone);
    if (rawPhone.isNotEmpty && normalized == null) return;
    final name = _nameController.text.trim();
    final agentCode = _cameFromAgent ? _agentCodeController.text.trim() : null;
    final ok = await ref.read(googleAuthProvider.notifier).pairPhone(
          phone: normalized,
          fullName: name.isNotEmpty
              ? name
              : (ref.read(googleAuthProvider).googleAccount?.displayName ??
                  'User'),
          agentCode:
              (agentCode != null && agentCode.isNotEmpty) ? agentCode : null,
        );
    if (ok && mounted) {
      Navigator.of(context).pop(true);
    }
  }

  Future<void> _skip() async {
    // Skip phone: onboard with Google name only.
    final googleName =
        ref.read(googleAuthProvider).googleAccount?.displayName?.trim();
    final agentCode = _cameFromAgent ? _agentCodeController.text.trim() : null;
    final ok = await ref.read(googleAuthProvider.notifier).pairPhone(
          fullName: (googleName != null && googleName.isNotEmpty)
              ? googleName
              : 'User',
          agentCode:
              (agentCode != null && agentCode.isNotEmpty) ? agentCode : null,
        );
    if (ok && mounted) {
      Navigator.of(context).pop(true);
    }
  }
}
