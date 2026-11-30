// Actions are chosen by status: one primary, at most two supporting.
//
// VERIFIED      Done
// FAKE          Report a problem · Done          (never "Try again")
// DUPLICATE     View original · Report a problem · Done
// NEEDS_REVIEW  Try again
// ERROR         Try again · Report a problem · Done   (when retryable)
// ERROR         Report a problem · Done               (when definitive)
//
// Only a retryable ERROR leads with Try again: it re-submits the same receipt
// after a rate limit, 5xx or timeout. A FAKE is definitive — asking for a
// retry would imply the bank might change its mind.
import 'package:flutter/material.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/theme/app_spacing.dart';
import '../../../../core/widgets/buttons/app_button.dart';
import '../../data/models/verification_result.dart';

class VerdictActions extends StatelessWidget {
  const VerdictActions({
    super.key,
    required this.status,
    required this.onDone,
    required this.onTryAgain,
    required this.onReport,
    this.onViewOriginal,
    this.retryable = false,
  });

  final VerificationStatus status;
  final VoidCallback onDone;
  final VoidCallback onTryAgain;
  final VoidCallback onReport;
  final VoidCallback? onViewOriginal;

  /// Mirrors VerificationResult.retryable; only meaningful for ERROR.
  final bool retryable;

  bool get _isRetryableError =>
      status == VerificationStatus.error && retryable;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        switch (status) {
          VerificationStatus.fake ||
          VerificationStatus.error when !_isRetryableError =>
            AppButton(
              label: l10n.verdictReportButton,
              icon: Icons.flag_outlined,
              onPressed: onReport,
            ),
          VerificationStatus.duplicate => AppButton(
              label: l10n.verdictViewOriginalButton,
              icon: Icons.receipt_long_outlined,
              onPressed: onViewOriginal,
            ),
          VerificationStatus.error ||
          VerificationStatus.needsReview =>
            AppButton(
              label: l10n.verdictTryAgainButton,
              onPressed: onTryAgain,
            ),
          _ => AppButton(
              label: l10n.verdictDoneButton,
              onPressed: onDone,
            ),
        },
        if (_hasSupportingActions) ..._supporting(context, l10n),
      ],
    );
  }

  bool get _hasSupportingActions =>
      status == VerificationStatus.fake ||
      status == VerificationStatus.duplicate ||
      status == VerificationStatus.error;

  List<Widget> _supporting(BuildContext context, AppLocalizations l10n) {
    return [
      const SizedBox(height: AppSpacing.sm),
      if (_isRetryableError || status == VerificationStatus.duplicate)
        AppButton(
          label: l10n.verdictReportButton,
          variant: AppButtonVariant.secondary,
          onPressed: onReport,
        ),
      const SizedBox(height: AppSpacing.xs),
      AppButton(
        label: l10n.verdictDoneButton,
        variant: AppButtonVariant.ghost,
        onPressed: onDone,
      ),
    ];
  }
}
