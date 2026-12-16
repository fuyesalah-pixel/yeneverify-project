import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:image_picker/image_picker.dart';
import 'package:yene_verify/core/network/api_error.dart';
import 'package:yene_verify/core/network/api_result.dart';
import 'package:yene_verify/features/verify/data/bulk_verifications_api.dart';
import 'package:yene_verify/features/verify/data/models/bulk_progress.dart';
import 'package:yene_verify/features/verify/data/models/bulk_result.dart';
import 'package:yene_verify/features/verify/data/models/presign_response.dart';
import 'package:yene_verify/features/verify/data/models/receipt_response.dart';
import 'package:yene_verify/features/verify/data/receipts_api.dart';
import 'package:yene_verify/features/verify/data/verify_repository.dart';
import 'package:yene_verify/features/verify/presentation/providers/bulk_verification_controller.dart';

void main() {
  group('BulkVerificationController', () {
    late _FakeReceiptsApi receipts;
    late _FakeBulkApi bulk;
    late ProviderContainer container;

    setUp(() {
      receipts = _FakeReceiptsApi();
      bulk = _FakeBulkApi();
      container = ProviderContainer(
        overrides: [
          bulkVerificationsApiProvider.overrideWithValue(bulk),
          receiptsApiProvider.overrideWithValue(receipts),
        ],
      );
      addTearDown(container.dispose);
    });

    Future<BulkVerificationController> controller() async {
      final notifier = container.read(
        bulkVerificationControllerProvider.notifier,
      );
      await container.read(bulkVerificationControllerProvider.future);
      return notifier;
    }

    test('rejects more than 1000 selections', () async {
      final c = await controller();
      c.startSelection(List.filled(1001, _selection(_bytes())));

      final state = container.read(bulkVerificationControllerProvider).value;
      expect(state, isA<BulkError>());
      expect((state! as BulkError).code, 'TOO_MANY_RECEIPTS');
    });

    test('ignores an empty selection', () async {
      final c = await controller();
      c.startSelection(const []);

      final state = container.read(bulkVerificationControllerProvider).value;
      expect(state, isA<BulkIdle>());
    });

    test('uploads, hashes, completes and submits receipt ids', () async {
      final bytes = _bytes();
      final c = await controller();
      c.startSelection([_selection(bytes)]);

      await c.uploadSelections();
      await pumpEventQueue();

      expect(receipts.presignMime, 'image/jpeg');
      expect(receipts.uploadMime, 'image/jpeg');
      expect(receipts.completedSha256, sha256.convert(bytes).toString());
      expect(receipts.completedKey, 'stored/key.jpg');
      expect(bulk.submittedReceiptIds, ['receipt-1']);

      final state = container.read(bulkVerificationControllerProvider).value;
      expect(state, isA<BulkComplete>());
      expect((state! as BulkComplete).result.total, 1);
    });

    test('stops with an error when presign fails', () async {
      receipts.presignFailure = const ApiError(code: 'NETWORK_ERROR');
      final c = await controller();
      c.startSelection([_selection(_bytes())]);

      await c.uploadSelections();

      final state = container.read(bulkVerificationControllerProvider).value;
      expect(state, isA<BulkError>());
      expect((state! as BulkError).code, 'NETWORK_ERROR');
      expect(bulk.submittedReceiptIds, isNull);
    });

    test('stops with an error when bulk submit fails', () async {
      bulk.submitFailure = const ApiError(code: 'BULK_SUBMIT_FAILED');
      final c = await controller();
      c.startSelection([_selection(_bytes())]);

      await c.uploadSelections();

      final state = container.read(bulkVerificationControllerProvider).value;
      expect(state, isA<BulkError>());
      expect((state! as BulkError).code, 'BULK_SUBMIT_FAILED');
    });

    test('restart clears the error and polling state', () async {
      receipts.presignFailure = const ApiError(code: 'NETWORK_ERROR');
      final c = await controller();
      c.startSelection([_selection(_bytes())]);
      await c.uploadSelections();

      c.restart();

      final state = container.read(bulkVerificationControllerProvider).value;
      expect(state, isA<BulkIdle>());
    });

    test('savePdf writes the downloaded bytes to a temp file', () async {
      bulk.pdfBytes = const [9, 8, 7, 6];
      final c = await controller();

      final path = await c.savePdf('bulk-1');

      expect(path, isNotNull);
      final file = File(path!);
      addTearDown(() async {
        if (await file.parent.exists()) {
          await file.parent.delete(recursive: true);
        }
      });
      expect(await file.readAsBytes(), bulk.pdfBytes);
    });
  });
}

