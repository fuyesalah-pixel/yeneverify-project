// ============================================================
// Yene Verify Mobile — Bulk Verification Controller (13E.4)
//
// State machine:
//   idle → selecting → uploading → submitting → polling → complete
//   any → error (with retry)
// ============================================================

import 'dart:async';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';

import '../../../../core/network/api_result.dart';
import '../../../../core/network/dio_client.dart';
import '../../data/bulk_verifications_api.dart';
import '../../data/models/bulk_progress.dart';
import '../../data/models/bulk_result.dart';
import '../../data/receipts_api.dart';
import '../../data/verify_repository.dart';

/// Selected image file with metadata for bulk upload.
class BulkImageSelection {
  const BulkImageSelection({
    required this.id,
    required this.file,
    required this.fileName,
    required this.sizeBytes,
    required this.mimeType,
  });

  final String id;
  final XFile file;
  final String fileName;
  final int sizeBytes;

  /// `image/jpeg`, `image/png` or `image/webp` — the backend rejects any
  /// other type when the upload is completed.
  final String mimeType;
}

sealed class BulkState {
  const BulkState();
}

/// No bulk job active.
class BulkIdle extends BulkState {
  const BulkIdle();
}

/// User is picking images from gallery (max 1000).
class BulkSelecting extends BulkState {
  const BulkSelecting(this.selections);
  final List<BulkImageSelection> selections;
}

/// Uploading receipt images to storage (presigned → PUT → complete).
class BulkUploading extends BulkState {
  const BulkUploading({
    required this.selections,
    required this.uploadedReceiptIds,
    required this.currentIndex,
    required this.progress, // 0..1
  });
  final List<BulkImageSelection> selections;
  final List<String> uploadedReceiptIds;
  final int currentIndex;
  final double progress;
}

/// Submitting bulk job to backend.
class BulkSubmitting extends BulkState {
  const BulkSubmitting(this.receiptIds);
  final List<String> receiptIds;
}

/// Polling backend for bulk progress %.
class BulkPolling extends BulkState {
  const BulkPolling({
    required this.bulkId,
    required this.progress,
  });
  final String bulkId;
  final BulkProgress progress;
}

/// Bulk complete — results ready.
class BulkComplete extends BulkState {
  const BulkComplete(this.result);
  final BulkResult result;
}

/// Error state.
class BulkError extends BulkState {
  const BulkError({
    required this.code,
    required this.message,
    this.retryable = true,
  });
  final String code;
  final String message;
  final bool retryable;
}

final bulkVerificationControllerProvider =
    AsyncNotifierProvider<BulkVerificationController, BulkState>(
  BulkVerificationController.new,
);

class BulkVerificationController extends AsyncNotifier<BulkState> {
  int _generation = 0;
  Timer? _pollTimer;

  @override
  Future<BulkState> build() async {
    ref.onDispose(_cancelPolling);
    return const BulkIdle();
  }

  BulkVerificationsApi get _api => ref.read(bulkVerificationsApiProvider);
  ReceiptsApi get _receipts => ref.read(receiptsApiProvider);

  BulkState get _current => state.valueOrNull ?? const BulkIdle();

  void _emit(BulkState next) => state = AsyncData(next);

  // ── selection ──────────────────────────────────────────────────────────

  void startSelection(List<BulkImageSelection> selections) {
    if (selections.isEmpty) return;
    if (selections.length > 1000) {
      _emit(const BulkError(
        code: 'TOO_MANY_RECEIPTS',
        message: 'Maximum 1000 receipts per bulk submission.',
        retryable: true,
      ));
      return;
    }
    _emit(BulkSelecting(selections));
  }

  void cancelSelection() {
    _generation++;
    _emit(const BulkIdle());
  }

  // ── upload ─────────────────────────────────────────────────────────────

