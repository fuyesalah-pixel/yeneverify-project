// Verdict screen (Step 22B Part 2).
//
// The receipt has already been read by the backend; this screen's job is to
// say what happened, prove it with the transaction facts, and offer exactly
// one next step. It re-reads the verification by id so a deep link and a
// fresh submission render the same thing.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/network/api_error.dart';
import '../../../../core/network/api_result.dart';
import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/buttons/app_button.dart';
import '../../../../core/widgets/feedback/app_snackbar.dart';
import '../../../../core/widgets/layout/app_error_state.dart';
import '../../data/models/verification_result.dart';
import '../../data/verify_repository.dart';
import '../providers/verdict_screen_provider.dart';
import '../widgets/duplicate_reference_card.dart';
import '../widgets/needs_supplementary_card.dart';
import '../widgets/receipt_preview_sheet.dart';
import '../widgets/report_problem_sheet.dart';
import '../widgets/verdict_actions.dart';
import '../widgets/verdict_details_card.dart';
import '../widgets/verdict_hero.dart';

/// Where the verdict is being shown from.
///
/// `result` is the end of the verify flow (Done / Try again / Report).
/// `detail` is a read-only view opened from history, so the flow actions are
/// gone and only "Report a problem" survives for a bad verdict.
enum VerdictMode { result, detail }

class VerdictScreen extends ConsumerWidget {
  const VerdictScreen({
    super.key,
    required this.verificationId,
    this.mode = VerdictMode.result,
  });

  final String verificationId;
  final VerdictMode mode;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final provider = verdictScreenProvider(verificationId);
    final verdict = ref.watch(provider);

    return Scaffold(
      backgroundColor: colors.background,
      // No title: the hero is the title, and the 56 px it frees belongs to
      // the verdict. The back button is all this bar is for.
      appBar: AppBar(),
      body: SafeArea(
        child: verdict.when(
          loading: () => Center(
            child: CircularProgressIndicator(color: colors.primaryAction),
          ),
          error: (error, _) => Center(
            child: Padding(
              padding: AppSpacing.screenH,
              child: AppErrorState(
                message: error is ApiError
                    ? error.userFacingMessage(l10n)
                    : l10n.genericError,
                compact: true,
                onRetry: () => ref.invalidate(provider),
                retryLabel: l10n.retryLabel,
              ),
            ),
          ),
          data: (result) => _VerdictBody(result: result, mode: mode),
        ),
      ),
    );
  }
}

class _VerdictBody extends ConsumerWidget {
  const _VerdictBody({required this.result, required this.mode});

  final VerificationResult result;
  final VerdictMode mode;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final duplicate = result.duplicateOf;
    final receiptId = result.receiptId;

    Future<void> report() async {
      final submitted = await ReportProblemSheet.show(
        context,
        verificationId: result.id,
      );
      if (!context.mounted || submitted != true) return;
      AppSnackbar.show(
        context,
        message: l10n.verdictReportSubmitted,
        variant: AppSnackbarVariant.success,
      );
      ref.invalidate(verdictScreenProvider(result.id));
    }

    void viewOriginal() {
      if (duplicate == null) return;
      DuplicateDetailsSheet.show(context, duplicate);
    }

    Future<void> retry() async {
      final outcome = await ref.read(verificationsApiProvider).retry(result.id);
      if (!context.mounted) return;

      switch (outcome) {
        case Success(:final data):
          // Same receipt, new bank attempt. Refetch by id rather than
          // discarding the uploaded image and returning to the camera.
          ref.invalidate(verdictScreenProvider(data.verificationId));
          context.go(Routes.verdictFor(data.verificationId));
        case Failure(:final error):
          AppSnackbar.show(
            context,
            message: error.userFacingMessage(l10n),
            variant: AppSnackbarVariant.error,
          );
      }
    }

    return ListView(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        AppSpacing.xl,
        AppSpacing.lg,
        AppSpacing.xxxl,
      ),
      children: [
        VerdictHero(result: result),
        if (result.status == VerificationStatus.duplicate &&
            duplicate != null) ...[
          const SizedBox(height: AppSpacing.lg),
          DuplicateReferenceCard(
            result: result,
            onViewOriginal: viewOriginal,
          ),
        ],
        if (result.status == VerificationStatus.needsReview) ...[
          const SizedBox(height: AppSpacing.lg),
          NeedsSupplementaryCard(
            prompt: result.needsSupplementary,
            onConfigure: () => context.push(Routes.verificationAccounts),
          ),
        ],
        const SizedBox(height: AppSpacing.lg),
        VerdictDetailsCard(
          result: result,
          onViewReceipt: receiptId == null
              ? null
              : () => ReceiptPreviewSheet.show(context, receiptId: receiptId),
        ),
        if (result.status == VerificationStatus.needsReview) ...[
          const SizedBox(height: AppSpacing.md),
          _InfoLine(text: l10n.verdictReviewNotificationInfo),
        ],
        const SizedBox(height: AppSpacing.xxl),
        if (mode == VerdictMode.detail) ...[
          if (result.status == VerificationStatus.fake ||
              result.status == VerificationStatus.error)
            AppButton(
              label: l10n.verdictReportButton,
              icon: Icons.flag_outlined,
              variant: AppButtonVariant.secondary,
              onPressed: report,
            ),
        ] else
          VerdictActions(
            status: result.status,
            retryable: result.retryable,
            onDone: () => context.go(Routes.verify),
            onTryAgain: retry,
            onReport: report,
            onViewOriginal: duplicate == null ? null : viewOriginal,
          ),
      ],
    );
  }
}

class _InfoLine extends StatelessWidget {
  const _InfoLine({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(Icons.notifications_none_rounded,
            size: 16, color: colors.textSecondary),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: Text(
            text,
            style:
                AppTypography.bodySmall.copyWith(color: colors.textSecondary),
          ),
        ),
      ],
    );
  }
}
