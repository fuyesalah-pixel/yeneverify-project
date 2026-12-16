import 'dart:async';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yene_verify/core/network/api_result.dart';
import 'package:yene_verify/core/network/socket_service.dart';
import 'package:yene_verify/features/verify/data/models/presign_response.dart';
import 'package:yene_verify/features/verify/data/models/receipt_response.dart';
import 'package:yene_verify/features/verify/data/models/verification_result.dart';
import 'package:yene_verify/features/verify/data/receipts_api.dart';
import 'package:yene_verify/features/verify/data/verifications_api.dart';
import 'package:yene_verify/features/verify/data/verify_repository.dart';
import 'package:yene_verify/features/verify/domain/image_prep.dart';
import 'package:yene_verify/features/verify/domain/on_device_ocr.dart';
import 'package:yene_verify/features/verify/domain/qr_detector.dart';
import 'package:yene_verify/features/verify/presentation/providers/verify_controller.dart';

final _prepared = PreparedImage(
  bytes: Uint8List.fromList([1, 2, 3, 4]),
  size: 4,
  sha256: 'abc',
  mimeType: 'image/jpeg',
  width: 10,
  height: 10,
);

class _FakeImagePrep extends ImagePrep {
  @override
  Future<PreparedImage> prepareBytes(Uint8List original) async => _prepared;
}

class _FakeReceiptsApi extends ReceiptsApi {
  _FakeReceiptsApi() : super(Dio());
  @override
  Future<ApiResult<PresignResponse>> presign({
    required String fileName,
    required String mimeType,
    required int sizeBytes,
    required InputMethod inputMethod,
  }) async =>
      const Success(PresignResponse(
        storageKey: 'receipts/k1',
        uploadUrl: 'http://test.local/upload',
        method: 'PUT',
        headers: {},
      ));
  @override
  Future<ApiResult<void>> upload({
    required PresignResponse presign,
    required List<int> bytes,
    required String mimeType,
    void Function(double progress)? onProgress,
  }) async =>
      const Success(null);
  @override
  Future<ApiResult<ReceiptResponse>> complete({
    required String storageKey,
    required InputMethod inputMethod,
    required String sha256,
    int? width,
    int? height,
  }) async =>
      Success(ReceiptResponse(
          receiptId: 'receipt-1', storageKey: storageKey, sizeBytes: 4));
}

class _FakeVerificationsApi extends VerificationsApi {
  _FakeVerificationsApi() : super(Dio());

  int getByIdCalls = 0;
  Completer<ApiResult<VerificationResult>>? pendingPoll;

  @override
  Future<ApiResult<VerificationSubmitted>> verifyText({
    required String clientOcrText,
    required double clientOcrConfidence,
    String? qrContent,
    String? qrType,
    String source = 'TRANSACTION',
    String? hintBankCode,
    String? hintReference,
  }) async =>
      const Success(VerificationSubmitted(
        verificationId: 'verif-ws-1',
        status: VerificationStatus.pending,
      ));

  @override
  Future<ApiResult<VerificationResult>> getById(String verificationId) async {
    getByIdCalls++;
    if (pendingPoll != null) return pendingPoll!.future;
    return Success(VerificationResult.fromJson({
      'id': verificationId,
      'status': 'PENDING',
      'source': 'TRANSACTION',
    }));
  }
}

class _FakeQrDetector implements QrDetector {
  @override
  QrScanResult? detect(Uint8List imageBytes) => const QrScanResult(
        rawValue: 'FT26195DBK5W81465291',
        type: QrContentType.reference,
        reference: 'FT26195DBK5W81465291',
      );
}

class _FakeOcr implements OnDeviceOcr {
  @override
  Future<OnDeviceOcrResult?> recognize(Uint8List imageBytes) async => null;
}

class FakeSocketService extends SocketService {
  FakeSocketService(super.ref);

  final StreamController<Map<String, dynamic>> _verificationCtrl =
      StreamController<Map<String, dynamic>>.broadcast();
  int connectCalls = 0;

  @override
  Future<void> connect() async {
    connectCalls++;
  }

  @override
  Stream<Map<String, dynamic>> get verificationResults =>
      _verificationCtrl.stream;

  @override
  Stream<Map<String, dynamic>> verificationResult(String verificationId) {
    return verificationResults.where(
      (data) => data['verificationId']?.toString() == verificationId,
    );
  }

  void emitVerification(Map<String, dynamic> payload) {
    _verificationCtrl.add(payload);
  }

  @override
  Future<void> disconnect() async {}
}

class _Harness extends ConsumerWidget {
  const _Harness();
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(verifyControllerProvider).valueOrNull;
    return Column(
      children: [
        TextButton(
          onPressed: () => ref
              .read(verifyControllerProvider.notifier)
              .submitCaptured(Uint8List.fromList([9, 9, 9])),
          child: const Text('RUN'),
        ),
        Text('STATE:${state.runtimeType}'),
        if (state is ResultState) Text('STATUS:${state.result.status.wire}'),
      ],
    );
  }
}

void main() {
  testWidgets('WS verification:result wins over polling', (tester) async {
    final receipts = _FakeReceiptsApi();
    final api = _FakeVerificationsApi();
    // Keep poll pending so WS can win.
    api.pendingPoll = Completer<ApiResult<VerificationResult>>();
    late FakeSocketService fakeSocket;

    await tester.pumpWidget(ProviderScope(
      overrides: [
        receiptsApiProvider.overrideWithValue(receipts),
        verificationsApiProvider.overrideWithValue(api),
        imagePrepProvider.overrideWithValue(_FakeImagePrep()),
        qrDetectorProvider.overrideWithValue(_FakeQrDetector()),
        onDeviceOcrProvider.overrideWithValue(_FakeOcr()),
        socketServiceProvider.overrideWith((ref) {
          fakeSocket = FakeSocketService(ref);
          return fakeSocket;
        }),
      ],
      child: const MaterialApp(home: Scaffold(body: _Harness())),
    ));

    await tester.tap(find.text('RUN'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));

    // Should be polling while waiting.
    expect(find.textContaining('STATE:'), findsOneWidget);

    fakeSocket.emitVerification({
      'verificationId': 'verif-ws-1',
      'status': 'VERIFIED',
      'errorCode': null,
      'retryable': false,
      'bankCode': 'CBE',
      'bankReference': 'FT26195DBK5W81465291',
      'amountMinor': '10000',
      'senderName': 'A',
      'receiverName': 'B',
      'paidAt': '2026-01-01T00:00:00.000Z',
    });
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));

    expect(find.text('STATE:ResultState'), findsOneWidget);
    expect(find.text('STATUS:VERIFIED'), findsOneWidget);

    // Complete poll later; should not overwrite WS result.
    api.pendingPoll!.complete(Success(VerificationResult.fromJson({
      'id': 'verif-ws-1',
      'status': 'FAKE',
      'source': 'TRANSACTION',
    })));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));

    expect(find.text('STATE:ResultState'), findsOneWidget);
    expect(find.text('STATUS:VERIFIED'), findsOneWidget);
  });
}
