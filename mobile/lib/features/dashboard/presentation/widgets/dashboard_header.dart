// Greeting + notification bell. Deliberately not an AppBar: the greeting is
// content, and the hero card below carries the business name.
import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_radii.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';

class DashboardHeader extends StatelessWidget {
  const DashboardHeader({
    super.key,
    required this.greeting,
    required this.unreadCount,
    required this.onNotifications,
    required this.notificationsTooltip,
    this.subtitle,
  });

  final String greeting;
  final int unreadCount;
  final VoidCallback onNotifications;
  final String notificationsTooltip;
  final String? subtitle;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                greeting,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: AppTypography.headingLarge.copyWith(
                  color: colors.textPrimary,
                  height: 1.2,
                ),
              ),
              if (subtitle != null && subtitle!.isNotEmpty) ...[
                const SizedBox(height: AppSpacing.xs),
                Text(
                  subtitle!,
                  style: AppTypography.bodyMedium.copyWith(
                    color: colors.textSecondary,
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(width: AppSpacing.md),
        Material(
          color: colors.surface,
          shape: RoundedRectangleBorder(
            borderRadius: AppRadii.radiusMd,
            side: BorderSide(color: colors.border),
          ),
          child: InkWell(
            borderRadius: AppRadii.radiusMd,
            onTap: onNotifications,
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.sm + 2),
              child: Badge(
                isLabelVisible: unreadCount > 0,
                label: Text(unreadCount > 99 ? '99+' : '$unreadCount'),
                backgroundColor: colors.error,
                textColor: colors.onPrimary,
                child: Icon(
                  Icons.notifications_none_rounded,
                  color: colors.textPrimary,
                  size: 22,
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}
