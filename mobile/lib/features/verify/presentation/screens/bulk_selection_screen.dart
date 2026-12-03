// ============================================================
// Yene Verify Mobile — Bulk Selection Screen (13E.4)
// Select up to 1000 receipt images from gallery.
// ============================================================

import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../core/theme/app_colors_extension.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/layout/app_card.dart';
import '../../../core/widgets/layout/app_empty_state.dart';
import '../../../core/widgets/feedback/app_snackbar.dart';
import '../../data/receipts_api.dart';
import '../providers/bulk_verification_controller.dart';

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
    final size = await File(file.path).length();
    selections.add(BulkImageSelection(
      id: file.name,
      file: file,
      fileName: file.name,
      sizeBytes: size,
    ));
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
          onPressed: () => context.pop(),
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
                    'Max 1000 receipts · processed 10 at a time',
                    style: AppTypography.caption.copyWith(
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
                subtitle: l10n.bulkSelectHint,
                action: FilledButton.icon(
                  onPressed: () async {
                    final selections = await pickImages(max: 1000);
                    if (selections.isEmpty) return;

                    final controller = ref.read(
                      bulkVerificationControllerProvider.notifier,
                    );
                    controller.startSelection(selections);
                    controller.uploadSelections();

                    if (context.mounted) {
                      context.pushNamed('bulk_upload');
                    }
                  },
                  icon: const Icon(Icons.cloud_upload),
                  label: Text(l10n.bulkSelectButton),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
