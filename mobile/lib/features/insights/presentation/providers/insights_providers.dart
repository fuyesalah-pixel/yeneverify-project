// ============================================================
// Yene Verify — Insights providers
//
// One composite read for the Insights tabs. Every /analytics/*
// endpoint shares the same from/to window, so fetching them
// together keeps the screen on a single range selection and one
// pull-to-refresh. A summary failure is fatal (that is the whole
// screen), while optional sections degrade to empty lists.
// ============================================================

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/network/api_error.dart';
import '../../../../core/network/api_result.dart';
import '../../../dashboard/data/analytics_api.dart';
import '../../../dashboard/data/models/analytics_summary.dart';
import '../../../dashboard/data/models/analytics_trend.dart';
import '../../data/models/insight_models.dart';

enum InsightsRange { seven, thirty, ninety, threeSixtyFive }

extension InsightsRangeX on InsightsRange {
  int get days {
    switch (this) {
      case InsightsRange.seven:
        return 7;
      case InsightsRange.thirty:
        return 30;
      case InsightsRange.ninety:
        return 90;
      case InsightsRange.threeSixtyFive:
        return 365;
    }
  }
}

final insightsRangeProvider = StateProvider<InsightsRange>(
  (ref) => InsightsRange.thirty,
);

class InsightsData {
  const InsightsData({
    required this.summary,
    required this.trend,
    required this.bestProducts,
    required this.peakHours,
    required this.bestDays,
    required this.bestMonths,
    required this.recommendations,
    required this.anomalies,
  });

  final AnalyticsSummary summary;
  final AnalyticsTrend? trend;
  final List<BestProductInsight> bestProducts;
  final List<PeakHourInsight> peakHours;
  final List<BestDayInsight> bestDays;
  final List<BestMonthInsight> bestMonths;
  final List<RecommendationInsight> recommendations;
  final List<AnomalyInsight> anomalies;

  bool get isEmpty =>
      summary.count == 0 &&
      bestProducts.isEmpty &&
      peakHours.every((hour) => hour.count == 0) &&
      bestDays.every((day) => day.count == 0) &&
      bestMonths.isEmpty;
}

List<T> _parse<T>(
  ApiResult<List<Map<String, dynamic>>> result,
  T Function(Map<String, dynamic>) fromJson,
) {
  final rows = result.dataOrNull ?? const <Map<String, dynamic>>[];
  return rows.map(fromJson).toList(growable: false);
}

final insightsDataProvider =
    FutureProvider.autoDispose<InsightsData>((ref) async {
  final range = ref.watch(insightsRangeProvider);
  final now = DateTime.now();
  // Calendar-day inclusive window: "7 days" is today plus the 6 before
  // it. Using a single `now` keeps the span inside the backend's 365-day
  // limit (a second `DateTime.now()` can push it over).
  final from = DateTime(now.year, now.month, now.day)
      .subtract(Duration(days: range.days - 1));

  final api = ref.read(analyticsApiProvider);
  final (
    summary,
    trend,
    products,
    peakHours,
    bestDays,
    bestMonths,
    recommendations,
    anomalies,
  ) = await (
    api.summary(from: from, to: now),
    api.trend(from: from, to: now),
    api.bestProducts(from: from, to: now),
    api.peakHours(from: from, to: now),
    api.bestDays(from: from, to: now),
    api.bestMonths(from: from, to: now),
    api.recommendations(from: from, to: now),
    api.anomalies(from: from, to: now),
  ).wait;

  final summaryData = summary.dataOrNull;
  if (summaryData == null) {
    throw summary.errorOrNull ??
        const ApiError(message: 'Analytics unavailable');
  }

  return InsightsData(
    summary: summaryData,
    trend: trend.dataOrNull,
    bestProducts: _parse(products, BestProductInsight.fromJson),
    peakHours: _parse(peakHours, PeakHourInsight.fromJson),
    bestDays: _parse(bestDays, BestDayInsight.fromJson),
    bestMonths: _parse(bestMonths, BestMonthInsight.fromJson),
    recommendations: _parse(recommendations, RecommendationInsight.fromJson),
    anomalies: _parse(anomalies, AnomalyInsight.fromJson),
  );
});
