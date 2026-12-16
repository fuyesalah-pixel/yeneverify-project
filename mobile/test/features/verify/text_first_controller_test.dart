// Phase 2 widget tests for the verify controller's on-device-first flow.
//
// The real VerifyController runs against injected API/detector/OCR fakes so
// these tests assert the actual branch taken (text submit vs image upload),
// not just a stubbed notifier.
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yene_verify/core/network/api_result.dart';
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

  int presignCalls = 0;
  int uploadCalls = 0;
  int completeCalls = 0;

  @override
  Future<ApiResult<PresignResponse>> presign({
    required String fileName,
    required String mimeType,
    required int sizeBytes,
    required InputMethod inputMethod,
  }) async {
    presignCalls++;
    return const Success(
      PresignResponse(
        storageKey: 'receipts/k1',
        uploadUrl: 'http://test.local/upload',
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
    uploadCalls++;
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
    completeCalls++;
    return Success(
      ReceiptResponse(
          receiptId: 'receipt-1', storageKey: storageKey, sizeBytes: 4),
    );
  }
}

class _FakeVerificationsApi extends VerificationsApi {
  _FakeVerificationsApi() : super(Dio());

  int submitCalls = 0;
  int verifyTextCalls = 0;
  String? submittedOcrText;
  double? submittedConfidence;
  String? submittedQrContent;
  String? submittedQrType;
  String? submittedSource;

  static const _accepted = VerificationSubmitted(
    verificationId: 'verif-1',
    status: VerificationStatus.pending,
  );

  @override
  Future<ApiResult<VerificationSubmitted>> submit({
    required String receiptId,
    String source = 'TRANSACTION',
    String? qrContent,
    String? qrType,
    String? clientOcrText,
    double? clientOcrConfidence,
  }) async {
    submitCalls++;
    return const Success(_accepted);
  }

  @override
  Future<ApiResult<VerificationSubmitted>> verifyText({
    required String clientOcrText,
    required double clientOcrConfidence,
    String? qrContent,
    String? qrType,
    String source = 'TRANSACTION',
    String? hintBankCode,
    String? hintReference,
  }) async {
    verifyTextCalls++;
    submittedOcrText = clientOcrText;
    submittedConfidence = clientOcrConfidence;
    submittedQrContent = qrContent;
    submittedQrType = qrType;
    submittedSource = source;
    return const Success(_accepted);
  }

  @override
  Future<ApiResult<VerificationResult>> getById(String verificationId) async {
    // Terminal on the first poll so pumpAndSettle has no timers to wait on.
    return Success(
      VerificationResult.fromJson({
        'id': 'verif-1',
        'status': 'VERIFIED',
        'source': 'TRANSACTION',
        'bankCode': 'CBE',
        'bankReference': 'FT26195DBK5W81465291',
      }),
    );
  }
}

class _FakeQrDetector implements QrDetector {
  _FakeQrDetector(this.result);

  final QrScanResult? result;
  int calls = 0;

  @override
  QrScanResult? detect(Uint8List imageBytes) {
    calls++;
    return result;
  }
}

class _FakeOcr implements OnDeviceOcr {
  _FakeOcr(this.result);

  final OnDeviceOcrResult? result;
  int calls = 0;

  @override
  Future<OnDeviceOcrResult?> recognize(Uint8List imageBytes) async {
    calls++;
    return result;
  }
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
      ],
    );
  }
}

Widget _app({
  required _FakeReceiptsApi receipts,
  required _FakeVerificationsApi verifications,
  required QrDetector detector,
  required OnDeviceOcr ocr,
}) {
  return ProviderScope(
    overrides: [
      receiptsApiProvider.overrideWithValue(receipts),
      verificationsApiProvider.overrideWithValue(verifications),
      imagePrepProvider.overrideWithValue(_FakeImagePrep()),
      qrDetectorProvider.overrideWithValue(detector),
      onDeviceOcrProvider.overrideWithValue(ocr),
    ],
    child: const MaterialApp(home: Scaffold(body: _Harness())),
  );
}

Future<void> _run(WidgetTester tester) async {
  await tester.tap(find.text('RUN'));
  await tester.pump();
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('high-confidence OCR calls verify-text and never uploads',
      (tester) async {
    final receipts = _FakeReceiptsApi();
    final api = _FakeVerificationsApi();
    final ocr = _FakeOcr(
      const OnDeviceOcrResult(
          text: 'CBE FT26195DBK5W81465291', confidence: 0.9),
    );

    await tester.pumpWidget(_app(
      receipts: receipts,
      verifications: api,
      detector: _FakeQrDetector(null),
      ocr: ocr,
    ));
    await _run(tester);

    expect(api.verifyTextCalls, 1);
    expect(api.submitCalls, 0);
    expect(receipts.presignCalls, 0);
    expect(receipts.uploadCalls, 0);
    expect(receipts.completeCalls, 0);
    expect(api.submittedOcrText, 'CBE FT26195DBK5W81465291');
    expect(api.submittedConfidence, 0.9);
    expect(api.submittedSource, 'TRANSACTION');
    expect(ocr.calls, 1);
    expect(find.text('STATE:ResultState'), findsOneWidget);
  });

  testWidgets('low-confidence OCR falls back to the image upload path',
      (tester) async {
    final receipts = _FakeReceiptsApi();
    final api = _FakeVerificationsApi();
    final ocr = _FakeOcr(
      const OnDeviceOcrResult(text: 'blurry receipt text', confidence: 0.5),
    );

    await tester.pumpWidget(_app(
      receipts: receipts,
      verifications: api,
      detector: _FakeQrDetector(null),
      ocr: ocr,
    ));
    await _run(tester);

    expect(api.verifyTextCalls, 0);
    expect(api.submitCalls, 1);
    expect(receipts.uploadCalls, 1);
    expect(receipts.completeCalls, 1);
    // Hints are reused: the fallback must not run ML Kit a second time.
    expect(ocr.calls, 1);
    expect(find.text('STATE:ResultState'), findsOneWidget);
  });

  testWidgets('a QR hint takes the text path even when OCR is weak',
      (tester) async {
    final receipts = _FakeReceiptsApi();
    final api = _FakeVerificationsApi();
    const qr = QrScanResult(
      rawValue: 'FT26195DBK5W81465291',
      type: QrContentType.reference,
      reference: 'FT26195DBK5W81465291',
    );

    await tester.pumpWidget(_app(
      receipts: receipts,
      verifications: api,
      detector: _FakeQrDetector(qr),
      ocr: _FakeOcr(null),
    ));
    await _run(tester);

    expect(api.verifyTextCalls, 1);
    expect(api.submitCalls, 0);
    expect(receipts.uploadCalls, 0);
    expect(api.submittedQrContent, 'FT26195DBK5W81465291');
    expect(api.submittedQrType, 'reference');
    expect(find.text('STATE:ResultState'), findsOneWidget);
  });
}
