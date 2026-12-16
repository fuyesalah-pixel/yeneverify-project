// Two up-front actions: the product's core job, and the list behind it.
import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_radii.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/layout/app_card.dart';

class QuickActionsSection extends StatelessWidget {
  const QuickActionsSection({
    super.key,
    required this.verifyTitle,
    required this.verifyBody,
    required this.transactionsTitle,
    required this.transactionsBody,
    required this.onVerify,
    required this.onTransactions,
    this.bulkTitle,
    this.onBulk,
  });

  final String verifyTitle;
  final String verifyBody;
  final String transactionsTitle;
  final String transactionsBody;
  final VoidCallback onVerify;
  final VoidCallback onTransactions;
  final String? bulkTitle;
  final VoidCallback? onBulk;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        _PrimaryActionCard(
          icon: Icons.document_scanner_rounded,
          title: verifyTitle,
          body: verifyBody,
          onTap: onVerify,
        ),
        const SizedBox(height: AppSpacing.md),
        IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: _SecondaryActionCard(
                  icon: Icons.receipt_long_outlined,
                  title: transactionsTitle,
                  body: transactionsBody,
                  onTap: onTransactions,
                ),
              ),
              if (bulkTitle != null && onBulk != null) ...[
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: _SecondaryActionCard(
                    icon: Icons.layers_outlined,
                    title: bulkTitle!,
                    body: '',
                    onTap: onBulk!,
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}

class _PrimaryActionCard extends StatelessWidget {
  const _PrimaryActionCard({
    required this.icon,
    required this.title,
    required this.body,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String body;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Material(
      color: colors.primaryAction.withValues(alpha: 0.08),
      borderRadius: AppRadii.radiusLg,
      child: InkWell(
        onTap: onTap,
        borderRadius: AppRadii.radiusLg,
        child: Container(
          padding: const EdgeInsets.all(AppSpacing.lg),
          decoration: BoxDecoration(
            borderRadius: AppRadii.radiusLg,
            border:
                Border.all(color: colors.primaryAction.withValues(alpha: 0.16)),
          ),
          child: Row(
            children: [
              Container(
                width: 52,
                height: 52,
                decoration: BoxDecoration(
                  color: colors.primaryAction,
                  borderRadius: AppRadii.radiusMd,
                ),
                child: Icon(icon, color: colors.onPrimary, size: 26),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: AppTypography.headingSmall.copyWith(
                        color: colors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      body,
                      style: AppTypography.bodySmall.copyWith(
                        color: colors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Icon(
                Icons.arrow_forward_rounded,
                color: colors.primaryAction,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SecondaryActionCard extends StatelessWidget {
  const _SecondaryActionCard({
    required this.icon,
    required this.title,
    required this.body,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String body;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return AppCard(
      onTap: onTap,
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: colors.surfaceAlt,
              borderRadius: AppRadii.radiusMd,
            ),
            child: Icon(icon, size: 20, color: colors.textPrimary),
          ),
          const SizedBox(height: AppSpacing.md),
          Text(
            title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.labelLarge.copyWith(color: colors.textPrimary),
          ),
          if (body.isNotEmpty) ...[
            const SizedBox(height: AppSpacing.micro),
            Text(
              body,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: AppTypography.bodySmall.copyWith(
                color: colors.textSecondary,
              ),
            ),
          ],
        ],
      ),
    );
  }
}
