// ============================================================
// Yene Verify Mobile — Bulk Progress Model (13E.4)
// ============================================================

/// GET /verifications/bulk/:bulkId/progress response.
class BulkProgress {
  const BulkProgress({
    required this.bulkId,
    required this.total,
    required this.completed,
    required this.percentage,
    required this.status,
  });

  final String bulkId;
  final int total;
  final int completed;
  final int percentage;
  final BulkJobStatus status;

  bool get isComplete => status == BulkJobStatus.completed;
  bool get isProcessing => status == BulkJobStatus.processing;
  bool get isFailed => status == BulkJobStatus.failed;

  factory BulkProgress.fromJson(Map<String, dynamic> json) {
    return BulkProgress(
      bulkId: json['bulkId'] as String,
      total: (json['total'] as num).toInt(),
      completed: (json['completed'] as num).toInt(),
      percentage: (json['percentage'] as num).toInt(),
      status: BulkJobStatus.fromWire(json['status'] as String?),
    );
  }
}

enum BulkJobStatus {
  pending,
  processing,
  completed,
  failed;

  static BulkJobStatus fromWire(String? value) {
    switch (value) {
      case 'PENDING':
        return BulkJobStatus.pending;
      case 'PROCESSING':
        return BulkJobStatus.processing;
      case 'COMPLETED':
        return BulkJobStatus.completed;
      case 'FAILED':
        return BulkJobStatus.failed;
      default:
        return BulkJobStatus.pending;
    }
  }

  String get wire => switch (this) {
        BulkJobStatus.pending => 'PENDING',
        BulkJobStatus.processing => 'PROCESSING',
        BulkJobStatus.completed => 'COMPLETED',
        BulkJobStatus.failed => 'FAILED',
      };
}
