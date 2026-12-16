import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_error.dart';
import '../../../core/network/api_result.dart';
import '../../../core/network/dio_client.dart';

/// GET /notifications/unread-count — scoped to the signed-in USER, so it is
/// the one dashboard call a sub-merchant can always make.
class NotificationsApi {
  NotificationsApi(this._dio);

  final Dio _dio;

  Future<ApiResult<int>> unreadCount() async {
    try {
      final res = await _dio.get<Map<String, dynamic>>(
        '/notifications/unread-count',
      );
      final body = res.data ?? const <String, dynamic>{};
      final payload = (body['data'] as Map<String, dynamic>?) ?? body;
      return Success((payload['count'] as num?)?.toInt() ?? 0);
    } on DioException catch (e) {
      return Failure(apiErrorFromDio(e));
    } catch (e) {
      return Failure(ApiError(message: e.toString()));
    }
  }

  /// GET /notifications — list my notifications (newest first, paginated).
  Future<ApiResult<List<Map<String, dynamic>>>> list({
    int page = 1,
    int pageSize = 20,
  }) async {
    try {
      final res = await _dio.get<Map<String, dynamic>>(
        '/notifications',
        queryParameters: {'page': page, 'pageSize': pageSize},
      );
      final body = res.data ?? const <String, dynamic>{};
      // The endpoint returns either the bare paginated payload
      // {data: [...], meta: {...}} or the same shape inside an envelope.
      final first = body['data'];
      final List<dynamic> rows;
      if (first is List) {
        rows = first;
      } else if (first is Map<String, dynamic>) {
        rows = (first['data'] as List?) ?? const [];
      } else {
        rows = const [];
      }
      return Success(rows.whereType<Map<String, dynamic>>().toList());
    } on DioException catch (e) {
      return Failure(apiErrorFromDio(e));
    } catch (e) {
      return Failure(ApiError(message: e.toString()));
    }
  }

  /// POST /notifications/:id/read — mark one notification as read.
  Future<ApiResult<void>> markRead(String id) async {
    try {
      await _dio.post('/notifications/$id/read');
      return const Success(null);
    } on DioException catch (e) {
      return Failure(apiErrorFromDio(e));
    } catch (e) {
      return Failure(ApiError(message: e.toString()));
    }
  }

  /// POST /notifications/read-all — mark all my notifications as read.
  Future<ApiResult<void>> readAll() async {
    try {
      await _dio.post('/notifications/read-all');
      return const Success(null);
    } on DioException catch (e) {
      return Failure(apiErrorFromDio(e));
    } catch (e) {
      return Failure(ApiError(message: e.toString()));
    }
  }
}

final notificationsApiProvider = Provider<NotificationsApi>(
  (ref) => NotificationsApi(ref.watch(dioProvider)),
);
