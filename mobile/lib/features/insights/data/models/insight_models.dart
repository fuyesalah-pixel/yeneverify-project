// ============================================================
// Yene Verify — Insights models
//
// Thin, null-safe views over the /analytics/* list payloads. The
// backend serialises money as bigint strings, so every amount is
// parsed into integer minor units once here instead of in widgets.
// ============================================================

int _asInt(Object? value) {
  if (value is num) return value.toInt();
  return int.tryParse('$value') ?? 0;
}

double _asDouble(Object? value) {
  if (value is num) return value.toDouble();
  return double.tryParse('$value') ?? 0;
}

/// One row of `GET /analytics/best-products`.
class BestProductInsight {
  const BestProductInsight({
    required this.label,
    required this.count,
    required this.amountMinor,
    required this.share,
  });

  final String label;
  final int count;
  final int amountMinor;

  /// Share of the total verified amount in the range, 0..1.
  final double share;

  factory BestProductInsight.fromJson(Map<String, dynamic> json) {
    return BestProductInsight(
      label: (json['label'] as String?)?.trim() ?? '',
      count: _asInt(json['count']),
      amountMinor: _asInt(json['amountMinor']),
      share: _asDouble(json['share']),
    );
  }
}

/// One row of `GET /analytics/peak-hours` (hour in Africa/Addis_Ababa).
class PeakHourInsight {
  const PeakHourInsight({
    required this.hour,
    required this.count,
    required this.amountMinor,
  });

  final int hour;
  final int count;
  final int amountMinor;

  factory PeakHourInsight.fromJson(Map<String, dynamic> json) {
    return PeakHourInsight(
      hour: _asInt(json['hour']),
      count: _asInt(json['count']),
      amountMinor: _asInt(json['amountMinor']),
    );
  }
}

/// One row of `GET /analytics/best-days` (ISO weekday, Mon = 1 .. Sun = 7).
class BestDayInsight {
  const BestDayInsight({
    required this.dayOfWeek,
    required this.count,
    required this.amountMinor,
  });

  final int dayOfWeek;
  final int count;
  final int amountMinor;

  factory BestDayInsight.fromJson(Map<String, dynamic> json) {
    return BestDayInsight(
      dayOfWeek: _asInt(json['dayOfWeek']),
      count: _asInt(json['count']),
      amountMinor: _asInt(json['amountMinor']),
    );
  }
}

/// One row of `GET /analytics/best-months`.
class BestMonthInsight {
  const BestMonthInsight({
    required this.yearMonth,
    required this.count,
    required this.amountMinor,
  });

  /// `YYYY-MM`.
  final String yearMonth;
  final int count;
  final int amountMinor;

  DateTime? get month {
    final parts = yearMonth.split('-');
    if (parts.length != 2) return null;
    final year = int.tryParse(parts[0]);
    final month = int.tryParse(parts[1]);
    if (year == null || month == null) return null;
    return DateTime(year, month);
  }

  factory BestMonthInsight.fromJson(Map<String, dynamic> json) {
    return BestMonthInsight(
      yearMonth: (json['yearMonth'] as String?) ?? '',
      count: _asInt(json['count']),
      amountMinor: _asInt(json['amountMinor']),
    );
  }
}

/// One row of `GET /analytics/recommendations`.
class RecommendationInsight {
  const RecommendationInsight({
    required this.id,
    required this.severity,
    required this.title,
    required this.body,
  });

  final String id;

  /// `info` | `opportunity` | `warning`.
  final String severity;
  final String title;
  final String body;

  factory RecommendationInsight.fromJson(Map<String, dynamic> json) {
    return RecommendationInsight(
      id: (json['id'] as String?) ?? '',
      severity: (json['severity'] as String?) ?? 'info',
      title: (json['title'] as String?) ?? '',
      body: (json['body'] as String?) ?? '',
    );
  }
}

/// One row of `GET /analytics/anomalies`.
class AnomalyInsight {
  const AnomalyInsight({
    required this.date,
    required this.count,
    required this.amountMinor,
    required this.zScore,
    required this.direction,
  });

  /// `YYYY-MM-DD` in Africa/Addis_Ababa.
  final String date;
  final int count;
  final int amountMinor;
  final double zScore;

  /// `spike` | `drop`.
  final String direction;

  bool get isSpike => direction == 'spike';

  factory AnomalyInsight.fromJson(Map<String, dynamic> json) {
    return AnomalyInsight(
      date: (json['date'] as String?) ?? '',
      count: _asInt(json['count']),
      amountMinor: _asInt(json['amountMinor']),
      zScore: _asDouble(json['zScore']),
      direction: (json['direction'] as String?) ?? 'spike',
    );
  }
}
