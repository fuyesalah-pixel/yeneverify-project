// ============================================================
// Yene Verify Mobile — Bulk Result Model (13E.4)
// ============================================================

import 'verification_result.dart';
import 'bulk_progress.dart';

/// One verification result inside a bulk job.
class BulkResultItem {
  const BulkResultItem({
    required this.verificationId,
    required this.status,
    this.bankCode,
    this.bankReference,
    this.amountMinor,
    this.senderName,
    this.receiverName,
    this.paidAt,
    this.errorCode,
    this.receiptId,
  });

  final String verificationId;
  final VerificationStatus status;
  final String? bankCode;
  final String? bankReference;
  final String? amountMinor;
  final String? senderName;
  final String? receiverName;
  final String? paidAt;
  final String? errorCode;
  final String? receiptId;

  int? get amountMinorValue => int.tryParse(amountMinor ?? '');

  factory BulkResultItem.fromJson(Map<String, dynamic> json) {
    return BulkResultItem(
      verificationId: json['verificationId'] as String,
      status: VerificationStatus.fromWire(json['status'] as String?),
      bankCode: json['bankCode'] as String?,
      bankReference: json['bankReference'] as String?,
      amountMinor: json['amountMinor']?.toString(),
      senderName: json['senderName'] as String?,
      receiverName: json['receiverName'] as String?,
      paidAt: json['paidAt'] as String?,
      errorCode: json['errorCode'] as String?,
      receiptId: json['receiptId'] as String?,
    );
  }
}

/// GET /verifications/bulk/:bulkId/results response.
class BulkResult {
  const BulkResult({
    required this.bulkId,
    required this.total,
    required this.completed,
    required this.percentage,
    required this.status,
    required this.breakdown,
    required this.percentages,
    required this.results,
  });

  final String bulkId;
  final int total;
  final int completed;
  final int percentage;
  final BulkJobStatus status;
  final BulkBreakdown breakdown;
  final BulkPercentages percentages;
  final List<BulkResultItem> results;

  bool get isComplete => status == BulkJobStatus.completed;

  factory BulkResult.fromJson(Map<String, dynamic> json) {
    final rawResults = json['results'] as List? ?? const [];
    return BulkResult(
      bulkId: json['bulkId'] as String,
      total: (json['total'] as num).toInt(),
      completed: (json['completed'] as num).toInt(),
      percentage: (json['percentage'] as num).toInt(),
      status: BulkJobStatus.fromWire(json['status'] as String?),
      breakdown: BulkBreakdown.fromJson(
        Map<String, dynamic>.from(json['breakdown'] as Map),
      ),
      percentages: BulkPercentages.fromJson(
        Map<String, dynamic>.from(json['percentages'] as Map),
      ),
      results: rawResults
          .whereType<Map>()
          .map((e) => BulkResultItem.fromJson(Map<String, dynamic>.from(e)))
          .toList(growable: false),
    );
  }
}

/// Aggregated counts per status.
class BulkBreakdown {
  const BulkBreakdown({
    required this.verified,
    required this.fake,
    required this.duplicate,
    required this.error,
    required this.needsReview,
    required this.pending,
  });

  final int verified;
  final int fake;
  final int duplicate;
  final int error;
  final int needsReview;
  final int pending;

  int get total => verified + fake + duplicate + error + needsReview + pending;

  factory BulkBreakdown.fromJson(Map<String, dynamic> json) {
    return BulkBreakdown(
      verified: (json['verified'] as num).toInt(),
      fake: (json['fake'] as num).toInt(),
      duplicate: (json['duplicate'] as num).toInt(),
      error: (json['error'] as num).toInt(),
      needsReview: (json['needsReview'] as num).toInt(),
      pending: (json['pending'] as num).toInt(),
    );
  }
}

/// Percentages per status (0-100).
class BulkPercentages {
  const BulkPercentages({
    required this.verified,
    required this.fake,
    required this.duplicate,
    required this.error,
    required this.needsReview,
    required this.pending,
  });

  final int verified;
  final int fake;
  final int duplicate;
  final int error;
  final int needsReview;
  final int pending;

  factory BulkPercentages.fromJson(Map<String, dynamic> json) {
    return BulkPercentages(
      verified: (json['verified'] as num).toInt(),
      fake: (json['fake'] as num).toInt(),
      duplicate: (json['duplicate'] as num).toInt(),
      error: (json['error'] as num).toInt(),
      needsReview: (json['needsReview'] as num).toInt(),
      pending: (json['pending'] as num).toInt(),
    );
  }
}
