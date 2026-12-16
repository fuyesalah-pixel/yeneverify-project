// ============================================================
// Yene Verify Mobile — Bulk Upload Screen (13E.4)
// Upload receipt images to storage, one by one, then poll the job.
// ============================================================

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/layout/app_card.dart';
import '../../data/models/bulk_progress.dart';
import '../../data/models/bulk_result.dart';
import '../providers/bulk_verification_controller.dart';

class BulkUploadScreen extends ConsumerWidget {
  const BulkUploadScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final state = ref.watch(bulkVerificationControllerProvider);

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(
        title: Text(l10n.bulkUploadTitle),
        leading: IconButton(
          icon: const Icon(Icons.close),
          tooltip: MaterialLocalizations.of(context).closeButtonTooltip,
          onPressed: () {
            ref.read(bulkVerificationControllerProvider.notifier).restart();
            _leave(context);
          },
        ),
      ),
      body: SafeArea(
        child: state.when(
          data: (bulkState) => switch (bulkState) {
            BulkUploading(
              :final selections,
              :final uploadedReceiptIds,
              :final currentIndex,
              :final progress,
            ) =>
              _UploadingBody(
                total: selections.length,
                uploaded: uploadedReceiptIds.length,
                currentIndex: currentIndex,
                progress: progress,
              ),
            BulkSubmitting(:final receiptIds) =>
              _SubmittingBody(receiptCount: receiptIds.length),
            BulkPolling(:final progress) => _PollingBody(progress: progress),
            BulkComplete(:final result) => _CompleteBody(result: result),
            BulkError(:final code, :final retryable) => _ErrorBody(
                code: code,
                retryable: retryable,
                onRetry: () {
                  ref
                      .read(bulkVerificationControllerProvider.notifier)
                      .restart();
                  _leave(context);
                },
              ),
            BulkIdle() || BulkSelecting() => const SizedBox.shrink(),
          },
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (_, __) => Center(
            child: Padding(
              padding: AppSpacing.insetLg,
              child: Text(
                l10n.bulkUnexpectedError,
                style: AppTypography.bodyMedium.copyWith(
                  color: colors.textSecondary,
                ),
                textAlign: TextAlign.center,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _UploadingBody extends StatelessWidget {
  const _UploadingBody({
    required this.total,
    required this.uploaded,
    required this.currentIndex,
    required this.progress,
  });

  final int total;
  final int uploaded;
  final int currentIndex;
  final double progress;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Padding(
      padding: AppSpacing.insetLg,
      child: Column(
        children: [
          _StatCard(
            label: l10n.bulkUploaded,
            value: '$uploaded / $total',
          ),
          const SizedBox(height: AppSpacing.lg),
          LinearProgressIndicator(
            value: progress,
            color: colors.primaryAction,
            backgroundColor: colors.surfaceAlt,
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            '${(progress * 100).round()}%',
            style: AppTypography.labelLarge.copyWith(
              color: colors.textPrimary,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: AppSpacing.lg),
          Text(
            l10n.bulkUploadingCurrent(currentIndex, total),
            style: AppTypography.bodyMedium.copyWith(
              color: colors.textSecondary,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.xl),
          Expanded(
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.cloud_upload,
                    size: AppSpacing.giant,
                    color: colors.textSecondary,
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    l10n.bulkUploadingSubtitle,
                    style: AppTypography.bodyMedium.copyWith(
                      color: colors.textPrimary,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _SubmittingBody extends StatelessWidget {
  const _SubmittingBody({required this.receiptCount});

  final int receiptCount;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Padding(
      padding: AppSpacing.insetLg,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const CircularProgressIndicator(),
          const SizedBox(height: AppSpacing.lg),
          Text(
            l10n.bulkSubmittingTitle,
            style: AppTypography.headingMedium.copyWith(
              color: colors.textPrimary,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            l10n.bulkSubmittingBody(receiptCount),
            style: AppTypography.bodyMedium.copyWith(
              color: colors.textSecondary,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}

class _PollingBody extends StatelessWidget {
  const _PollingBody({required this.progress});

  final BulkProgress progress;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Padding(
      padding: AppSpacing.insetLg,
      child: Column(
        children: [
          _StatCard(
            label: l10n.bulkProgress,
            value: '${progress.percentage}%',
          ),
          const SizedBox(height: AppSpacing.lg),
          LinearProgressIndicator(
            value: progress.percentage / 100,
            color: colors.primaryAction,
            backgroundColor: colors.surfaceAlt,
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            l10n.bulkCompletedOfTotal(progress.completed, progress.total),
            style: AppTypography.labelLarge.copyWith(
              color: colors.textPrimary,
              fontWeight: FontWeight.w600,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.lg),
          Text(
            l10n.bulkProcessingSubtitle,
            style: AppTypography.bodyMedium.copyWith(
              color: colors.textSecondary,
            ),
            textAlign: TextAlign.center,
          ),
          const Spacer(),
          Expanded(
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const SizedBox(
                    height: 40,
                    width: 40,
                    child: CircularProgressIndicator(),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    l10n.bulkProcessingTitle,
                    style: AppTypography.bodyMedium.copyWith(
                      color: colors.textPrimary,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _CompleteBody extends ConsumerWidget {
  const _CompleteBody({required this.result});

  final BulkResult result;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return ListView(
      padding: AppSpacing.insetLg,
      children: [
        _StatCard(label: l10n.bulkTotal, value: '${result.total}'),
        const SizedBox(height: AppSpacing.md),
        _StatCard(
          label: l10n.bulkVerified,
          value: '${result.breakdown.verified}',
          color: colors.success,
        ),
        const SizedBox(height: AppSpacing.md),
        _StatCard(
          label: l10n.bulkFake,
          value: '${result.breakdown.fake}',
          color: colors.error,
        ),
        const SizedBox(height: AppSpacing.md),
        _StatCard(
          label: l10n.bulkDuplicate,
          value: '${result.breakdown.duplicate}',
          color: colors.warning,
        ),
        const SizedBox(height: AppSpacing.md),
        _StatCard(
          label: l10n.bulkNeedsReview,
          value: '${result.breakdown.needsReview}',
          color: colors.info,
        ),
        const SizedBox(height: AppSpacing.md),
        _StatCard(
          label: l10n.bulkError,
          value: '${result.breakdown.error}',
          color: colors.textSecondary,
        ),
        const SizedBox(height: AppSpacing.xl),
        _PercentRow(
          label: l10n.bulkReal,
          value: '${result.percentages.verified}%',
          color: colors.success,
        ),
        const SizedBox(height: AppSpacing.xs),
        _PercentRow(
          label: l10n.bulkFakeLabel,
          value: '${result.percentages.fake}%',
          color: colors.error,
        ),
        const SizedBox(height: AppSpacing.xs),
        _PercentRow(
          label: l10n.bulkDuplicateLabel,
          value: '${result.percentages.duplicate}%',
          color: colors.warning,
        ),
        const SizedBox(height: AppSpacing.xs),
        _PercentRow(
          label: l10n.bulkNeedsReview,
          value: '${result.percentages.needsReview}%',
          color: colors.info,
        ),
        const SizedBox(height: AppSpacing.xl),
        FilledButton.icon(
          onPressed: () async {
            final messenger = ScaffoldMessenger.of(context);
            final path = await ref
                .read(bulkVerificationControllerProvider.notifier)
                .savePdf(result.bulkId);
            messenger.showSnackBar(
              SnackBar(
                content: Text(
                  path == null ? l10n.bulkPdfFailed : l10n.bulkPdfSaved,
                ),
              ),
            );
          },
          icon: const Icon(Icons.picture_as_pdf),
          label: Text(l10n.bulkDownloadPdf),
        ),
        const SizedBox(height: AppSpacing.md),
        OutlinedButton(
          onPressed: () {
            ref.read(bulkVerificationControllerProvider.notifier).restart();
            _leave(context);
          },
          child: Text(l10n.bulkNewJob),
        ),
      ],
    );
  }
}

class _ErrorBody extends StatelessWidget {
  const _ErrorBody({
    required this.code,
    required this.retryable,
    required this.onRetry,
  });

  final String code;
  final bool retryable;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return SingleChildScrollView(
      padding: AppSpacing.insetLg,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.error_outline,
            size: AppSpacing.giant,
            color: colors.textSecondary,
          ),
          const SizedBox(height: AppSpacing.lg),
          Text(
            l10n.bulkErrorTitle,
            style: AppTypography.headingMedium.copyWith(
              color: colors.textPrimary,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            _bulkErrorText(l10n, code),
            style: AppTypography.bodyMedium.copyWith(
              color: colors.textSecondary,
            ),
            textAlign: TextAlign.center,
          ),
          if (retryable) ...[
            const SizedBox(height: AppSpacing.lg),
            FilledButton(
              onPressed: onRetry,
              child: Text(l10n.retryLabel),
            ),
          ],
        ],
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({
    required this.label,
    required this.value,
    this.color,
  });

  final String label;
  final String value;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return AppCard(
      padding: AppSpacing.insetMd,
      child: Row(
        children: [
          Expanded(
            child: Text(
              label,
              style: AppTypography.bodySmall.copyWith(
                color: colors.textSecondary,
              ),
            ),
          ),
          Text(
            value,
            style: AppTypography.headingSmall.copyWith(
              color: color ?? colors.textPrimary,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }
}

class _PercentRow extends StatelessWidget {
  const _PercentRow({
    required this.label,
    required this.value,
    required this.color,
  });

  final String label;
  final String value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Row(
      children: [
        Container(
          width: AppSpacing.sm,
          height: AppSpacing.sm,
          decoration: BoxDecoration(color: color, shape: BoxShape.circle),
        ),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: Text(
            label,
            style: AppTypography.bodyMedium.copyWith(
              color: colors.textPrimary,
            ),
          ),
        ),
        Text(
          value,
          style: AppTypography.bodyMedium.copyWith(
            color: color,
            fontWeight: FontWeight.bold,
          ),
        ),
      ],
    );
  }
}

/// `pop` when possible, otherwise return to the dashboard (bulk can be opened
/// directly with `context.go`, which leaves no page to pop).
void _leave(BuildContext context) {
  if (context.canPop()) {
    context.pop();
  } else {
    context.go(Routes.dashboard);
  }
}

String _bulkErrorText(AppLocalizations l10n, String code) {
  return switch (code) {
    'TOO_MANY_RECEIPTS' => l10n.bulkErrorTooMany,
    'PRESIGN_FAILED' ||
    'UPLOAD_FAILED' ||
    'COMPLETE_FAILED' ||
    'UPLOAD_ERROR' =>
      l10n.bulkErrorUpload,
    'BULK_SUBMIT_FAILED' => l10n.bulkErrorSubmit,
    'PROGRESS_FAILED' => l10n.bulkErrorProgress,
    'RESULTS_FAILED' => l10n.bulkErrorResults,
    _ => l10n.bulkErrorGeneric,
  };
}
