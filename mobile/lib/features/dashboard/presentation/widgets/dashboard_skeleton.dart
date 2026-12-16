// First-load skeleton: the same blocks as the real dashboard, so nothing
// jumps when data lands.
import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_radii.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/widgets/layout/app_loading_skeleton.dart';

class DashboardSkeleton extends StatelessWidget {
  const DashboardSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return SafeArea(
      child: AppShimmer(
        child: ListView(
          physics: const NeverScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(
            AppSpacing.lg,
            AppSpacing.lg,
            AppSpacing.lg,
            AppSpacing.xxxl,
          ),
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      AppSkeleton.text(width: 180, height: 28),
                      const SizedBox(height: AppSpacing.sm),
                      AppSkeleton.text(width: 140, height: 14),
                    ],
                  ),
                ),
                AppSkeleton.rect(width: 44, height: 44, radius: AppRadii.md),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            Container(
              height: 190,
              decoration: BoxDecoration(
                color: colors.surfaceAlt,
                borderRadius: AppRadii.radiusLg,
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            AppSkeleton.text(width: 120, height: 18),
            const SizedBox(height: AppSpacing.sm),
            const Row(
              children: [
                Expanded(child: _StatBlock()),
                SizedBox(width: AppSpacing.md),
                Expanded(child: _StatBlock()),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            Container(
              height: 84,
              decoration: BoxDecoration(
                color: colors.surfaceAlt,
                borderRadius: AppRadii.radiusLg,
              ),
            ),
            const SizedBox(height: AppSpacing.md),
            const Row(
              children: [
                Expanded(child: _ActionBlock()),
                SizedBox(width: AppSpacing.md),
                Expanded(child: _ActionBlock()),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            AppSkeleton.text(width: 140, height: 18),
            const SizedBox(height: AppSpacing.md),
            const TransactionListSkeleton(count: 4),
          ],
        ),
      ),
    );
  }
}

class _StatBlock extends StatelessWidget {
  const _StatBlock();

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return Container(
      height: 108,
      decoration: BoxDecoration(
        color: colors.surface,
        borderRadius: AppRadii.radiusLg,
        border: Border.all(color: colors.border),
      ),
      padding: AppSpacing.insetLg,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AppSkeleton.text(width: 70, height: 12),
          const SizedBox(height: AppSpacing.md),
          AppSkeleton.text(width: 96, height: 22),
          const Spacer(),
          AppSkeleton.text(width: 54, height: 12),
        ],
      ),
    );
  }
}

class _ActionBlock extends StatelessWidget {
  const _ActionBlock();

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return Container(
      height: 110,
      decoration: BoxDecoration(
        color: colors.surface,
        borderRadius: AppRadii.radiusLg,
        border: Border.all(color: colors.border),
      ),
      padding: AppSpacing.insetLg,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AppSkeleton.rect(width: 40, height: 40, radius: AppRadii.md),
          const Spacer(),
          AppSkeleton.text(width: 90, height: 14),
        ],
      ),
    );
  }
}
