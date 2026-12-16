// Merchant creation — the onboarding gate for a MERCHANT with no profile.
//
// Three focused steps: business profile → bank accounts → plan. The merchant
// itself is created on the final step because the backend always provisions a
// FREE merchant first; choosing a paid plan continues straight into the same
// billing checkout used from Settings.
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/network/api_error.dart';
import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_radii.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/buttons/app_button.dart';
import '../../../../core/widgets/feedback/app_snackbar.dart';
import '../../../../core/widgets/inputs/app_text_field.dart';
import '../../../billing/data/models/package.dart';
import '../../../billing/domain/package_display.dart';
import '../../../billing/presentation/providers/billing_provider.dart';
import '../../../billing/presentation/providers/checkout_provider.dart';
import '../../domain/business_types.dart';
import '../providers/merchant_setup_provider.dart';
import '../widgets/business_type_picker.dart';

class MerchantSetupScreen extends ConsumerStatefulWidget {
  const MerchantSetupScreen({super.key});

  @override
  ConsumerState<MerchantSetupScreen> createState() =>
      _MerchantSetupScreenState();
}

class _MerchantSetupScreenState extends ConsumerState<MerchantSetupScreen> {
  bool _startingCheckout = false;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final state = ref.watch(merchantSetupProvider).valueOrNull ??
        const MerchantSetupState();
    final stepLabels = [
      l10n.onboardingStepBusiness,
      l10n.onboardingStepAccounts,
      l10n.onboardingStepPlan,
    ];

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(
        automaticallyImplyLeading: false,
        title: Text(l10n.onboardingWizardTitle),
      ),
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _WizardHeader(
              currentStep: state.step,
              labels: stepLabels,
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.lg,
                  AppSpacing.lg,
                  AppSpacing.lg,
                  AppSpacing.xxl,
                ),
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 220),
                  child: KeyedSubtree(
                    key: ValueKey(state.step),
                    child: switch (state.step) {
                      0 => _BusinessStep(state: state),
                      1 => _AccountsStep(state: state),
                      _ => _PlanStep(
                          state: state,
                          busy: _startingCheckout,
                        ),
                    },
                  ),
                ),
              ),
            ),
            _Footer(
              step: state.step,
              state: state,
              startingCheckout: _startingCheckout,
              onBack: () =>
                  ref.read(merchantSetupProvider.notifier).previousStep(),
              onContinue: _continue,
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _continue() async {
    final l10n = AppLocalizations.of(context);
    final notifier = ref.read(merchantSetupProvider.notifier);
    final current = ref.read(merchantSetupProvider).valueOrNull ??
        const MerchantSetupState();

    if (current.step < 2) {
      notifier.nextStep();
      return;
    }
    if (!current.isBusinessNameValid ||
        !current.areAccountsValid ||
        !current.isPlanValid ||
        current.isSubmitting ||
        _startingCheckout) {
      return;
    }

    // The router can already be redirecting away from /onboarding by the time
    // submit() returns (creating the merchant refreshes onboarding status), so
    // capture everything needed before the await.
    final router = GoRouter.of(context);
    final container = ProviderScope.containerOf(context, listen: false);
    final selectedCode = current.selectedPackageCode;
    final fallbackName = current.businessName.trim();
    final isFree = selectedCode.toUpperCase() == 'FREE';

    final outcome = await notifier.submit();
    if (outcome == MerchantSubmitOutcome.alreadyOnboarded) {
      // The merchant exists on the backend, so there is nothing to celebrate.
      router.go(Routes.dashboard);
      return;
    }
    if (outcome == MerchantSubmitOutcome.failed) {
      if (!mounted) return;
      final latest = ref.read(merchantSetupProvider).valueOrNull;
      final error = latest?.error;
      if (error == null) return; // inline business-name error
      AppSnackbar.show(
        context,
        message: error.isNetwork || error.isTimeout
            ? l10n.networkError
            : _errorMessage(l10n, error),
        variant: AppSnackbarVariant.error,
      );
      return;
    }

    final businessName = container
            .read(merchantSetupProvider)
            .valueOrNull
            ?.merchant
            ?.businessName ??
        fallbackName;

    if (isFree) {
      router.go(Routes.onboardingSuccess, extra: businessName);
      return;
    }

    await _startCheckout(
      container: container,
      router: router,
      packageCode: selectedCode,
      l10n: l10n,
    );
  }

  Future<void> _startCheckout({
    required ProviderContainer container,
    required GoRouter router,
    required String packageCode,
    required AppLocalizations l10n,
  }) async {
    if (mounted) setState(() => _startingCheckout = true);
    try {
      final state = await container.read(checkoutProvider(packageCode).future);
      final session = state.session;
      if (session == null) {
        router.go(Routes.billing);
        return;
      }
      router.go(
        Routes.billingCheckoutFor(session.billingSessionId),
        extra: session,
      );
    } catch (error) {
      if (mounted) {
        AppSnackbar.show(
          context,
          message: error is ApiError
              ? error.userFacingMessage(l10n)
              : l10n.genericError,
          variant: AppSnackbarVariant.error,
        );
      } else {
        // The onboarding redirect already handed the user to the dashboard;
        // the billing catalog is the safest place to retry the upgrade.
        router.go(Routes.billing);
      }
    } finally {
      if (mounted) setState(() => _startingCheckout = false);
    }
  }

  String _errorMessage(AppLocalizations l10n, ApiError error) {
    if (error.code == 'VALIDATION_FAILED' && error.message != null) {
      return error.message!;
    }
    return error.userFacingMessage(l10n);
  }
}

