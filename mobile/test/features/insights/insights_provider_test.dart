import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yene_verify/core/network/api_error.dart';
import 'package:yene_verify/core/network/api_result.dart';
import 'package:yene_verify/features/dashboard/data/analytics_api.dart';
import 'package:yene_verify/features/dashboard/data/models/analytics_summary.dart';
import 'package:yene_verify/features/dashboard/data/models/analytics_trend.dart';
import 'package:yene_verify/features/insights/presentation/providers/insights_providers.dart';

AnalyticsSummary testSummary({int count = 3, String amountMinor = '30000'}) {
  return AnalyticsSummary(
    days: 30,
    count: count,
    amountMinor: amountMinor,
    avgAmountMinor: '10000',
    uniqueSenders: 2,
    uniqueSubMerchants: 1,
  );
}

AnalyticsTrend testTrend() {
  return const AnalyticsTrend(
    currentCount: 3,
    currentAmountMinor: '30000',
    previousCount: 2,
    previousAmountMinor: '20000',
    direction: 'up',
    countPct: 50,
    amountPct: 50,
  );
}

List<Map<String, dynamic>> zeroPeakHours() {
  return [
    for (var hour = 0; hour < 24; hour++)
      {'hour': hour, 'count': 0, 'amountMinor': '0'},
  ];
}

List<Map<String, dynamic>> zeroBestDays() {
  return [
    for (var day = 1; day <= 7; day++)
      {'dayOfWeek': day, 'count': 0, 'amountMinor': '0'},
  ];
}

/// Extends the concrete client so unimplemented calls keep working while the
/// test overrides only the endpoints it cares about.
class FakeAnalyticsApi extends AnalyticsApi {
  FakeAnalyticsApi({
    this.summaryResult,
    this.trendResult,
    this.bestProductsResult,
    this.peakHoursResult,
    this.bestDaysResult,
    this.bestMonthsResult,
    this.recommendationsResult,
    this.anomaliesResult,
  }) : super(Dio());

  final ApiResult<AnalyticsSummary>? summaryResult;
  final ApiResult<AnalyticsTrend>? trendResult;
  final ApiResult<List<Map<String, dynamic>>>? bestProductsResult;
  final ApiResult<List<Map<String, dynamic>>>? peakHoursResult;
  final ApiResult<List<Map<String, dynamic>>>? bestDaysResult;
  final ApiResult<List<Map<String, dynamic>>>? bestMonthsResult;
  final ApiResult<List<Map<String, dynamic>>>? recommendationsResult;
  final ApiResult<List<Map<String, dynamic>>>? anomaliesResult;

  @override
  Future<ApiResult<AnalyticsSummary>> summary({
    DateTime? from,
    DateTime? to,
  }) async =>
      summaryResult ?? Success(testSummary());

  @override
  Future<ApiResult<AnalyticsTrend>> trend({
    DateTime? from,
    DateTime? to,
  }) async =>
      trendResult ?? Success(testTrend());

  @override
  Future<ApiResult<List<Map<String, dynamic>>>> bestProducts({
    DateTime? from,
    DateTime? to,
  }) async =>
      bestProductsResult ??
      const Success([
        {
          'label': 'Coffee',
          'count': 2,
          'amountMinor': '20000',
          'share': 0.66,
        },
      ]);

  @override
  Future<ApiResult<List<Map<String, dynamic>>>> peakHours({
    DateTime? from,
    DateTime? to,
  }) async =>
      peakHoursResult ?? Success(zeroPeakHours());

  @override
  Future<ApiResult<List<Map<String, dynamic>>>> bestDays({
    DateTime? from,
    DateTime? to,
  }) async =>
      bestDaysResult ?? Success(zeroBestDays());

  @override
  Future<ApiResult<List<Map<String, dynamic>>>> bestMonths({
    DateTime? from,
    DateTime? to,
  }) async =>
      bestMonthsResult ??
      const Success([
        {'yearMonth': '2026-11', 'count': 2, 'amountMinor': '20000'},
      ]);

  @override
  Future<ApiResult<List<Map<String, dynamic>>>> recommendations({
    DateTime? from,
    DateTime? to,
  }) async =>
      recommendationsResult ??
      const Success([
        {
          'id': 'r1',
          'severity': 'opportunity',
          'title': 'Grow mornings',
          'body': 'Run a promo before noon.',
        },
      ]);

  @override
  Future<ApiResult<List<Map<String, dynamic>>>> anomalies({
    DateTime? from,
    DateTime? to,
  }) async =>
      anomaliesResult ??
      const Success([
        {
          'date': '2026-11-20',
          'count': 9,
          'amountMinor': '90000',
          'zScore': 3.1,
          'direction': 'spike',
        },
      ]);
}

ProviderContainer containerWith(AnalyticsApi api) {
  return ProviderContainer(
    overrides: [analyticsApiProvider.overrideWithValue(api)],
  );
}

void main() {
  test('composes every analytics endpoint into one InsightsData', () async {
    final container = containerWith(FakeAnalyticsApi());
    addTearDown(container.dispose);

    final data = await container.read(insightsDataProvider.future);

    expect(data.summary.count, 3);
    expect(data.trend?.currentCount, 3);
    expect(data.bestProducts.single.label, 'Coffee');
    expect(data.bestProducts.single.amountMinor, 20000);
    expect(data.bestProducts.single.share, closeTo(0.66, 1e-9));
    expect(data.peakHours, hasLength(24));
    expect(data.bestDays, hasLength(7));
    expect(data.bestMonths.single.yearMonth, '2026-11');
    expect(data.bestMonths.single.month, DateTime(2026, 11));
    expect(data.recommendations.single.severity, 'opportunity');
    expect(data.anomalies.single.isSpike, isTrue);
    expect(data.anomalies.single.zScore, closeTo(3.1, 1e-9));
    expect(data.isEmpty, isFalse);
  });

  test('a summary failure is fatal for the whole screen', () async {
    final container = containerWith(
      FakeAnalyticsApi(
        summaryResult: const Failure(ApiError(message: 'analytics down')),
      ),
    );
    addTearDown(container.dispose);

    await expectLater(
      container.read(insightsDataProvider.future),
      throwsA(isA<ApiError>()),
    );
  });

  test('optional sections degrade to empty lists on failure', () async {
    final container = containerWith(
      FakeAnalyticsApi(
        bestProductsResult:
            const Failure(ApiError(message: 'products unavailable')),
        anomaliesResult:
            const Failure(ApiError(message: 'anomalies unavailable')),
      ),
    );
    addTearDown(container.dispose);

    final data = await container.read(insightsDataProvider.future);

    expect(data.summary.count, 3);
    expect(data.bestProducts, isEmpty);
    expect(data.anomalies, isEmpty);
  });

  test('reports empty when the range has no verifications', () async {
    final container = containerWith(
      FakeAnalyticsApi(
        summaryResult: Success(testSummary(count: 0, amountMinor: '0')),
        bestProductsResult: const Success([]),
        bestMonthsResult: const Success([]),
        recommendationsResult: const Success([]),
        anomaliesResult: const Success([]),
      ),
    );
    addTearDown(container.dispose);

    final data = await container.read(insightsDataProvider.future);

    expect(data.isEmpty, isTrue);
  });
}
