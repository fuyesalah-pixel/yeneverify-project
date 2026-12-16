// Edit business information — PATCH /merchants/me.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/buttons/app_button.dart';
import '../../../../core/widgets/inputs/app_text_field.dart';
import '../../../../core/widgets/feedback/app_snackbar.dart';
import '../../../../core/network/api_error.dart';
import '../../../../core/network/api_result.dart';
import '../../../dashboard/data/merchants_api.dart';
import '../providers/profile_providers.dart';

class EditBusinessScreen extends ConsumerStatefulWidget {
  const EditBusinessScreen({super.key});

  @override
  ConsumerState<EditBusinessScreen> createState() => _EditBusinessScreenState();
}

class _EditBusinessScreenState extends ConsumerState<EditBusinessScreen> {
  final _formKey = GlobalKey<FormState>();
  final _businessNameController = TextEditingController();
  final _businessTypeController = TextEditingController();
  final _tinController = TextEditingController();
  final _addressController = TextEditingController();
  final _cityController = TextEditingController();
  final _regionController = TextEditingController();
  bool _submitting = false;
  bool _initialized = false;

  @override
  void dispose() {
    _businessNameController.dispose();
    _businessTypeController.dispose();
    _tinController.dispose();
    _addressController.dispose();
    _cityController.dispose();
    _regionController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final l10n = AppLocalizations.of(context);
    if (!_formKey.currentState!.validate()) return;
    setState(() => _submitting = true);
    final result = await ref.read(merchantsApiProvider).updateMe({
      'businessName': _businessNameController.text.trim(),
      if (_businessTypeController.text.trim().isNotEmpty)
        'businessType': _businessTypeController.text.trim(),
      if (_tinController.text.trim().isNotEmpty)
        'tin': _tinController.text.trim(),
      if (_addressController.text.trim().isNotEmpty)
        'address': _addressController.text.trim(),
      if (_cityController.text.trim().isNotEmpty)
        'city': _cityController.text.trim(),
      if (_regionController.text.trim().isNotEmpty)
        'region': _regionController.text.trim(),
    });
    setState(() => _submitting = false);
    if (!mounted) return;
    switch (result) {
      case Success():
        AppSnackbar.show(context, message: l10n.saveLabel);
        context.pop(true);
      case Failure(:final error):
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(error.userFacingMessage(l10n)),
            backgroundColor: Theme.of(context).colorScheme.error,
          ),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final merchant = ref.watch(merchantMeProvider).valueOrNull;

    if (!_initialized && merchant != null) {
      _initialized = true;
      _businessNameController.text = merchant.businessName;
      _businessTypeController.text = merchant.businessType ?? '';
      _tinController.text = merchant.tin ?? '';
      _cityController.text = merchant.city ?? '';
    }

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(title: Text(l10n.editBusinessTitle)),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: AppSpacing.screen,
          children: [
            Text(l10n.editBusinessSubtitle,
                style: AppTypography.bodyMedium.copyWith(
                  color: colors.textSecondary,
                )),
            const SizedBox(height: AppSpacing.xl),
            AppTextField(
              label: l10n.businessName,
              hint: l10n.businessNameHint,
              controller: _businessNameController,
              validator: (v) {
                if (v == null || v.trim().isEmpty) {
                  return l10n.businessNameRequired;
                }
                if (v.trim().length < 2) return l10n.businessNameTooShort;
                if (v.trim().length > 80) return l10n.businessNameTooLong;
                return null;
              },
            ),
            const SizedBox(height: AppSpacing.lg),
            AppTextField(
              label: l10n.businessType,
              controller: _businessTypeController,
            ),
            const SizedBox(height: AppSpacing.lg),
            AppTextField(
              label: l10n.tinLabel,
              controller: _tinController,
            ),
            const SizedBox(height: AppSpacing.lg),
            AppTextField(
              label: l10n.addressLabel,
              controller: _addressController,
            ),
            const SizedBox(height: AppSpacing.lg),
            AppTextField(
              label: l10n.cityLabel,
              controller: _cityController,
            ),
            const SizedBox(height: AppSpacing.lg),
            AppTextField(
              label: l10n.regionLabel,
              controller: _regionController,
            ),
            const SizedBox(height: AppSpacing.xxl),
            AppButton(
              label: l10n.saveLabel,
              onPressed: _submitting ? null : _save,
              isLoading: _submitting,
            ),
          ],
        ),
      ),
    );
  }
}