class _WizardHeader extends StatelessWidget {
  const _WizardHeader({
    required this.currentStep,
    required this.labels,
  });

  final int currentStep;
  final List<String> labels;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final total = labels.length;

    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        AppSpacing.md,
        AppSpacing.lg,
        0,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Text(
                l10n.onboardingStepOf(currentStep + 1, total),
                style: AppTypography.labelSmall.copyWith(
                  color: colors.textSecondary,
                ),
              ),
              const Spacer(),
              Text(
                labels[currentStep.clamp(0, total - 1)],
                style: AppTypography.labelSmall.copyWith(
                  color: colors.primaryAction,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          ClipRRect(
            borderRadius: BorderRadius.circular(AppSpacing.xs),
            child: LinearProgressIndicator(
              value: (currentStep + 1) / total,
              minHeight: 6,
              backgroundColor: colors.surfaceAlt,
              color: colors.primaryAction,
            ),
          ),
        ],
      ),
    );
  }
}

class _BusinessStep extends ConsumerWidget {
  const _BusinessStep({required this.state});

  final MerchantSetupState state;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          l10n.onboardingBusinessStepTitle,
          style:
              AppTypography.headingMedium.copyWith(color: colors.textPrimary),
        ),
        const SizedBox(height: AppSpacing.sm),
        Text(
          l10n.onboardingBusinessStepSubtitle,
          style: AppTypography.bodyMedium.copyWith(color: colors.textSecondary),
        ),
        const SizedBox(height: AppSpacing.xxl),
        AppTextField(
          label: l10n.businessName,
          hint: l10n.businessNameHint,
          initialValue: state.businessName,
          textCapitalization: TextCapitalization.words,
          textInputAction: TextInputAction.next,
          errorText: _businessNameError(l10n, state.businessNameError),
          onChanged: ref.read(merchantSetupProvider.notifier).setBusinessName,
        ),
        const SizedBox(height: AppSpacing.md),
        _DetailsExpander(
          label: l10n.addMoreDetails,
          expanded: state.showDetails,
          onToggle: ref.read(merchantSetupProvider.notifier).toggleDetails,
        ),
        if (state.showDetails) ...[
          const SizedBox(height: AppSpacing.xl),
          Text(l10n.businessType, style: AppTypography.labelMedium),
          const SizedBox(height: AppSpacing.sm),
          BusinessTypePicker(
            selected: state.businessType,
            onSelected:
                ref.read(merchantSetupProvider.notifier).setBusinessType,
          ),
          const SizedBox(height: AppSpacing.lg),
          AppTextField(
            label: l10n.tinLabel,
            initialValue: state.tin,
            textCapitalization: TextCapitalization.characters,
            onChanged: ref.read(merchantSetupProvider.notifier).setTin,
          ),
          const SizedBox(height: AppSpacing.lg),
          AppTextField(
            label: l10n.addressLabel,
            initialValue: state.address,
            textCapitalization: TextCapitalization.sentences,
            onChanged: ref.read(merchantSetupProvider.notifier).setAddress,
          ),
          const SizedBox(height: AppSpacing.lg),
          AppTextField(
            label: l10n.cityLabel,
            initialValue: state.city,
            textCapitalization: TextCapitalization.words,
            onChanged: ref.read(merchantSetupProvider.notifier).setCity,
          ),
        ],
      ],
    );
  }

  String? _businessNameError(
    AppLocalizations l10n,
    BusinessNameError? error,
  ) {
    return switch (error) {
      null => null,
      BusinessNameError.required => l10n.businessNameRequired,
      BusinessNameError.tooShort => l10n.businessNameTooShort,
      BusinessNameError.tooLong => l10n.businessNameTooLong,
    };
  }
}

