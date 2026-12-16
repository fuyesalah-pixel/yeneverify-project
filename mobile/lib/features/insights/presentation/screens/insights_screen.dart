// ============================================================
// Yene Verify — Insights screen
//
// Merchant-only sales analytics built from the eight /analytics/*
// endpoints that exist on the backend: summary, trend, best
// products, peak hours, best days, best months, recommendations
// and anomalies. Sub-merchants never reach this screen from the
// shell, but a deep link still shows a clear permission notice.
// ============================================================

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/network/api_error.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_radii.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/fintech/amount_text.dart';
import '../../../../core/widgets/fintech/stat_card.dart';
import '../../../../core/widgets/fintech/trend_chip.dart';
import '../../../../core/widgets/layout/app_card.dart';
import '../../../../core/widgets/layout/app_empty_state.dart';
import '../../../../core/widgets/layout/app_error_state.dart';
import '../../../../core/widgets/layout/app_loading_skeleton.dart';
import '../../../../core/widgets/layout/section_header.dart';
import '../../../auth/domain/auth_notifier.dart';
import '../../../dashboard/data/models/analytics_summary.dart';
import '../../../dashboard/data/models/analytics_trend.dart';
import '../../data/models/insight_models.dart';
import '../providers/insights_providers.dart';

class InsightsScreen extends ConsumerWidget {
  const InsightsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final role = ref.watch(authProvider).valueOrNull?.user?.role;

    if (role == 'SUB_MERCHANT') {
      return Scaffold(
        backgroundColor: colors.background,
        appBar: AppBar(title: Text(l10n.insightsTitle)),
        body: AppEmptyState(
          icon: Icons.insights_outlined,
          title: l10n.insightsMerchantOnlyTitle,
          body: l10n.insightsMerchantOnlyBody,
        ),
      );
    }

    final range = ref.watch(insightsRangeProvider);
    final dataAsync = ref.watch(insightsDataProvider);

