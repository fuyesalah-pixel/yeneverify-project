// Dashboard control for the Android overlay assistant.
//
// Kept deliberately quiet: one card, one switch, and permission guidance only
// when something is actually missing.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_radii.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/widgets/layout/app_card.dart';
import '../providers/floating_assistant_provider.dart';

class FloatingAssistantCard extends ConsumerWidget {
  const FloatingAssistantCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;
    final state = ref.watch(floatingAssistantProvider).valueOrNull;

    // iOS, desktop and tests: the overlay service does not exist, so there is
    // nothing useful to show. Hide until support is known to avoid a flash of
    // an inactive card on platforms without the native channel.
    if (state == null || !state.supported) return const SizedBox.shrink();

    final active = state.active;
    final busy = state.busy;
    final failed = state.failed;
    final needsPermission = state.needsPermission;

    return AppCard(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  color: colors.primaryAction.withValues(alpha: 0.12),
                  borderRadius: AppRadii.radiusMd,
                ),
                child: Icon(
                  Icons.bubble_chart_rounded,
                  color: colors.primaryAction,
                  size: 24,
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            l10n.floatingAssistantTitle,
                            style: AppTypography.headingSmall.copyWith(
                              color: colors.textPrimary,
                            ),
                          ),
                        ),
                        _StatusPill(
                          label: active
                              ? l10n.floatingAssistantActive
                              : l10n.floatingAssistantInactive,
                          active: active,
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.micro),
                    Text(
                      l10n.floatingAssistantBody,
                      style: AppTypography.bodySmall.copyWith(
                        color: colors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Switch.adaptive(
                value: active,
                onChanged: busy ? null : (value) => _toggle(ref, value),
              ),
            ],
          ),
          if (needsPermission && !active) ...[
            const SizedBox(height: AppSpacing.md),
            _Hint(
              icon: Icons.layers_outlined,
              text: l10n.floatingAssistantPermissionHint,
              actionLabel: l10n.floatingAssistantSettings,
              onAction: () => ref
                  .read(floatingAssistantProvider.notifier)
                  .openOverlaySettings(),
            ),
          ],
          if (!state.notificationsGranted && state.overlayGranted) ...[
            const SizedBox(height: AppSpacing.sm),
            _Hint(
              icon: Icons.notifications_none_rounded,
              text: l10n.floatingAssistantNotificationsHint,
            ),
          ],
          if (failed) ...[
            const SizedBox(height: AppSpacing.sm),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(Icons.error_outline_rounded,
                    size: 16, color: colors.error),
                const SizedBox(width: AppSpacing.xs),
                Expanded(
                  child: Text(
                    l10n.floatingAssistantEnableFailed,
                    style: AppTypography.bodySmall.copyWith(
                      color: colors.error,
                    ),
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  Future<void> _toggle(WidgetRef ref, bool value) async {
    final notifier = ref.read(floatingAssistantProvider.notifier);
    if (value) {
      await notifier.enable();
    } else {
      await notifier.disable();
    }
  }
}

class _StatusPill extends StatelessWidget {
  const _StatusPill({required this.label, required this.active});

  final String label;
  final bool active;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    final accent = active ? colors.success : colors.textSecondary;

    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.sm,
        vertical: 2,
      ),
      decoration: BoxDecoration(
        color: accent.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(AppSpacing.sm),
      ),
      child: Text(
        label,
        style: AppTypography.labelSmall.copyWith(color: accent),
      ),
    );
  }
}

class _Hint extends StatelessWidget {
  const _Hint({
    required this.icon,
    required this.text,
    this.actionLabel,
    this.onAction,
  });

  final IconData icon;
  final String text;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Container(
      padding: AppSpacing.insetMd,
      decoration: BoxDecoration(
        color: colors.surfaceAlt,
        borderRadius: AppRadii.radiusMd,
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18, color: colors.textSecondary),
          const SizedBox(width: AppSpacing.sm),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  text,
                  style: AppTypography.bodySmall.copyWith(
                    color: colors.textSecondary,
                  ),
                ),
                if (actionLabel != null && onAction != null) ...[
                  const SizedBox(height: AppSpacing.xs),
                  TextButton(
                    onPressed: onAction,
                    style: TextButton.styleFrom(
                      padding: EdgeInsets.zero,
                      minimumSize: Size.zero,
                      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                    ),
                    child: Text(actionLabel!),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