class _AccountsStep extends ConsumerWidget {
  const _AccountsStep({required this.state});

  final MerchantSetupState state;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final notifier = ref.read(merchantSetupProvider.notifier);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          l10n.onboardingAccountsStepTitle,
          style:
              AppTypography.headingMedium.copyWith(color: colors.textPrimary),
        ),
        const SizedBox(height: AppSpacing.sm),
        Text(
          l10n.onboardingAccountsStepSubtitle,
          style: AppTypography.bodyMedium.copyWith(color: colors.textSecondary),
        ),
        const SizedBox(height: AppSpacing.lg),
        Text(
          l10n.onboardingAccountsHint,
          style: AppTypography.bodySmall.copyWith(color: colors.textSecondary),
        ),
        const SizedBox(height: AppSpacing.md),
        _BankAccountField(
          title: l10n.verificationAccountsCbe,
          fieldLabel: l10n.verificationAccountsCbeLabel,
          helper: l10n.verificationAccountsCbeHelper,
          initialValue: state.cbeFull,
          enabled: state.cbeEnabled,
          errorText:
              state.isCbeValid ? null : l10n.verificationAccountsInvalidLength,
          maxLength: 16,
          onEnabled: notifier.setCbeEnabled,
          onChanged: notifier.setCbeFull,
        ),
        const SizedBox(height: AppSpacing.md),
        _BankAccountField(
          title: l10n.verificationAccountsAbyssinia,
          fieldLabel: l10n.verificationAccountsAbyssiniaLabel,
          helper: l10n.verificationAccountsAbyssiniaHelper,
          initialValue: state.abyssiniaFull,
          enabled: state.abyssiniaEnabled,
          errorText: state.isAbyssiniaValid
              ? null
              : l10n.verificationAccountsInvalidLength,
          maxLength: 16,
          onEnabled: notifier.setAbyssiniaEnabled,
          onChanged: notifier.setAbyssiniaFull,
        ),
        const SizedBox(height: AppSpacing.md),
        _BankAccountField(
          title: l10n.verificationAccountsAwash,
          fieldLabel: l10n.verificationAccountsAwashLabel,
          helper: l10n.verificationAccountsAwashHelper,
          initialValue: state.awashFull,
          enabled: state.awashEnabled,
          errorText: state.isAwashValid
              ? null
              : l10n.verificationAccountsInvalidLength,
          maxLength: 16,
          onEnabled: notifier.setAwashEnabled,
          onChanged: notifier.setAwashFull,
        ),
        if (!state.areAccountsValid) ...[
          const SizedBox(height: AppSpacing.sm),
          Text(
            l10n.onboardingAccountsInvalid,
            style: AppTypography.bodySmall.copyWith(color: colors.error),
          ),
        ],
      ],
    );
  }
}

class _PlanStep extends ConsumerWidget {
  const _PlanStep({required this.state, required this.busy});

