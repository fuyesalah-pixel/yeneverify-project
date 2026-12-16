// ============================================================
// Yene Verify Mobile — Bulk Verifications API (Step 13E.4)
// ============================================================

import 'package:dio/dio.dart';

import '../../../core/network/api_error.dart';
import '../../../core/network/api_result.dart';
import 'models/bulk_progress.dart';
import 'models/bulk_result.dart';

class BulkVerificationsApi {
  BulkVerificationsApi(this._dio);

  final Dio _dio;

  /// POST /verifications/bulk — submit up to 1000 receipt IDs.
  ///
  /// Returns [BulkSubmitted] with the bulkId and total count.
  Future<ApiResult<BulkSubmitted>> submitBulk({
    required List<String> receiptIds,
    String source = 'TRANSACTION',
    String? billingPackageCode,
    String? billingExpectedAmountMinor,
  }) async {
    final data = <String, dynamic>{
      'receiptIds': receiptIds,
      'source': source,
    };
    if (billingPackageCode != null) {
      data['billingPackageCode'] = billingPackageCode;
    }
    if (billingExpectedAmountMinor != null) {
      data['billingExpectedAmountMinor'] = billingExpectedAmountMinor;
    }

    return _request<BulkSubmitted>(
      '/verifications/bulk',
      method: 'POST',
      data: data,
      fromJson: (json) => BulkSubmitted.fromJson(json),
    );
  }

  /// GET /verifications/bulk/:bulkId/progress — poll progress %.
  Future<ApiResult<BulkProgress>> getProgress(String bulkId) async {
    return _request<BulkProgress>(
      '/verifications/bulk/$bulkId/progress',
      method: 'GET',
      fromJson: (json) => BulkProgress.fromJson(json),
    );
  }

  /// GET /verifications/bulk/:bulkId/results — aggregated breakdown.
  Future<ApiResult<BulkResult>> getResults(String bulkId) async {
    return _request<BulkResult>(
      '/verifications/bulk/$bulkId/results',
      method: 'GET',
      fromJson: (json) => BulkResult.fromJson(json),
    );
  }

  /// GET /verifications/bulk/:bulkId/pdf — download PDF report.
  ///
  /// Returns raw PDF bytes.
  Future<ApiResult<List<int>>> getPdf(String bulkId) async {
    try {
      final res = await _dio.request<List<int>>(
        '/verifications/bulk/$bulkId/pdf',
        options: Options(
          responseType: ResponseType.bytes,
          headers: {'accept': 'application/pdf'},
        ),
      );
      return Success(res.data ?? const <int>[]);
    } on DioException catch (e) {
      return Failure(apiErrorFromDio(e));
    } catch (e) {
      return Failure(ApiError(message: e.toString()));
    }
  }

  Future<ApiResult<T>> _request<T>(
    String path, {
    required String method,
    required T Function(Map<String, dynamic>) fromJson,
    Map<String, dynamic>? data,
  }) async {
    try {
      final res = await _dio.request<Map<String, dynamic>>(
        path,
        data: data,
        options: Options(method: method),
      );
      final body = res.data ?? const <String, dynamic>{};
      final payload = (body['data'] as Map<String, dynamic>?) ?? body;
      return Success(fromJson(payload));
    } on DioException catch (e) {
      return Failure(apiErrorFromDio(e));
    } catch (e) {
      return Failure(ApiError(message: e.toString()));
    }
  }
}

/// POST /verifications/bulk response.
class BulkSubmitted {
  const BulkSubmitted({
    required this.bulkId,
    required this.total,
    required this.status,
    required this.createdAt,
    required this.credits,
  });

  final String bulkId;
  final int total;
  final String status;
  final DateTime createdAt;
  final BulkSubmittedCredits credits;

  factory BulkSubmitted.fromJson(Map<String, dynamic> json) {
    final rawCredits = json['credits'];
    return BulkSubmitted(
      bulkId: json['bulkId'] as String,
      total: (json['total'] as num).toInt(),
      status: json['status'] as String,
      createdAt: DateTime.tryParse(json['createdAt'] as String? ?? '') ??
          DateTime.now(),
      credits: BulkSubmittedCredits.fromJson(
        Map<String, dynamic>.from(rawCredits as Map),
      ),
    );
  }
}

class BulkSubmittedCredits {
  const BulkSubmittedCredits({
    required this.balance,
    required this.unlimited,
    required this.lowBalance,
  });

  final String balance;
  final bool unlimited;
  final bool lowBalance;

  int get balanceValue => int.tryParse(balance) ?? 0;

  factory BulkSubmittedCredits.fromJson(Map<String, dynamic> json) {
    return BulkSubmittedCredits(
      balance: json['balance']?.toString() ?? '0',
      unlimited: json['unlimited'] == true,
      lowBalance: json['lowBalance'] == true,
    );
  }
}
