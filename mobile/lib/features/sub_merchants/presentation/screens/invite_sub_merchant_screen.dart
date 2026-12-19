// Step 24 — invite a team member by email.
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/network/api_error.dart';
import '../../../../core/network/api_result.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/buttons/app_button.dart';
import '../../../../core/widgets/feedback/app_bottom_sheet.dart';
import '../../../../core/widgets/feedback/app_dialog.dart';
import '../../../../core/widgets/feedback/app_snackbar.dart';
import '../../../../core/widgets/inputs/app_text_field.dart';
import '../../data/models/invite_request.dart';
import '../../data/models/invite_response.dart';
import '../../domain/plan_limits.dart';
import '../providers/sub_merchants_provider.dart';

class InviteSubMerchantScreen extends ConsumerStatefulWidget {
  const InviteSubMerchantScreen({super.key});

  @override
  ConsumerState<InviteSubMerchantScreen> createState() =>
      _InviteSubMerchantScreenState();
}

class _InviteSubMerchantScreenState
    extends ConsumerState<InviteSubMerchantScreen> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _name = TextEditingController();
  final _branch = TextEditingController();
  bool _submitting = false;
  String? _emailError;

  @override
  void initState() {
    super.initState();
    _email.addListener(_onEmailChanged);
  }

  @override
  void dispose() {
    _email
      ..removeListener(_onEmailChanged)
      ..dispose();
    _name.dispose();
    _branch.dispose();
    super.dispose();
  }

  void _onEmailChanged() {
    if (_emailError != null) setState(() => _emailError = null);
    setState(() {});
  }

  bool get _canSubmit => !_submitting && normalizeEmail(_email.text) != null;

  Future<void> _submit() async {
    final l10n = AppLocalizations.of(context);
    if (!(_formKey.currentState?.validate() ?? false)) return;

    final email = normalizeEmail(_email.text);
    if (email == null) {
      setState(() => _emailError = l10n.teamEmailInvalid);
      return;
    }

    setState(() => _submitting = true);
    final result = await ref.read(subMerchantsProvider.notifier).invite(
          InviteRequest(
            email: email,
            name: _name.text,
            branchLabel: _branch.text,
          ),
        );
    if (!mounted) return;
    setState(() => _submitting = false);

    switch (result) {
      case Success<InviteResponse>(:final data):
        await _showSuccess(data, email);
      case Failure<InviteResponse>(:final error):
        await _showError(error);
    }
  }

  Future<void> _showSuccess(InviteResponse response, String email) async {
    final l10n = AppLocalizations.of(context);

    await AppBottomSheet.show<void>(
      context,
      title: l10n.teamInviteSuccessTitle,
      child: Padding(
        padding: AppSpacing.screenH,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: AppSpacing.sm),
            Icon(
              Icons.mark_email_read_outlined,
              size: 40,
              color: context.colors.success,
            ),
            const SizedBox(height: AppSpacing.md),
            Text(
              l10n.teamInviteSent(email),
              textAlign: TextAlign.center,
              style: AppTypography.bodyMedium.copyWith(
                color: context.colors.textPrimary,
              ),
            ),
            const SizedBox(height: AppSpacing.sm),
            Text(
              'They will get an in-app notification to accept or decline. No SMS code needed.',
              textAlign: TextAlign.center,
              style: AppTypography.bodySmall.copyWith(
                color: context.colors.textSecondary,
              ),
            ),
            if (response.inviteUrl != null) ...[
              const SizedBox(height: AppSpacing.md),
              TextButton.icon(
                onPressed: () async {
                  await Clipboard.setData(
                    ClipboardData(text: response.inviteUrl!),
                  );
                  if (!mounted) return;
                  AppSnackbar.show(
                    context,
                    message: l10n.copied,
                    variant: AppSnackbarVariant.success,
                  );
                },
                icon: const Icon(Icons.link_rounded, size: 18),
                label: const Text('Copy invite link (optional)'),
              ),
            ],
            const SizedBox(height: AppSpacing.lg),
            AppButton(
              label: l10n.teamDone,
              onPressed: () {
                Navigator.of(context).pop();
                if (Navigator.of(context).canPop()) Navigator.of(context).pop();
              },
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _showError(ApiError error) async {
    final l10n = AppLocalizations.of(context);
    switch (error.code) {
      case 'PLAN_LIMIT_SUB_MERCHANTS':
        await AppDialog.alert(
          context,
          title: l10n.teamCapGeneric,
          body: l10n.teamUpgradeBody,
          dismissLabel: l10n.teamDone,
          icon: Icons.workspace_premium_outlined,
        );
      case 'SUB_MERCHANT_ALREADY_EXISTS':
        AppSnackbar.show(
          context,
          message: l10n.teamAlreadyMember,
          variant: AppSnackbarVariant.warning,
        );
      case 'VALIDATION_FAILED':
        setState(() => _emailError = l10n.teamEmailInvalid);
      default:
        AppSnackbar.show(
          context,
          message: error.userFacingMessage(l10n),
          variant: AppSnackbarVariant.error,
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final cap = ref.watch(subMerchantsProvider).valueOrNull?.cap;

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(title: Text(l10n.teamInviteTitle)),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: AppSpacing.screen,
          children: [
            Text(
              l10n.teamInviteHeading,
              style: AppTypography.headingSmall.copyWith(
                color: colors.textPrimary,
              ),
            ),
            const SizedBox(height: AppSpacing.xs),
            Text(
              l10n.teamInviteSubtitle,
              style: AppTypography.bodyMedium.copyWith(
                color: colors.textSecondary,
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            AppTextField(
              label: l10n.teamEmailLabel,
              hint: l10n.teamEmailHint,
              controller: _email,
              keyboardType: TextInputType.emailAddress,
              textCapitalization: TextCapitalization.none,
              autofillHints: const [AutofillHints.email],
              textInputAction: TextInputAction.next,
              errorText: _emailError,
              validator: (value) => normalizeEmail(value ?? '') == null
                  ? l10n.teamEmailInvalid
                  : null,
            ),
            const SizedBox(height: AppSpacing.lg),
            AppTextField(
              label: l10n.teamNameLabel,
              controller: _name,
              keyboardType: TextInputType.name,
              textCapitalization: TextCapitalization.words,
              textInputAction: TextInputAction.next,
              maxLength: 100,
            ),
            const SizedBox(height: AppSpacing.lg),
            AppTextField(
              label: l10n.teamBranchLabel,
              hint: l10n.teamBranchHint,
              controller: _branch,
              textCapitalization: TextCapitalization.words,
              maxLength: 50,
            ),
            if (cap != null && cap.capped) ...[
              const SizedBox(height: AppSpacing.md),
              Text(
                l10n.teamSeatsRemaining(cap.remaining, cap.limit ?? 0),
                style: AppTypography.bodySmall.copyWith(
                  color: colors.textSecondary,
                ),
              ),
            ],
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(
            AppSpacing.lg,
            AppSpacing.sm,
            AppSpacing.lg,
            AppSpacing.md,
          ),
          child: AppButton(
            label: l10n.teamSendInvite,
            isLoading: _submitting,
            onPressed: _canSubmit ? _submit : null,
          ),
        ),
      ),
    );
  }
}