  final MerchantSetupState state;
  final bool busy;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final packagesAsync = ref.watch(packagesProvider);
    final packages = packagesAsync.valueOrNull ?? const <Package>[];
    final paid = visiblePackages(packages, null);
    final notifier = ref.read(merchantSetupProvider.notifier);
    final selected = state.selectedPackageCode.toUpperCase();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          l10n.onboardingPlanTitle,
          style:
              AppTypography.headingMedium.copyWith(color: colors.textPrimary),
        ),
        const SizedBox(height: AppSpacing.sm),
        Text(
          l10n.onboardingPlanSubtitle,
          style: AppTypography.bodyMedium.copyWith(color: colors.textSecondary),
        ),
        const SizedBox(height: AppSpacing.xl),
        _PlanOption(
          title: l10n.onboardingPlanFreeTitle,
          subtitle: l10n.onboardingPlanFreeBody,
          price: l10n.onboardingPlanFreePrice,
          selected: selected == 'FREE',
          onTap: () => notifier.setSelectedPackageCode('FREE'),
        ),
        if (packagesAsync.isLoading) ...[
          const SizedBox(height: AppSpacing.lg),
          const Center(child: CircularProgressIndicator()),
        ],
        if (packagesAsync.hasError) ...[
          const SizedBox(height: AppSpacing.lg),
          Text(
            l10n.onboardingPlanUnavailable,
            style: AppTypography.bodySmall.copyWith(color: colors.warning),
          ),
        ],
        for (final package in paid) ...[
          const SizedBox(height: AppSpacing.md),
          _PlanOption(
            title: package.name,
            subtitle: package.description ?? l10n.onboardingPlanPaidBody,
            price: formatPackagePrice(package),
            features: packageFeatures(package, l10n),
            selected: selected == package.code.toUpperCase(),
            onTap: () => notifier.setSelectedPackageCode(package.code),
          ),
        ],
        if (selected != 'FREE') ...[
          const SizedBox(height: AppSpacing.lg),
          Container(
            padding: AppSpacing.insetMd,
            decoration: BoxDecoration(
              color: colors.info.withValues(alpha: 0.08),
              borderRadius: AppRadii.radiusMd,
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(Icons.info_outline_rounded, size: 18, color: colors.info),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: Text(
                    l10n.onboardingPlanPaidBody,
                    style: AppTypography.bodySmall.copyWith(
                      color: colors.textSecondary,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
        if (busy) ...[
          const SizedBox(height: AppSpacing.xl),
          Center(
            child: Text(
              l10n.onboardingPreparingPayment,
              style: AppTypography.bodySmall.copyWith(
                color: colors.textSecondary,
              ),
            ),
          ),
        ],
      ],
    );
  }
}

class _PlanOption extends StatelessWidget {
  const _PlanOption({
    required this.title,
    required this.subtitle,
    required this.price,
    required this.selected,
    required this.onTap,
    this.features = const [],
  });

  final String title;
  final String subtitle;
  final String price;
  final bool selected;
  final VoidCallback onTap;
  final List<String> features;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Semantics(
      button: true,
      selected: selected,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: AppRadii.radiusLg,
          child: Ink(
            decoration: BoxDecoration(
              color: selected
                  ? colors.primaryAction.withValues(alpha: 0.07)
                  : colors.surface,
              borderRadius: AppRadii.radiusLg,
              border: Border.all(
                color: selected ? colors.primaryAction : colors.border,
                width: selected ? 1.6 : 1,
              ),
            ),
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(
                      selected
                          ? Icons.check_circle_rounded
                          : Icons.radio_button_unchecked_rounded,
                      size: 22,
                      color:
                          selected ? colors.primaryAction : colors.textDisabled,
                    ),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: Text(
                        title,
                        style: AppTypography.headingSmall.copyWith(
                          color: colors.textPrimary,
                        ),
                      ),
                    ),
                    Text(
                      price,
                      style: AppTypography.bodyMedium.copyWith(
                        color: colors.textPrimary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: AppSpacing.sm),
                Padding(
                  padding: const EdgeInsets.only(left: 34),
                  child: Text(
                    subtitle,
                    style: AppTypography.bodySmall.copyWith(
                      color: colors.textSecondary,
                    ),
                  ),
                ),
                if (features.isNotEmpty) ...[
                  const SizedBox(height: AppSpacing.sm),
                  Padding(
                    padding: const EdgeInsets.only(left: 34),
                    child: Wrap(
                      spacing: AppSpacing.md,
                      runSpacing: AppSpacing.xs,
                      children: [
                        for (final feature in features)
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(Icons.check_rounded,
                                  size: 14, color: colors.success),
                              const SizedBox(width: AppSpacing.micro),
                              Text(
                                feature,
                                style: AppTypography.bodySmall.copyWith(
                                  color: colors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Footer extends StatelessWidget {
  const _Footer({
    required this.step,
    required this.state,
    required this.startingCheckout,
    required this.onBack,
    required this.onContinue,
  });

  final int step;
  final MerchantSetupState state;
  final bool startingCheckout;
  final VoidCallback onBack;
  final VoidCallback onContinue;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final isLast = step >= 2;
    final busy = state.isSubmitting || startingCheckout;

    final canContinue = switch (step) {
          0 => state.isBusinessNameValid,
          1 => state.areAccountsValid,
          _ => state.isBusinessNameValid &&
              state.areAccountsValid &&
              state.isPlanValid,
        } &&
        !busy;

    final label = !isLast
        ? l10n.onboardingContinue
        : state.isFreePlan
            ? l10n.onboardingStartFree
            : l10n.onboardingContinueToPayment;

    return Container(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        AppSpacing.md,
        AppSpacing.lg,
        AppSpacing.lg,
      ),
      decoration: BoxDecoration(
        color: colors.background,
        border: Border(top: BorderSide(color: colors.divider)),
      ),
      child: Row(
        children: [
          if (step > 0) ...[
            Expanded(
              child: AppButton(
                label: l10n.onboardingBack,
                variant: AppButtonVariant.secondary,
                onPressed: busy ? null : onBack,
              ),
            ),
            const SizedBox(width: AppSpacing.md),
          ],
          Expanded(
            flex: step > 0 ? 2 : 1,
            child: AppButton(
              label: label,
              isLoading: busy,
              onPressed: canContinue ? onContinue : null,
            ),
          ),
        ],
      ),
    );
  }
}

class _DetailsExpander extends StatelessWidget {
  const _DetailsExpander({
    required this.label,
    required this.expanded,
    required this.onToggle,
  });

  final String label;
  final bool expanded;
  final VoidCallback onToggle;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Align(
      alignment: Alignment.centerLeft,
      child: TextButton.icon(
        onPressed: onToggle,
        icon: Icon(
          expanded ? Icons.expand_less : Icons.expand_more,
          size: 20,
          color: colors.primaryAction,
        ),
        label: Text(
          label,
          style: AppTypography.labelMedium.copyWith(
            color: colors.primaryAction,
          ),
        ),
      ),
    );
  }
}

class _BankAccountField extends StatelessWidget {
  const _BankAccountField({
    required this.title,
    required this.fieldLabel,
    required this.helper,
    required this.initialValue,
    required this.enabled,
    required this.errorText,
    required this.maxLength,
    required this.onEnabled,
    required this.onChanged,
  });

  final String title;
  final String fieldLabel;
  final String helper;
  final String initialValue;
  final bool enabled;
  final String? errorText;
  final int maxLength;
  final ValueChanged<bool> onEnabled;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        CheckboxListTile(
          value: enabled,
          onChanged: (value) => onEnabled(value ?? false),
          title: Text(
            title,
            style: AppTypography.bodyMedium.copyWith(color: colors.textPrimary),
          ),
          contentPadding: EdgeInsets.zero,
          controlAffinity: ListTileControlAffinity.leading,
        ),
        if (enabled) ...[
          const SizedBox(height: AppSpacing.xs),
          AppTextField(
            label: fieldLabel,
            helper: helper,
            initialValue: initialValue,
            keyboardType: TextInputType.number,
            inputFormatters: [FilteringTextInputFormatter.digitsOnly],
            maxLength: maxLength,
            errorText: errorText,
            onChanged: onChanged,
          ),
        ],
      ],
    );
  }
}
