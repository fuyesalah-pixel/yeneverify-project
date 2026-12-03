// ============================================================
// Yene Verify Mobile — Bulk Upload Screen (13E.4)
// Upload receipt images to storage, one by one.
// ============================================================

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../core/theme/app_colors_extension.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/layout/app_card.dart';
import '../../../core/widgets/feedback/app_snackbar.dart';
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
          onPressed: () {
            ref.read(bulkVerificationControllerProvider.notifier).restart();
            context.pop();
          },
        ),
      ),
      body: SafeArea(
        child: state.when(
          data: (bulkState) {
            switch (bulkState) {
              case BulkUploading(
                :final selections,
                :final uploadedReceiptIds,
                :final currentIndex,
                :final progress,
              ):
                return _UploadingBody(
                  l10n: l10n,
                  colors: colors,
                  total: selections.length,
                  uploaded: uploadedReceiptIds.length,
                  currentIndex: currentIndex,
                  progress: progress,
                );
              case BulkSubmitting(:final receiptIds):
                return _SubmittingBody(
                  l10n: l10n,
                  colors: colors,
                  receiptCount: receiptIds.length,
                );
              case BulkPolling(:final progress):
                return _PollingBody(
                  l10n: l10n,
                  colors: colors,
                  progress: progress,
                );
              case BulkComplete(:final result):
                return _CompleteBody(l10n: l10n, colors: colors, result: result);
              case BulkError(:final code, :final message, :final retryable):
                return _ErrorBody(
                  l10n: l10n,
                  colors: colors,
                  code: code,
                  message: message,
                  retryable: retryable,
                  onRetry: () {
                    ref.read(bulkVerificationControllerProvider.notifier).restart();
                    context.pop();
                  },
                );
              default:
                return const SizedBox.shrink();
            }
          },
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (_, __) => Center(
            child: Text(l10n.bulkUnexpectedError),
          ),
        ),
      ),
    );
  }
}

class _UploadingBody extends StatelessWidget {
  const _UploadingBody({
    required this.l10n,
    required this.colors,
    required this.total,
    required this.uploaded,
    required this.currentIndex,
    required this.progress,
  });

