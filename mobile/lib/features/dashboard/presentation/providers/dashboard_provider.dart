// Dashboard data: one composite fetch, one AsyncNotifier.
//
// merchants/me is critical — without it there is no screen. Everything else
// is best effort: a failing analytics/subscription/list call becomes a null
// field so the rest of the dashboard still renders, and the UI marks it.
import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/network/api_error.dart';
import '../../../../core/network/api_result.dart';
import '../../../../core/network/socket_service.dart';
import '../../../verify/data/models/verification_summary.dart';
import '../../../verify/data/verify_repository.dart';
import '../../data/analytics_api.dart';
import '../../data/merchants_api.dart';
import '../../data/models/analytics_summary.dart';
import '../../data/models/analytics_trend.dart';
import '../../data/models/merchant_me.dart';
import '../../data/models/subscription_me.dart';
import '../../data/notifications_api.dart';
import '../../data/subscription_api.dart';

/// Ranges the dashboard can ask for. The backend accepts any `from`/`to`
/// pair up to 365 days, so these are just presets.
enum DashboardRange {
  d7(7),
  d30(30),
  d90(90),
  d365(365);

  const DashboardRange(this.days);

  final int days;

  DateTime fromNow(DateTime now) => now.subtract(Duration(days: days));
}

final dashboardRangeProvider = StateProvider<DashboardRange>(
  (ref) => DashboardRange.d30,
);

class DashboardData {
  const DashboardData({
    required this.merchant,
    this.summary,
    this.trend,
    this.subscription,
    this.recent = const [],
    this.unreadCount = 0,
    this.realtimeCredits,
    this.realtimeTransactions,
  });

  final MerchantMe merchant;
  final AnalyticsSummary? summary;
  final AnalyticsTrend? trend;
  final SubscriptionMe? subscription;
  final List<VerificationSummary> recent;
  final int unreadCount;

  /// True when at least one non-critical call failed. The screen shows a
  /// quiet banner instead of pretending the zeros are real.
  bool get partial => summary == null || trend == null || subscription == null;

  /// Real-time credit count override from the WebSocket, if available.
  final int? realtimeCredits;

  /// Real-time transaction list override from the WebSocket, if available.
  final List<Map<String, dynamic>>? realtimeTransactions;

  DashboardData copyWith({
    MerchantMe? merchant,
    AnalyticsSummary? summary,
    AnalyticsTrend? trend,
    SubscriptionMe? subscription,
    List<VerificationSummary>? recent,
    int? unreadCount,
    int? realtimeCredits,
    List<Map<String, dynamic>>? realtimeTransactions,
  }) {
    return DashboardData(
      merchant: merchant ?? this.merchant,
      summary: summary ?? this.summary,
      trend: trend ?? this.trend,
      subscription: subscription ?? this.subscription,
      recent: recent ?? this.recent,
      unreadCount: unreadCount ?? this.unreadCount,
      realtimeCredits: realtimeCredits ?? this.realtimeCredits,
      realtimeTransactions: realtimeTransactions ?? this.realtimeTransactions,
    );
  }

  int get creditsValue =>
      realtimeCredits ?? subscription?.creditsValue ?? merchant.creditsValue;

  bool get unlimited => subscription?.unlimited ?? false;

  bool get lowBalance =>
      subscription?.lowBalance ?? creditsValue <= 5 && !unlimited;

  String get packageCode =>
      subscription?.packageCode ?? merchant.currentPackageCode ?? '';

  /// Merged transaction list: real-time updates from the socket take
  /// precedence, falling back to the REST-fetched recent items.
  List<VerificationSummary> get mergedRecent {
    if (realtimeTransactions != null && realtimeTransactions!.isNotEmpty) {
      return realtimeTransactions!
          .map((json) => VerificationSummary.fromJson(json))
          .toList();
    }
    return recent;
  }
}

class DashboardNotifier extends AsyncNotifier<DashboardData> {
  @override
  Future<DashboardData> build() {
    return _load(ref.watch(dashboardRangeProvider));
  }

  Future<void> refresh() async {
    ref.invalidateSelf();
    await ref.read(dashboardProvider.future);
  }

  Future<DashboardData> _load(DashboardRange range) async {
    final now = DateTime.now();
    final from = range.fromNow(now);

    final merchantResult = await ref.read(merchantsApiProvider).getMe();
    if (merchantResult is! Success<MerchantMe>) {
      throw merchantResult.errorOrNull ??
          const ApiError(message: 'Merchant unavailable');
    }

    final analytics = ref.read(analyticsApiProvider);
    final (summary, trend, subscription, unread, page) = await (
      analytics.summary(from: from, to: now),
      analytics.trend(from: from, to: now),
      ref.read(subscriptionApiProvider).me(),
      ref.read(notificationsApiProvider).unreadCount(),
      ref.read(verificationsApiProvider).list(pageSize: 5),
    ).wait;

    final data = DashboardData(
      merchant: merchantResult.data,
      summary: summary.dataOrNull,
      trend: trend.dataOrNull,
      subscription: subscription.dataOrNull,
      unreadCount: unread.dataOrNull ?? 0,
      recent: page.dataOrNull?.items ?? const [],
    );

    // Listen to real-time socket updates for credits and transactions.
    ref.listen(socketMessagesProvider, (previous, next) {
      if (next.value == null) return;
      final msg = next.value!;
      switch (msg.topic) {
        case SocketTopic.credits:
          final value = msg.data['value'] ?? msg.data['credits'];
          if (value is int || value is num) {
            state = AsyncValue.data(
              data.copyWith(realtimeCredits: value.toInt()),
            );
          }
        case SocketTopic.transactions:
          final items = msg.data['transactions'] ?? msg.data['items'];
          if (items is List) {
            state = AsyncValue.data(
              data.copyWith(
                realtimeTransactions: items.cast<Map<String, dynamic>>(),
              ),
            );
          }
      }
    });

    return data;
  }
}

final dashboardProvider =
    AsyncNotifierProvider<DashboardNotifier, DashboardData>(
        DashboardNotifier.new);

/// Unread notifications, watched by the shell's badge. Separate from
/// [dashboardProvider] so the badge does not flash when a range changes.
final unreadCountProvider = FutureProvider<int>((ref) async {
  final result = await ref.watch(notificationsApiProvider).unreadCount();
  return result.dataOrNull ?? 0;
});
