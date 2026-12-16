// Step 24 �?" the Profile tab: identity, team, plan, preferences, sign out.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/localization/locale_provider.dart';
import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_radii.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/theme/theme_mode_provider.dart';
import '../../../../core/widgets/feedback/app_dialog.dart';
import '../../../../core/widgets/layout/app_card.dart';
import '../../../auth/domain/auth_notifier.dart';
import '../../../sub_merchants/domain/plan_limits.dart';
import '../../../sub_merchants/presentation/providers/sub_merchants_provider.dart';
import '../providers/profile_providers.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final user = ref.watch(authProvider).valueOrNull?.user;
    final merchant = ref.watch(merchantMeProvider).valueOrNull;
    final subscription = ref.watch(subscriptionMeProvider).valueOrNull;
    final team = ref.watch(subMerchantsProvider).valueOrNull;
    final version = ref.watch(appVersionProvider).valueOrNull;

    final packageCode =
        subscription?.packageCode ?? merchant?.currentPackageCode ?? '';
    final planLabel = _planLabel(packageCode, l10n);
    final name =
        user?.fullName.isNotEmpty == true ? user!.fullName : l10n.teamUnknown;
    final phone = (user?.phone == null || user!.phone!.isEmpty)
        ? null
        : maskEthiopianPhone(user.phone!);
    final businessName = merchant?.businessName.trim() ?? '';

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(
        title: Text(l10n.profileTitle),
        centerTitle: false,
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg,
          AppSpacing.sm,
          AppSpacing.lg,
          AppSpacing.xxxl,
        ),
        children: [
          _ProfileHero(
            name: name,
            initials: _initials(user?.fullName ?? ''),
            phone: phone,
            businessName: businessName,
            planLabel: planLabel,
            onEditBusiness: () => context.push(Routes.editBusiness),
          ),
          const SizedBox(height: AppSpacing.lg),
          _QuickInfoRow(
            planLabel: planLabel.isEmpty ? l10n.billingCurrentPlan : planLabel,
            planSubtitle:
                _planSubtitle(subscription?.daysRemaining, l10n, planLabel),
            teamLabel: team == null
                ? l10n.profileManageTeam
                : l10n.profileTeamCount(
                    team.members.length, team.invites.length),
            onPlanTap: () => context.push(Routes.billing),
            onTeamTap: () => context.push(Routes.subMerchants),
          ),
          _Section(
            title: l10n.profileAccountSection,
            children: [
              if (phone == null)
                _SettingsTile(
                  icon: Icons.phone_outlined,
                  iconColor: colors.primaryAction,
                  title: 'Add Phone Number',
                  onTap: () => context.push(Routes.phonePairing),
                ),
              _SettingsTile(
                icon: Icons.storefront_outlined,
                title: l10n.profileEditBusiness,
                subtitle: businessName.isEmpty ? null : businessName,
                onTap: () => context.push(Routes.editBusiness),
              ),
              _SettingsTile(
                icon: Icons.account_balance_outlined,
                title: l10n.profileVerificationAccounts,
                subtitle: l10n.profileVerificationAccountsSubtitle,
                onTap: () => context.push(Routes.verificationAccounts),
              ),
              _SettingsTile(
                icon: Icons.pin_outlined,
                title: l10n.profileChangePin,
                onTap: () => context.push(Routes.changePin),
                showDivider: false,
              ),
            ],
          ),
          _Section(
            title: l10n.profilePreferencesSection,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.lg,
                  AppSpacing.md,
                  AppSpacing.lg,
                  AppSpacing.md,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const _TileIcon(icon: Icons.language_rounded),
                        const SizedBox(width: AppSpacing.md),
                        Expanded(
                          child: Text(
                            l10n.language,
                            style: AppTypography.bodyMedium.copyWith(
                              color: colors.textPrimary,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.md),
                    SizedBox(
                      width: double.infinity,
                      child: SegmentedButton<String>(
                        segments: [
                          ButtonSegment(
                            value: 'en',
                            label: Text(l10n.languageEnglish),
                          ),
                          ButtonSegment(
                            value: 'am',
                            label: Text(l10n.languageAmharic),
                          ),
                        ],
                        selected: {
                          Localizations.localeOf(context).languageCode == 'am'
                              ? 'am'
                              : 'en',
                        },
                        onSelectionChanged: (selection) {
                          ref.read(localeProvider.notifier).state =
                              Locale(selection.first);
                        },
                      ),
                    ),
                  ],
                ),
              ),
              Divider(height: 1, color: colors.divider),
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.lg,
                  AppSpacing.md,
                  AppSpacing.lg,
                  AppSpacing.md,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const _TileIcon(icon: Icons.palette_outlined),
                        const SizedBox(width: AppSpacing.md),
                        Expanded(
                          child: Text(
                            l10n.profileTheme,
                            style: AppTypography.bodyMedium.copyWith(
                              color: colors.textPrimary,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.md),
                    SizedBox(
                      width: double.infinity,
                      child: SegmentedButton<ThemeMode>(
                        segments: [
                          ButtonSegment(
                            value: ThemeMode.system,
                            label: Text(l10n.profileThemeSystem),
                          ),
                          ButtonSegment(
                            value: ThemeMode.light,
                            label: Text(l10n.profileThemeLight),
                          ),
                          ButtonSegment(
                            value: ThemeMode.dark,
                            label: Text(l10n.profileThemeDark),
                          ),
                        ],
                        selected: {ref.watch(themeModeProvider)},
                        onSelectionChanged: (selection) {
                          ref.read(themeModeProvider.notifier).state =
                              selection.first;
                        },
                      ),
                    ),
                  ],
                ),
              ),
              Divider(height: 1, color: colors.divider),
              _SettingsTile(
                icon: Icons.notifications_none_rounded,
                title: l10n.profileNotifications,
                onTap: () => context.push(Routes.notifications),
                showDivider: false,
              ),
            ],
          ),
          _Section(
            title: l10n.profileSupportSection,
            children: [
              _SettingsTile(
                icon: Icons.help_outline_rounded,
                title: l10n.profileHelpCenter,
                onTap: () => context.push(Routes.helpCenter),
              ),
              _SettingsTile(
                icon: Icons.mail_outline_rounded,
                title: l10n.profileContactSupport,
                onTap: () => context.push(Routes.contactSupport),
                showDivider: false,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.xl),
          AppCard(
            padding: EdgeInsets.zero,
            child: Material(
              type: MaterialType.transparency,
              child: InkWell(
                borderRadius: AppRadii.radiusLg,
                onTap: () => _confirmSignOut(context, ref),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: AppSpacing.lg,
                    vertical: AppSpacing.lg,
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: colors.error.withValues(alpha: 0.1),
                          borderRadius: AppRadii.radiusMd,
                        ),
                        child: Icon(Icons.logout_rounded,
                            color: colors.error, size: 20),
                      ),
                      const SizedBox(width: AppSpacing.md),
                      Expanded(
                        child: Text(
                          l10n.profileSignOut,
                          style: AppTypography.bodyMedium.copyWith(
                            color: colors.error,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                      Icon(Icons.chevron_right_rounded,
                          size: 20, color: colors.error.withValues(alpha: 0.7)),
                    ],
                  ),
                ),
              ),
            ),
          ),
          if (version != null) ...[
            const SizedBox(height: AppSpacing.xl),
            Center(
              child: Text(
                l10n.appVersion(version),
                style: AppTypography.bodySmall.copyWith(
                  color: colors.textDisabled,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Future<void> _confirmSignOut(BuildContext context, WidgetRef ref) async {
    final l10n = AppLocalizations.of(context);
    final confirmed = await AppDialog.confirm(
      context,
      title: l10n.profileSignOutConfirmTitle,
      body: l10n.profileSignOutConfirmBody,
      confirmLabel: l10n.profileSignOut,
      cancelLabel: l10n.teamCancel,
      isDanger: true,
    );
    if (confirmed != true) return;
    await ref.read(authProvider.notifier).logout();
  }

  String _initials(String name) {
    final parts = name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty);
    if (parts.isEmpty) return '?';
    if (parts.length == 1) return parts.first[0].toUpperCase();
    return '${parts.first[0]}${parts.last[0]}'.toUpperCase();
  }

  String _planLabel(String code, AppLocalizations l10n) {
    return switch (code.toUpperCase()) {
      'FREE' => l10n.planFree,
      'PREMIUM' => l10n.planPremium,
      'BUSINESS' => l10n.planBusiness,
      'BUSINESS_PRO' => l10n.planBusinessPro,
      'API' => l10n.planApiIntegration,
      _ => '',
    };
  }

  String? _planSubtitle(
    int? daysRemaining,
    AppLocalizations l10n,
    String planLabel,
  ) {
    if (planLabel.isEmpty) return null;
    if (daysRemaining != null && daysRemaining > 0) {
      return l10n.profilePlanRenews(planLabel, daysRemaining);
    }
    return l10n.profilePlanNoRenewal(planLabel);
  }
}

class _ProfileHero extends StatelessWidget {
  const _ProfileHero({
    required this.name,
    required this.initials,
    required this.phone,
    required this.businessName,
    required this.planLabel,
    required this.onEditBusiness,
  });

  final String name;
  final String initials;
  final String? phone;
  final String businessName;
  final String planLabel;
  final VoidCallback onEditBusiness;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return AppCard(
      padding: const EdgeInsets.all(AppSpacing.xl),
      child: Column(
        children: [
          Row(
            children: [
              Container(
                width: 64,
                height: 64,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [
                      colors.primaryAction,
                      colors.primaryActionPressed,
                    ],
                  ),
                ),
                child: Center(
                  child: Text(
                    initials,
                    style: AppTypography.headingMedium.copyWith(
                      color: colors.onPrimary,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.lg),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppTypography.headingMedium.copyWith(
                        color: colors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      phone ?? 'No phone number',
                      style: AppTypography.bodySmall.copyWith(
                        color: colors.textSecondary,
                      ),
                    ),
                    if (planLabel.isNotEmpty) ...[
                      const SizedBox(height: AppSpacing.sm),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.sm,
                          vertical: 3,
                        ),
                        decoration: BoxDecoration(
                          color: colors.primaryAction.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(AppSpacing.sm),
                        ),
                        child: Text(
                          planLabel,
                          style: AppTypography.labelSmall.copyWith(
                            color: colors.primaryAction,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              IconButton(
                onPressed: onEditBusiness,
                tooltip: 'Edit',
                icon: Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    color: colors.surfaceAlt,
                    borderRadius: AppRadii.radiusSm,
                  ),
                  child: Icon(Icons.edit_outlined,
                      size: 18, color: colors.textPrimary),
                ),
              ),
            ],
          ),
          if (businessName.isNotEmpty) ...[
            const SizedBox(height: AppSpacing.lg),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.md,
                vertical: AppSpacing.md,
              ),
              decoration: BoxDecoration(
                color: colors.surfaceAlt,
                borderRadius: AppRadii.radiusMd,
              ),
              child: Row(
                children: [
                  Icon(Icons.storefront_outlined,
                      size: 18, color: colors.textSecondary),
                  const SizedBox(width: AppSpacing.sm),
                  Expanded(
                    child: Text(
                      businessName,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppTypography.bodyMedium.copyWith(
                        color: colors.textPrimary,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _QuickInfoRow extends StatelessWidget {
  const _QuickInfoRow({
    required this.planLabel,
    required this.planSubtitle,
    required this.teamLabel,
    required this.onPlanTap,
    required this.onTeamTap,
  });

  final String planLabel;
  final String? planSubtitle;
  final String teamLabel;
  final VoidCallback onPlanTap;
  final VoidCallback onTeamTap;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: _QuickInfoCard(
            icon: Icons.workspace_premium_outlined,
            title: planLabel,
            subtitle: planSubtitle,
            onTap: onPlanTap,
          ),
        ),
        const SizedBox(width: AppSpacing.md),
        Expanded(
          child: _QuickInfoCard(
            icon: Icons.groups_2_outlined,
            title: teamLabel,
            subtitle: null,
            onTap: onTeamTap,
          ),
        ),
      ],
    );
  }
}

class _QuickInfoCard extends StatelessWidget {
  const _QuickInfoCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String? subtitle;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return AppCard(
      onTap: onTap,
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: colors.primaryAction.withValues(alpha: 0.1),
              borderRadius: AppRadii.radiusSm,
            ),
            child: Icon(icon, size: 18, color: colors.primaryAction),
          ),
          const SizedBox(height: AppSpacing.md),
          Text(
            title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.labelLarge.copyWith(color: colors.textPrimary),
          ),
          if (subtitle != null && subtitle!.isNotEmpty) ...[
            const SizedBox(height: AppSpacing.xs),
            Text(
              subtitle!,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style:
                  AppTypography.bodySmall.copyWith(color: colors.textSecondary),
            ),
          ],
        ],
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.children, this.title});

  final String? title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return Padding(
      padding: const EdgeInsets.only(top: AppSpacing.xl),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (title != null) ...[
            Padding(
              padding: const EdgeInsets.only(left: AppSpacing.xs),
              child: Text(
                title!,
                style: AppTypography.labelMedium.copyWith(
                  color: colors.textSecondary,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            const SizedBox(height: AppSpacing.sm),
          ],
          AppCard(
            padding: EdgeInsets.zero,
            child: Material(
              type: MaterialType.transparency,
              child: Column(children: children),
            ),
          ),
        ],
      ),
    );
  }
}

class _SettingsTile extends StatelessWidget {
  const _SettingsTile({
    required this.icon,
    required this.title,
    required this.onTap,
    this.subtitle,
    this.iconColor,
    this.showDivider = true,
  });

  final IconData icon;
  final String title;
  final String? subtitle;
  final VoidCallback onTap;
  final Color? iconColor;
  final bool showDivider;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return Column(
      children: [
        InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.lg,
              vertical: AppSpacing.md,
            ),
            child: Row(
              children: [
                _TileIcon(icon: icon, color: iconColor),
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: AppTypography.bodyMedium.copyWith(
                          color: colors.textPrimary,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      if (subtitle != null && subtitle!.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        Text(
                          subtitle!,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: AppTypography.bodySmall.copyWith(
                            color: colors.textSecondary,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
                Icon(Icons.chevron_right_rounded,
                    size: 20, color: colors.textDisabled),
              ],
            ),
          ),
        ),
        if (showDivider)
          Divider(
            height: 1,
            indent: AppSpacing.lg + 40 + AppSpacing.md,
            endIndent: 0,
            color: colors.divider,
          ),
      ],
    );
  }
}

class _TileIcon extends StatelessWidget {
  const _TileIcon({required this.icon, this.color});

  final IconData icon;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    final c = color ?? colors.textSecondary;
    return Container(
      width: 40,
      height: 40,
      decoration: BoxDecoration(
        color: c.withValues(alpha: 0.08),
        borderRadius: AppRadii.radiusMd,
      ),
      child: Icon(icon, size: 20, color: c),
    );
  }
}