  final AppLocalizations l10n;
  final AppColorsExtension colors;
  final int total;
  final int uploaded;
  final int currentIndex;
  final double progress;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        children: [
          _StatCard(
            l10n: l10n,
            label: l10n.bulkUploaded,
            value: '$uploaded / $total',
          ),
          const SizedBox(height: AppSpacing.lg),
          LinearProgressIndicator(value: progress),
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
            '${l10n.bulkUploadingCurrent} $currentIndex of $total',
            style: AppTypography.bodyMedium.copyWith(
              color: colors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.xl),
          Expanded(
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.cloud_upload,
                    size: 48,
                    color: colors.textSecondary,
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    l10n.bulkUploadingSubtitle,
                    style: AppTypography.bodyMedium.copyWith(
                      color: colors.textPrimary,
                    ),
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
  const _SubmittingBody({
    required this.l10n,
    required this.colors,
    required this.receiptCount,
  });

  final AppLocalizations l10n;
  final AppColorsExtension colors;
  final int receiptCount;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const CircularProgressIndicator(),
          const SizedBox(height: AppSpacing.lg),
          Text(
            l10n.bulkSubmittingTitle,
            style: AppTypography.titleMedium.copyWith(
              color: colors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            '${l10n.bulkSubmittingBody} $receiptCount receipts',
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
  const _PollingBody({
    required this.l10n,
    required this.colors,
    required this.progress,
  });

  final AppLocalizations l10n;
  final AppColorsExtension colors;
  final BulkProgress progress;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        children: [
          _StatCard(
            l10n: l10n,
            label: l10n.bulkProgress,
            value: '${progress.percentage}%',
          ),
          const SizedBox(height: AppSpacing.lg),
          LinearProgressIndicator(value: progress.percentage / 100),
          const SizedBox(height: AppSpacing.sm),
          Text(
            '${progress.completed} / ${progress.total} verified',
            style: AppTypography.labelLarge.copyWith(
              color: colors.textPrimary,
              fontWeight: FontWeight.w600,
            ),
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
  const _CompleteBody({
    super.key,
    required this.l10n,
    required this.colors,
    required this.result,
  });

  final AppLocalizations l10n;
  final AppColorsExtension colors;
  final BulkResult result;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        children: [
          _StatCard(
            l10n: l10n,
            label: l10n.bulkTotal,
            value: '${result.total}',
          ),
          const SizedBox(height: AppSpacing.md),
          _StatCard(
            l10n: l10n,
            label: l10n.bulkVerified,
            value: '${result.breakdown.verified}',
            color: Colors.green,
          ),
          const SizedBox(height: AppSpacing.md),
          _StatCard(
            l10n: l10n,
            label: l10n.bulkFake,
            value: '${result.breakdown.fake}',
            color: Colors.red,
          ),
          const SizedBox(height: AppSpacing.md),
          _StatCard(
            l10n: l10n,
            label: l10n.bulkDuplicate,
            value: '${result.breakdown.duplicate}',
            color: Colors.orange,
          ),
          const SizedBox(height: AppSpacing.md),
          _StatCard(
            l10n: l10n,
            label: l10n.bulkError,
            value: '${result.breakdown.error}',
            color: Colors.purple,
          ),
          const SizedBox(height: AppSpacing.xl),
          _PercentRow(
            l10n: l10n,
            colors: colors,
            label: l10n.bulkReal,
            value: '${result.percentages.verified}%',
            color: Colors.green,
          ),
          const SizedBox(height: AppSpacing.xs),
          _PercentRow(
            l10n: l10n,
            colors: colors,
            label: l10n.bulkFakeLabel,
            value: '${result.percentages.fake}%',
            color: Colors.red,
          ),
          const SizedBox(height: AppSpacing.xs),
          _PercentRow(
            l10n: l10n,
            colors: colors,
            label: l10n.bulkDuplicateLabel,
            value: '${result.percentages.duplicate}%',
            color: Colors.orange,
          ),
          const SizedBox(height: AppSpacing.xl),
          FilledButton.icon(
            onPressed: () async {
              final pdfBytes = await ref.read(
                bulkVerificationControllerProvider.notifier,
              ).downloadPdf(result.bulkId);
              if (pdfBytes != null && context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  AppSnackbar.success(
                    message: l10n.bulkPdfDownloaded,
                  ),
                );
              }
            },
            icon: const Icon(Icons.picture_as_pdf),
            label: Text(l10n.bulkDownloadPdf),
          ),
          const SizedBox(height: AppSpacing.md),
          OutlinedButton(
            onPressed: () {
              ref.read(bulkVerificationControllerProvider.notifier).restart();
              context.pop();
            },
            child: Text(l10n.bulkNewJob),
          ),
        ],
      ),
    );
  }
}

class _ErrorBody extends StatelessWidget {
  const _ErrorBody({
    required this.l10n,
    required this.colors,
    required this.code,
    required this.message,
    required this.retryable,
    required this.onRetry,
  });

  final AppLocalizations l10n;
  final AppColorsExtension colors;
  final String code;
  final String message;
  final bool retryable;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.error_outline,
            size: 64,
            color: colors.textSecondary,
          ),
          const SizedBox(height: AppSpacing.lg),
          Text(
            code,
            style: AppTypography.labelLarge.copyWith(
              color: colors.textPrimary,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            message,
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
    required this.l10n,
    required this.label,
    required this.value,
    this.color,
  });

  final AppLocalizations l10n;
  final String label;
  final String value;
  final Color? color;

  @override
  Widget build(BuildContext context) {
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
            style: AppTypography.headlineSmall.copyWith(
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
    required this.l10n,
    required this.colors,
    required this.label,
    required this.value,
    required this.color,
  });

  final AppLocalizations l10n;
  final AppColorsExtension colors;
  final String label;
  final String value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Container(
          width: 6,
          height: 6,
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