    return DefaultTabController(
      length: 4,
      child: Scaffold(
        backgroundColor: colors.background,
        appBar: AppBar(
          title: Text(l10n.insightsTitle),
          actions: [
            _RangeMenu(range: range),
            IconButton(
              icon: const Icon(Icons.refresh_rounded),
              tooltip: l10n.refreshNow,
              onPressed: () => _refreshInsights(ref),
            ),
          ],
          bottom: TabBar(
            isScrollable: true,
            tabAlignment: TabAlignment.start,
            labelColor: colors.primaryAction,
            unselectedLabelColor: colors.textSecondary,
            indicatorColor: colors.primaryAction,
            labelStyle: AppTypography.labelMedium.copyWith(
              fontWeight: FontWeight.w600,
            ),
            tabs: [
              Tab(text: l10n.insightsTabOverview),
              Tab(text: l10n.insightsTabTrends),
              Tab(text: l10n.insightsTabProducts),
              Tab(text: l10n.insightsTabTips),
            ],
          ),
        ),
        body: dataAsync.when(
          skipLoadingOnRefresh: true,
          loading: () => const _InsightsSkeleton(),
          error: (error, _) {
            // A stale role can let a sub-merchant reach a deep link. The
            // backend still rejects the analytics calls with 403, so show
            // the same permission notice instead of a generic error.
            if (error is ApiError && error.httpStatus == 403) {
              return AppEmptyState(
                icon: Icons.lock_outline_rounded,
                title: l10n.insightsMerchantOnlyTitle,
                body: l10n.insightsMerchantOnlyBody,
              );
            }
            return AppErrorState(
              message: error is ApiError
                  ? error.userFacingMessage(l10n)
                  : l10n.genericError,
              retryLabel: l10n.retryLabel,
              onRetry: () => _refreshInsights(ref),
            );
          },
          data: (data) {
            if (data.isEmpty) {
              return _EmptyInsights(
                onRefresh: () => _refreshInsights(ref),
              );
            }
            return TabBarView(
              children: [
                _OverviewTab(
                  data: data,
                  onRefresh: () => _refreshInsights(ref),
                ),
                _TrendsTab(
                  data: data,
                  onRefresh: () => _refreshInsights(ref),
                ),
                _ProductsTab(
                  data: data,
                  onRefresh: () => _refreshInsights(ref),
                ),
                _TipsTab(
                  data: data,
                  onRefresh: () => _refreshInsights(ref),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

Future<void> _refreshInsights(WidgetRef ref) async {
  ref.invalidate(insightsDataProvider);
  try {
    await ref.read(insightsDataProvider.future);
  } catch (_) {
    // The provider renders the error state; a failed pull is not unhandled.
  }
}

String _rangeLabel(AppLocalizations l10n, InsightsRange range) {
  return switch (range) {
    InsightsRange.seven => l10n.dashboardRange7,
    InsightsRange.thirty => l10n.dashboardRange30,
    InsightsRange.ninety => l10n.dashboardRange90,
    InsightsRange.threeSixtyFive => l10n.dashboardRange365,
  };
}

class _RangeMenu extends ConsumerWidget {
  const _RangeMenu({required this.range});

  final InsightsRange range;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return PopupMenuButton<InsightsRange>(
      tooltip: l10n.dateRangeLabel,
      initialValue: range,
      onSelected: (value) {
        ref.read(insightsRangeProvider.notifier).state = value;
      },
      itemBuilder: (_) => [
        for (final value in InsightsRange.values)
          PopupMenuItem<InsightsRange>(
            value: value,
            child: Text(
              _rangeLabel(l10n, value),
              style: AppTypography.bodyMedium.copyWith(
                color: colors.textPrimary,
              ),
            ),
          ),
      ],
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.sm),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.calendar_today_outlined,
              size: 16,
              color: colors.textSecondary,
            ),
            const SizedBox(width: AppSpacing.xs),
            Text(
              _rangeLabel(l10n, range),
              style: AppTypography.labelMedium.copyWith(
                color: colors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ── Overview ────────────────────────────────────────────────────────────────

class _OverviewTab extends StatelessWidget {
  const _OverviewTab({required this.data, required this.onRefresh});

  final InsightsData data;
  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return RefreshIndicator(
      color: colors.primaryAction,
      onRefresh: onRefresh,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.xxxl,
        ),
        children: [
          _SummaryGrid(summary: data.summary),
          const SizedBox(height: AppSpacing.lg),
          if (data.trend != null) ...[
            _TrendCard(trend: data.trend!),
            const SizedBox(height: AppSpacing.lg),
          ],
          if (data.bestProducts.isNotEmpty) ...[
            SectionHeader(title: l10n.insightsTopProducts),
            const SizedBox(height: AppSpacing.sm),
            for (final entry
                in data.bestProducts.take(3).toList().asMap().entries)
              Padding(
                padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                child: _ProductTile(
                  rank: entry.key + 1,
                  product: entry.value,
                ),
              ),
            const SizedBox(height: AppSpacing.lg),
          ],
        ],
      ),
    );
  }
}

class _SummaryGrid extends StatelessWidget {
  const _SummaryGrid({required this.summary});

  final AnalyticsSummary summary;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: StatCard(
                label: l10n.insightsVerifications,
                value: Text(
                  '${summary.count}',
                  style: AppTypography.headingSmall.copyWith(
                    color: colors.textPrimary,
                  ),
                ),
              ),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: StatCard(
                label: l10n.insightsTotalAmount,
                value: AmountText(
                  amountMinor: summary.amountValue,
                  size: AmountTextSize.heading,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: AppSpacing.md),
        Row(
          children: [
            Expanded(
              child: StatCard(
                label: l10n.insightsAvgTransaction,
                value: AmountText(
                  amountMinor: int.tryParse(summary.avgAmountMinor) ?? 0,
                  size: AmountTextSize.heading,
                ),
              ),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: StatCard(
                label: l10n.insightsSenders,
                value: Text(
                  '${summary.uniqueSenders}',
                  style: AppTypography.headingSmall.copyWith(
                    color: colors.textPrimary,
                  ),
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _TrendCard extends StatelessWidget {
  const _TrendCard({required this.trend});

  final AnalyticsTrend trend;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.insightTrend,
            style: AppTypography.headingSmall.copyWith(
              color: colors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          _TrendMetric(
            label: l10n.insightsTotalAmount,
            value: AmountText(
              amountMinor: trend.currentAmountValue,
              size: AmountTextSize.heading,
            ),
            percent: trend.amountPct,
            direction: _directionFor(trend.amountPct),
          ),
          const SizedBox(height: AppSpacing.md),
          _TrendMetric(
            label: l10n.insightsVerifications,
            value: Text(
              '${trend.currentCount}',
              style: AppTypography.headingSmall.copyWith(
                color: colors.textPrimary,
              ),
            ),
            percent: trend.countPct,
            direction: _directionFor(trend.countPct),
          ),
          const SizedBox(height: AppSpacing.md),
          Divider(height: 1, color: colors.divider),
          const SizedBox(height: AppSpacing.md),
          Text(
            '${l10n.insightsPreviousPeriod}: '
            '${l10n.insightsVerificationCount(trend.previousCount)}',
            style: AppTypography.bodySmall.copyWith(
              color: colors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.xs),
          AmountText(
            amountMinor: int.tryParse(trend.previousAmountMinor) ?? 0,
            size: AmountTextSize.caption,
            color: colors.textSecondary,
          ),
        ],
      ),
    );
  }
}

class _TrendMetric extends StatelessWidget {
  const _TrendMetric({
    required this.label,
    required this.value,
    required this.percent,
    required this.direction,
  });

  final String label;
  final Widget value;
  final double? percent;
  final TrendDirection direction;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                label,
                style: AppTypography.bodyMedium.copyWith(
                  color: colors.textSecondary,
                ),
              ),
            ),
            TrendChip(direction: direction, percent: percent),
          ],
        ),
        const SizedBox(height: AppSpacing.xs),
        value,
      ],
    );
  }
}

// ── Trends ──────────────────────────────────────────────────────────────────

class _TrendsTab extends StatelessWidget {
  const _TrendsTab({required this.data, required this.onRefresh});

  final InsightsData data;
  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return RefreshIndicator(
      color: colors.primaryAction,
      onRefresh: onRefresh,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.xxxl,
        ),
        children: [
          _PeakHoursCard(hours: data.peakHours),
          const SizedBox(height: AppSpacing.lg),
          _BestDaysCard(days: data.bestDays),
          const SizedBox(height: AppSpacing.lg),
          _BestMonthsCard(months: data.bestMonths),
        ],
      ),
    );
  }
}

class _PeakHoursCard extends StatelessWidget {
  const _PeakHoursCard({required this.hours});

  final List<PeakHourInsight> hours;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final maxCount = hours.fold<int>(
      0,
      (max, hour) => hour.count > max ? hour.count : max,
    );
    final hasData = maxCount > 0;
    final topHour = hours.isEmpty
        ? 0
        : hours.reduce((a, b) => b.count > a.count ? b : a).hour;

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.insightPeakHours,
            style: AppTypography.headingSmall.copyWith(
              color: colors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            l10n.insightsPeakHoursSubtitle,
            style: AppTypography.bodySmall.copyWith(
              color: colors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          if (!hasData)
            Text(
              l10n.noInsightsBody,
              style: AppTypography.bodyMedium.copyWith(
                color: colors.textSecondary,
              ),
            )
          else ...[
            Text(
              l10n.insightsTopHour(topHour),
              style: AppTypography.labelMedium.copyWith(
                color: colors.primaryAction,
              ),
            ),
            const SizedBox(height: AppSpacing.sm),
            SizedBox(
              height: 130,
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  for (final hour in hours)
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.micro,
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
                            Expanded(
                              child: Align(
                                alignment: Alignment.bottomCenter,
                                child: FractionallySizedBox(
                                  widthFactor: 1,
                                  heightFactor: hour.count == 0
                                      ? 0
                                      : (hour.count / maxCount)
                                          .clamp(0.05, 1.0),
                                  child: Container(
                                    decoration: BoxDecoration(
                                      color: hour.hour == topHour
                                          ? colors.primaryAction
                                          : colors.primaryAction
                                              .withValues(alpha: 0.28),
                                      borderRadius: AppRadii.radiusSm,
                                    ),
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(height: AppSpacing.xs),
                            Text(
                              hour.hour % 6 == 0 ? '${hour.hour}' : '',
                              style: AppTypography.labelSmall.copyWith(
                                color: colors.textDisabled,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _BestDaysCard extends StatelessWidget {
  const _BestDaysCard({required this.days});

  final List<BestDayInsight> days;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final maxCount = days.fold<int>(
      0,
      (max, day) => day.count > max ? day.count : max,
    );
    final hasData = maxCount > 0;
    final topDay = days.isEmpty
        ? 1
        : days.reduce((a, b) => b.count > a.count ? b : a).dayOfWeek;

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.insightBestDays,
            style: AppTypography.headingSmall.copyWith(
              color: colors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            l10n.insightsBestDaysSubtitle,
            style: AppTypography.bodySmall.copyWith(
              color: colors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          if (!hasData)
            Text(
              l10n.noInsightsBody,
              style: AppTypography.bodyMedium.copyWith(
                color: colors.textSecondary,
              ),
            )
          else
            SizedBox(
              height: 120,
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  for (final day in days)
                    Expanded(
                      child: Semantics(
                        label: '${_weekdayLabel(context, day.dayOfWeek)} '
                            '${l10n.insightsVerificationCount(day.count)}',
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: AppSpacing.xs,
                          ),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              Expanded(
                                child: Align(
                                  alignment: Alignment.bottomCenter,
                                  child: FractionallySizedBox(
                                    widthFactor: 1,
                                    heightFactor: day.count == 0
                                        ? 0
                                        : (day.count / maxCount)
                                            .clamp(0.05, 1.0),
                                    child: Container(
                                      decoration: BoxDecoration(
                                        color: day.dayOfWeek == topDay
                                            ? colors.primaryAction
                                            : colors.primaryAction
                                                .withValues(alpha: 0.28),
                                        borderRadius: AppRadii.radiusSm,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(height: AppSpacing.xs),
                              Text(
                                _weekdayLabel(context, day.dayOfWeek),
                                style: AppTypography.labelSmall.copyWith(
                                  color: colors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class _BestMonthsCard extends StatelessWidget {
  const _BestMonthsCard({required this.months});

  final List<BestMonthInsight> months;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final maxAmount = months.fold<int>(
      0,
      (max, month) => month.amountMinor > max ? month.amountMinor : max,
    );

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.insightsBestMonths,
            style: AppTypography.headingSmall.copyWith(
              color: colors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          if (months.isEmpty)
            Text(
              l10n.noInsightsBody,
              style: AppTypography.bodyMedium.copyWith(
                color: colors.textSecondary,
              ),
            )
          else
            for (final month in months)
              Padding(
                padding: const EdgeInsets.only(bottom: AppSpacing.md),
                child: Row(
                  children: [
                    SizedBox(
                      width: 64,
                      child: Text(
                        _monthLabel(context, month),
                        style: AppTypography.labelMedium.copyWith(
                          color: colors.textPrimary,
                        ),
                      ),
                    ),
                    const SizedBox(width: AppSpacing.sm),
                    Expanded(
                      child: ClipRRect(
                        borderRadius: AppRadii.radiusSm,
                        child: LinearProgressIndicator(
                          value: maxAmount == 0
                              ? 0
                              : (month.amountMinor / maxAmount).clamp(0.0, 1.0),
                          minHeight: 8,
                          backgroundColor: colors.surfaceAlt,
                          valueColor: AlwaysStoppedAnimation<Color>(
                            colors.primaryAction,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: AppSpacing.sm),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        AmountText(
                          amountMinor: month.amountMinor,
                          size: AmountTextSize.caption,
                        ),
                        Text(
                          '${month.count}',
                          style: AppTypography.labelSmall.copyWith(
                            color: colors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
        ],
      ),
    );
  }
}

// ── Products ────────────────────────────────────────────────────────────────

class _ProductsTab extends StatelessWidget {
  const _ProductsTab({required this.data, required this.onRefresh});

  final InsightsData data;
  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return RefreshIndicator(
      color: colors.primaryAction,
      onRefresh: onRefresh,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.xxxl,
        ),
        children: [
          Text(
            l10n.insightBestProducts,
            style: AppTypography.headingMedium.copyWith(
              color: colors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            l10n.insightsProductsSubtitle,
            style: AppTypography.bodySmall.copyWith(
              color: colors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.lg),
          if (data.bestProducts.isEmpty)
            AppEmptyState(
              compact: true,
              icon: Icons.inventory_2_outlined,
              title: l10n.insightsProductsEmpty,
              body: l10n.noInsightsBody,
            )
          else
            for (final entry in data.bestProducts.asMap().entries)
              Padding(
                padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                child: _ProductTile(
                  rank: entry.key + 1,
                  product: entry.value,
                ),
              ),
        ],
      ),
    );
  }
}

class _ProductTile extends StatelessWidget {
  const _ProductTile({required this.rank, required this.product});

  final int rank;
  final BestProductInsight product;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final label =
        product.label.isEmpty ? l10n.insightsUnlabeledProduct : product.label;

    return AppCard(
      padding: AppSpacing.insetMd,
      child: Row(
        children: [
          _RankBadge(rank: rank),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTypography.labelLarge.copyWith(
                    color: colors.textPrimary,
                  ),
                ),
                const SizedBox(height: AppSpacing.micro),
                Text(
                  '${l10n.insightsVerificationCount(product.count)} · '
                  '${l10n.insightsShare((product.share * 100).toStringAsFixed(0))}',
                  style: AppTypography.bodySmall.copyWith(
                    color: colors.textSecondary,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: AppSpacing.sm),
          AmountText(
            amountMinor: product.amountMinor,
            size: AmountTextSize.body,
            color: colors.textPrimary,
          ),
        ],
      ),
    );
  }
}

class _RankBadge extends StatelessWidget {
  const _RankBadge({required this.rank});

  final int rank;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    final isTop = rank == 1;

    return Container(
      width: 28,
      height: 28,
      decoration: BoxDecoration(
        color: isTop
            ? colors.primaryAction.withValues(alpha: 0.12)
            : colors.surfaceAlt,
        borderRadius: AppRadii.radiusSm,
      ),
      child: Center(
        child: Text(
          '$rank',
          style: AppTypography.labelMedium.copyWith(
            color: isTop ? colors.primaryAction : colors.textSecondary,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
    );
  }
}

// ── Tips ────────────────────────────────────────────────────────────────────

class _TipsTab extends StatelessWidget {
  const _TipsTab({required this.data, required this.onRefresh});

  final InsightsData data;
  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return RefreshIndicator(
      color: colors.primaryAction,
      onRefresh: onRefresh,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.xxxl,
        ),
        children: [
          _RecommendationsCard(items: data.recommendations),
          const SizedBox(height: AppSpacing.lg),
          _AnomaliesCard(items: data.anomalies),
        ],
      ),
    );
  }
}

class _RecommendationsCard extends StatelessWidget {
  const _RecommendationsCard({required this.items});

  final List<RecommendationInsight> items;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.insightRecommendations,
            style: AppTypography.headingSmall.copyWith(
              color: colors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          if (items.isEmpty)
            Text(
              l10n.insightsRecommendationsEmpty,
              style: AppTypography.bodyMedium.copyWith(
                color: colors.textSecondary,
              ),
            )
          else
            for (final item in items)
              Padding(
                padding: const EdgeInsets.only(bottom: AppSpacing.md),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _TipIcon(severity: item.severity),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item.title,
                            style: AppTypography.labelLarge.copyWith(
                              color: colors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: AppSpacing.xs),
                          Text(
                            item.body,
                            style: AppTypography.bodySmall.copyWith(
                              color: colors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
        ],
      ),
    );
  }
}

class _TipIcon extends StatelessWidget {
  const _TipIcon({required this.severity});

  final String severity;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    final (color, icon) = switch (severity) {
      'warning' => (colors.warning, Icons.warning_amber_rounded),
      'opportunity' => (colors.primaryAction, Icons.trending_up_rounded),
      _ => (colors.info, Icons.lightbulb_outline_rounded),
    };

    return Container(
      width: 32,
      height: 32,
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: AppRadii.radiusMd,
      ),
      child: Icon(icon, size: 18, color: color),
    );
  }
}

class _AnomaliesCard extends StatelessWidget {
  const _AnomaliesCard({required this.items});

  final List<AnomalyInsight> items;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.insightAnomalies,
            style: AppTypography.headingSmall.copyWith(
              color: colors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          if (items.isEmpty)
            Text(
              l10n.insightsAnomaliesEmpty,
              style: AppTypography.bodyMedium.copyWith(
                color: colors.textSecondary,
              ),
            )
          else
            for (final item in items)
              Padding(
                padding: const EdgeInsets.only(bottom: AppSpacing.md),
                child: Row(
                  children: [
                    _TipIcon(severity: item.isSpike ? 'warning' : 'info'),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item.isSpike
                                ? l10n.insightsAnomalySpike
                                : l10n.insightsAnomalyDrop,
                            style: AppTypography.labelLarge.copyWith(
                              color: colors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: AppSpacing.xs),
                          Text(
                            '${_dateLabel(context, item.date)} · '
                            '${l10n.insightsVerificationCount(item.count)}',
                            style: AppTypography.bodySmall.copyWith(
                              color: colors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: AppSpacing.sm),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        AmountText(
                          amountMinor: item.amountMinor,
                          size: AmountTextSize.caption,
                        ),
                        const SizedBox(height: AppSpacing.micro),
                        Text(
                          l10n.insightsAnomalyZScore(
                            item.zScore.abs().toStringAsFixed(1),
                          ),
                          style: AppTypography.labelSmall.copyWith(
                            color: colors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
        ],
      ),
    );
  }
}

// ── Shared helpers ──────────────────────────────────────────────────────────

TrendDirection _directionFor(double? percent) {
  if (percent == null) return TrendDirection.flat;
  if (percent > 0) return TrendDirection.up;
  if (percent < 0) return TrendDirection.down;
  return TrendDirection.flat;
}

String _weekdayLabel(BuildContext context, int dayOfWeek) {
  // 2024-01-01 is a Monday; shifting by (dow - 1) gives the matching day.
  final date = DateTime(2024, 1, 1).add(Duration(days: dayOfWeek - 1));
  return DateFormat.E(AppLocalizations.of(context).localeName).format(date);
}

String _monthLabel(BuildContext context, BestMonthInsight month) {
  final date = month.month;
  if (date == null) return month.yearMonth;
  return DateFormat.yMMM(AppLocalizations.of(context).localeName).format(date);
}

String _dateLabel(BuildContext context, String isoDate) {
  final date = DateTime.tryParse(isoDate);
  if (date == null) return isoDate;
  return DateFormat.yMMMd(AppLocalizations.of(context).localeName).format(date);
}

// ── States ──────────────────────────────────────────────────────────────────

class _EmptyInsights extends StatelessWidget {
  const _EmptyInsights({required this.onRefresh});

  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return RefreshIndicator(
      color: colors.primaryAction,
      onRefresh: onRefresh,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.only(top: AppSpacing.xxxl),
        children: [
          AppEmptyState(
            icon: Icons.insights_outlined,
            title: l10n.noInsightsTitle,
            body: l10n.noInsightsBody,
          ),
        ],
      ),
    );
  }
}

class _InsightsSkeleton extends StatelessWidget {
  const _InsightsSkeleton();

  @override
  Widget build(BuildContext context) {
    return AppShimmer(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.lg,
          AppSpacing.xxxl,
        ),
        children: [
          Row(
            children: [
              Expanded(
                  child: AppSkeleton.rect(height: 96, radius: AppRadii.lg)),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                  child: AppSkeleton.rect(height: 96, radius: AppRadii.lg)),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                  child: AppSkeleton.rect(height: 96, radius: AppRadii.lg)),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                  child: AppSkeleton.rect(height: 96, radius: AppRadii.lg)),
            ],
          ),
          const SizedBox(height: AppSpacing.lg),
          AppSkeleton.rect(height: 180, radius: AppRadii.lg),
          const SizedBox(height: AppSpacing.lg),
          AppSkeleton.rect(height: 140, radius: AppRadii.lg),
        ],
      ),
    );
  }
}
