// Mobile-only. Wraps the verification lifecycle used by the verify screen:
//
//   POST /verifications                  → enqueue (202) + credit snapshot
//   POST /verifications/verify-text      → enqueue text-only (202)
//   GET  /verifications/:id              → poll status/result
//   POST /verifications/:id/request-review → escalate a disputed verdict
//   POST /verifications/:id/retry          → re-run the same receipt (202)
//
// A retryable ERROR must not send the merchant back through the camera: the
// stored receipt is still valid, only the bank check was inconclusive.
import 'package:dio/dio.dart';

import '../../../core/network/api_error.dart';
import '../../../core/network/api_result.dart';
import 'models/verification_result.dart';
import 'models/verification_summary.dart';

class VerificationsApi {
  VerificationsApi(this._dio);

  final Dio _dio;

  /// Enqueues a TRANSACTION verification for a completed receipt upload.
  ///
  /// [qrContent]/[qrType] carry the scanned QR payload as a hint; the
  /// backend may use it to skip OCR, but the verdict still comes from
  /// the bank adapter. [clientOcrText]/[clientOcrConfidence] carry the
  /// on-device ML Kit result; the backend prefers it only above its
  /// confidence floor.
  Future<ApiResult<VerificationSubmitted>> submit({
    required String receiptId,
    String source = 'TRANSACTION',
    String? qrContent,
    String? qrType,
    String? clientOcrText,
    double? clientOcrConfidence,
  }) async {
    final hasQr = qrContent != null && qrType != null;
    final hasClientOcr = clientOcrText != null && clientOcrConfidence != null;
    return _request<VerificationSubmitted>(
      '/verifications',
      method: 'POST',
      data: {
        'receiptId': receiptId,
        'source': source,
        if (hasQr) 'qrContent': qrContent,
        if (hasQr) 'qrType': qrType,
        // Backend DTO caps this at 20000 characters.
        if (hasClientOcr)
          'clientOcrText': clientOcrText.length > 20000
              ? clientOcrText.substring(0, 20000)
              : clientOcrText,
        if (hasClientOcr) 'clientOcrConfidence': clientOcrConfidence,
      },
      fromJson: VerificationSubmitted.fromJson,
    );
  }

  /// Enqueues a text-first verification. No receipt is uploaded: the
  /// on-device OCR text and/or QR payload are hints only, the backend still
  /// runs bank detection and the adapter verdict.
  ///
  /// Field names deliberately match the backend `VerifyTextDto` (camelCase).
  Future<ApiResult<VerificationSubmitted>> verifyText({
    required String clientOcrText,
    required double clientOcrConfidence,
    String? qrContent,
    String? qrType,
    String source = 'TRANSACTION',
    String? hintBankCode,
    String? hintReference,
  }) async {
    final hasQr = qrContent != null && qrContent.trim().isNotEmpty;
    return _request<VerificationSubmitted>(
      '/verifications/verify-text',
      method: 'POST',
      data: {
        // Backend DTO caps this at 20000 characters.
        'clientOcrText': clientOcrText.length > 20000
            ? clientOcrText.substring(0, 20000)
            : clientOcrText,
        'clientOcrConfidence': clientOcrConfidence.clamp(0.0, 1.0),
        'source': source,
        // Backend requires qrContent and qrType together. A caller that
        // only has a payload still sends a valid (unknown) classification.
        if (hasQr) 'qrContent': qrContent,
        if (hasQr) 'qrType': qrType ?? 'unknown',
        if (hintBankCode != null) 'hintBankCode': hintBankCode,
        if (hintReference != null) 'hintReference': hintReference,
      },
      fromJson: VerificationSubmitted.fromJson,
    );
  }

  /// Lists the tenant's verifications, newest first by default.
  ///
  /// The page envelope nests once deeper than the other endpoints
  /// (`data.data`), so the payload is unwrapped here rather than in the
  /// model.
  Future<ApiResult<VerificationPage>> list({
    int page = 1,
    int pageSize = 20,
    String? status,
    String? bankCode,
    DateTime? from,
    DateTime? to,
    String? search,
    String sortBy = 'createdAt',
    String sortOrder = 'desc',
  }) async {
    try {
      final res = await _dio.get<Map<String, dynamic>>(
        '/verifications',
        queryParameters: {
          'page': page,
          'pageSize': pageSize,
          'sortBy': sortBy,
          'sortOrder': sortOrder,
          if (status != null && status.isNotEmpty) 'status': status,
          if (bankCode != null && bankCode.isNotEmpty) 'bankCode': bankCode,
          if (from != null) 'from': from.toUtc().toIso8601String(),
          if (to != null) 'to': to.toUtc().toIso8601String(),
          if (search != null && search.trim().isNotEmpty)
            'search': search.trim(),
        },
      );
      final body = res.data ?? const <String, dynamic>{};
      final inner = body['data'];
      final payload = inner is Map<String, dynamic> ? inner : body;
      return Success(VerificationPage.fromJson(payload));
    } on DioException catch (e) {
      return Failure(apiErrorFromDio(e));
    } catch (e) {
      return Failure(ApiError(message: e.toString()));
    }
  }

  Future<ApiResult<VerificationResult>> getById(String verificationId) async {
    return _request<VerificationResult>(
      '/verifications/$verificationId',
      method: 'GET',
      fromJson: VerificationResult.fromJson,
    );
  }

  /// Re-runs the bank check for a retryable ERROR on the same receipt.
  ///
  /// Backend returns 202 with `{ verificationId, status: 'PENDING' }`; the
  /// verdict screen then refetches that id instead of asking for a new photo.
  Future<ApiResult<RetryRequested>> retry(String verificationId) async {
    return _request<RetryRequested>(
      '/verifications/$verificationId/retry',
      method: 'POST',
      fromJson: RetryRequested.fromJson,
    );
  }

  /// Escalates a verdict to a human reviewer ("Report a problem").
  ///
  /// MERCHANT only — a sub-merchant token gets AUTH_FORBIDDEN, which the
  /// report sheet surfaces through [ApiErrorX.userFacingMessage].
  Future<ApiResult<ReviewRequested>> requestReview(
    String verificationId, {
    required String reason,
  }) async {
    return _request<ReviewRequested>(
      '/verifications/$verificationId/request-review',
      method: 'POST',
      data: {'reason': reason},
      fromJson: ReviewRequested.fromJson,
    );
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
