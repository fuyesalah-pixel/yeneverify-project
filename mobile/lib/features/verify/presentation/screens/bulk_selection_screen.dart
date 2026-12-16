// ============================================================
// Yene Verify Mobile — Bulk Selection Screen (13E.4)
// Select up to 1000 receipt images from gallery.
// ============================================================

import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/layout/app_empty_state.dart';
import '../providers/bulk_verification_controller.dart';

const int _bulkMaxReceipts = 1000;
const int _bulkBatchSize = 10;

String _mimeTypeFor(XFile file) {
  final reported = file.mimeType;
  if (reported != null && reported.startsWith('image/')) return reported;

  final name = file.name.toLowerCase();
  if (name.endsWith('.png')) return 'image/png';
  if (name.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

/// Launches the system gallery picker and returns up to [max] images.
Future<List<BulkImageSelection>> pickImages({required int max}) async {
  final picker = ImagePicker();
  final files = await picker.pickMultiImage(
    maxWidth: 1600,
    maxHeight: 1600,
    imageQuality: 85,
  );
  if (files.isEmpty) return const [];

  final selections = <BulkImageSelection>[];
  for (final file in files.take(max)) {
    try {
      final size = await File(file.path).length();
      if (size <= 0) continue;
      selections.add(
        BulkImageSelection(
          id: file.name,
          file: file,
          fileName: file.name,
          sizeBytes: size,
          mimeType: _mimeTypeFor(file),
        ),
      );
    } on FileSystemException {
      // Skip files that disappeared or cannot be read; the rest of the batch
      // can still be verified.
      continue;
    }
  }
  return selections;
}

class BulkSelectionScreen extends ConsumerWidget {
  const BulkSelectionScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(
        title: Text(l10n.bulkSelectTitle),
        leading: IconButton(
          icon: const Icon(Icons.close),
          tooltip: MaterialLocalizations.of(context).closeButtonTooltip,
          onPressed: () => _close(context),
        ),
      ),
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    l10n.bulkSelectSubtitle,
                    style: AppTypography.bodyMedium.copyWith(
                      color: colors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    l10n.bulkSelectLimitHint(_bulkMaxReceipts, _bulkBatchSize),
                    style: AppTypography.bodySmall.copyWith(
                      color: colors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            const Divider(height: 1),
            Expanded(
              child: AppEmptyState(
                icon: Icons.photo_library_outlined,
                title: l10n.bulkSelectPrompt,
                body: l10n.bulkSelectHint,
                actionLabel: l10n.bulkSelectButton,
                onAction: () async {
                  final selections = await pickImages(max: _bulkMaxReceipts);
                  if (selections.isEmpty || !context.mounted) return;

                  final controller = ref.read(
                    bulkVerificationControllerProvider.notifier,
                  );
                  controller.startSelection(selections);
                  controller.uploadSelections();
                  context.push(Routes.bulkUpload);
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// `pop` when this screen was pushed on top of another page, otherwise fall
/// back to the dashboard (the dashboard opens bulk with `context.go`, which
/// leaves no page to pop).
void _close(BuildContext context) {
  if (context.canPop()) {
    context.pop();
  } else {
    context.go(Routes.dashboard);
  }
}