Uint8List _bytes() => Uint8List.fromList(const [1, 2, 3, 4]);

BulkImageSelection _selection(Uint8List bytes) {
  return BulkImageSelection(
    id: 'receipt.jpg',
    file: XFile.fromData(
      bytes,
      name: 'receipt.jpg',
      mimeType: 'image/jpeg',
    ),
    fileName: 'receipt.jpg',
    sizeBytes: bytes.length,
    mimeType: 'image/jpeg',
  );
}

class _FakeReceiptsApi extends ReceiptsApi {
  _FakeReceiptsApi() : super(Dio());

  ApiError? presignFailure;
  String? presignMime;
  String? uploadMime;
  String? completedSha256;
  String? completedKey;

  @override
  Future<ApiResult<PresignResponse>> presign({
    required String fileName,
    required String mimeType,
    required int sizeBytes,
    required InputMethod inputMethod,
  }) async {
    presignMime = mimeType;
    if (presignFailure != null) return Failure(presignFailure!);
    return const Success(
      PresignResponse(
        storageKey: 'stored/key.jpg',
        uploadUrl: 'https://example.test/upload',
        method: 'PUT',
        headers: {},
      ),
    );
  }

  @override
  Future<ApiResult<void>> upload({
    required PresignResponse presign,
    required List<int> bytes,
    required String mimeType,
    void Function(double progress)? onProgress,
  }) async {
    uploadMime = mimeType;
    return const Success(null);
  }

  @override
  Future<ApiResult<ReceiptResponse>> complete({
    required String storageKey,
    required InputMethod inputMethod,
    required String sha256,
    int? width,
    int? height,
  }) async {
    completedKey = storageKey;
    completedSha256 = sha256;
    return const Success(
      ReceiptResponse(
        receiptId: 'receipt-1',
        storageKey: 'stored/key.jpg',
        sizeBytes: 4,
      ),
    );
  }
}

class _FakeBulkApi extends BulkVerificationsApi {
  _FakeBulkApi() : super(Dio());

  ApiError? submitFailure;
  List<String>? submittedReceiptIds;
  List<int> pdfBytes = const [1, 2, 3];

  @override
  Future<ApiResult<BulkSubmitted>> submitBulk({
    required List<String> receiptIds,
    String source = 'TRANSACTION',
    String? billingPackageCode,
    String? billingExpectedAmountMinor,
  }) async {
    if (submitFailure != null) return Failure(submitFailure!);
    submittedReceiptIds = receiptIds;
    return Success(
      BulkSubmitted(
        bulkId: 'bulk-1',
        total: receiptIds.length,
        status: 'PENDING',
        createdAt: DateTime.utc(2026),
        credits: const BulkSubmittedCredits(
          balance: '100',
          unlimited: false,
          lowBalance: false,
        ),
      ),
    );
  }

  @override
  Future<ApiResult<BulkProgress>> getProgress(String bulkId) async {
    return const Success(
      BulkProgress(
        bulkId: 'bulk-1',
        total: 1,
        completed: 1,
        percentage: 100,
        status: BulkJobStatus.completed,
      ),
    );
  }

  @override
  Future<ApiResult<BulkResult>> getResults(String bulkId) async {
    return const Success(
      BulkResult(
        bulkId: 'bulk-1',
        total: 1,
        completed: 1,
        percentage: 100,
        status: BulkJobStatus.completed,
        breakdown: BulkBreakdown(
          verified: 1,
          fake: 0,
          duplicate: 0,
          error: 0,
          needsReview: 0,
          pending: 0,
        ),
        percentages: BulkPercentages(
          verified: 100,
          fake: 0,
          duplicate: 0,
          error: 0,
          needsReview: 0,
          pending: 0,
        ),
        results: [],
      ),
    );
  }

  @override
  Future<ApiResult<List<int>>> getPdf(String bulkId) async {
    return Success(pdfBytes);
  }
}