  Future<void> uploadSelections() async {
    final current = _current;
    if (current case BulkSelecting(:final selections)) {
      final gen = ++_generation;
      final uploadedReceiptIds = <String>[];

      for (int i = 0; i < selections.length; i++) {
        if (gen != _generation) return;

        final selection = selections[i];
        // Show the item being uploaded before the request starts, then move
        // the bar only after the upload + complete actually succeed.
        _emit(BulkUploading(
          selections: selections,
          uploadedReceiptIds: List.from(uploadedReceiptIds),
          currentIndex: i + 1,
          progress: i / selections.length,
        ));

        try {
          final presignResult = await _receipts.presign(
            fileName: selection.fileName,
            mimeType: selection.mimeType,
            sizeBytes: selection.sizeBytes,
            inputMethod: InputMethod.upload,
          );
          if (gen != _generation) return;

          switch (presignResult) {
            case Failure<dynamic>(:final error):
              _emit(BulkError(
                code: error.code ?? 'PRESIGN_FAILED',
                message: error.message ?? 'Failed to reserve upload slot.',
                retryable: true,
              ));
              return;
            case Success<dynamic>(:final data):
              final bytes = await selection.file.readAsBytes();
              final digest = sha256.convert(bytes).toString();
              final uploadResult = await _receipts.upload(
                presign: data,
                bytes: bytes,
                mimeType: selection.mimeType,
              );
              if (gen != _generation) return;

              switch (uploadResult) {
                case Failure<dynamic>(:final error):
                  _emit(BulkError(
                    code: error.code ?? 'UPLOAD_FAILED',
                    message: error.message ?? 'Failed to upload receipt image.',
                    retryable: true,
                  ));
                  return;
                case Success<dynamic>():
                  final completeResult = await _receipts.complete(
                    storageKey: data.storageKey,
                    inputMethod: InputMethod.upload,
                    sha256: digest,
                  );
                  if (gen != _generation) return;

                  switch (completeResult) {
                    case Failure<dynamic>(:final error):
                      _emit(BulkError(
                        code: error.code ?? 'COMPLETE_FAILED',
                        message: error.message ?? 'Failed to register receipt.',
                        retryable: true,
                      ));
                      return;
                    case Success<dynamic>(:final data):
                      uploadedReceiptIds.add(data.receiptId);
                  }
              }
          }
        } catch (e) {
          _emit(BulkError(
            code: 'UPLOAD_ERROR',
            message: e.toString(),
            retryable: true,
          ));
          return;
        }

        if (gen != _generation) return;
        _emit(BulkUploading(
          selections: selections,
          uploadedReceiptIds: List.from(uploadedReceiptIds),
          currentIndex: i + 1,
          progress: (i + 1) / selections.length,
        ));
      }

      if (gen != _generation) return;
      _emit(BulkSubmitting(uploadedReceiptIds));
      await _submitBulkJob(uploadedReceiptIds, gen);
    }
  }

  Future<void> _submitBulkJob(List<String> receiptIds, int gen) async {
    final result = await _api.submitBulk(receiptIds: receiptIds);
    if (gen != _generation) return;

    switch (result) {
      case Failure<dynamic>(:final error):
        _emit(BulkError(
          code: error.code ?? 'BULK_SUBMIT_FAILED',
          message: error.message ?? 'Failed to submit bulk verification.',
          retryable: true,
        ));
      case Success<dynamic>(:final data):
        _startPolling(data.bulkId, gen);
    }
  }

  void _startPolling(String bulkId, int gen) {
    _pollTimer?.cancel();
    // Poll immediately so the first progress frame is not delayed by a full
    // interval, then keep polling until the job completes or fails.
    unawaited(_poll(bulkId, gen));
    _pollTimer = Timer.periodic(const Duration(seconds: 3), (_) {
      unawaited(_poll(bulkId, gen));
    });
  }

  bool _pollInFlight = false;

  Future<void> _poll(String bulkId, int gen) async {
    if (gen != _generation || _pollInFlight) return;
    _pollInFlight = true;

    try {
      final progressResult = await _api.getProgress(bulkId);
      if (gen != _generation) return;

      switch (progressResult) {
        case Failure<BulkProgress>(:final error):
          _emit(BulkError(
            code: error.code ?? 'PROGRESS_FAILED',
            message: error.message ?? 'Failed to get progress.',
            retryable: true,
          ));
          _cancelPolling();
        case Success<BulkProgress>(:final data):
          _emit(BulkPolling(bulkId: bulkId, progress: data));
          if (data.isComplete || data.isFailed) {
            _cancelPolling();
            await _loadResults(bulkId, gen);
          }
      }
    } finally {
      _pollInFlight = false;
    }
  }

  Future<void> _loadResults(String bulkId, int gen) async {
    final result = await _api.getResults(bulkId);
    if (gen != _generation) return;

    switch (result) {
      case Failure<BulkResult>(:final error):
        _emit(BulkError(
          code: error.code ?? 'RESULTS_FAILED',
          message: error.message ?? 'Failed to load results.',
          retryable: true,
        ));
      case Success<BulkResult>(:final data):
        _emit(BulkComplete(data));
    }
  }

  Future<Uint8List?> downloadPdf(String bulkId) async {
    final result = await _api.getPdf(bulkId);
    return switch (result) {
      Success<List<int>>(:final data) => Uint8List.fromList(data),
      Failure<dynamic>() => null,
    };
  }

  /// Downloads the PDF report and writes it to a temporary file.
  ///
  /// Returns the file path, or `null` when the request failed.
  Future<String?> savePdf(String bulkId) async {
    final bytes = await downloadPdf(bulkId);
    if (bytes == null) return null;

    try {
      final dir = await Directory.systemTemp.createTemp('yene_bulk_');
      final file = File('${dir.path}/bulk-report-$bulkId.pdf');
      await file.writeAsBytes(bytes, flush: true);
      return file.path;
    } on FileSystemException {
      return null;
    }
  }

  void _cancelPolling() {
    _pollTimer?.cancel();
    _pollTimer = null;
    _pollInFlight = false;
  }

  void restart() {
    _generation++;
    _cancelPolling();
    _emit(const BulkIdle());
  }
}

/// Provider for the bulk verifications API.
final bulkVerificationsApiProvider = Provider<BulkVerificationsApi>(
  (ref) => BulkVerificationsApi(ref.watch(dioProvider)),
);
