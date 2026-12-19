import 'package:flutter/material.dart';
import '../../theme/app_colors_extension.dart';
import '../../theme/app_spacing.dart';
import '../../theme/app_typography.dart';
import '../buttons/app_button.dart';

/// Full-screen or inline error state with icon, message, and retry CTA.
/// Supports async retry so the button shows loading and actually re-runs.
class AppErrorState extends StatefulWidget {
  const AppErrorState({
    super.key,
    required this.message,
    this.retryLabel,
    this.onRetry,
    this.onRetryAsync,
    this.compact = false,
    this.icon,
  });

  final String message;
  final String? retryLabel;
  final VoidCallback? onRetry;
  final Future<void> Function()? onRetryAsync;
  final bool compact;
  final IconData? icon;

  @override
  State<AppErrorState> createState() => _AppErrorStateState();
}

class _AppErrorStateState extends State<AppErrorState> {
  bool _retrying = false;

  Future<void> _handleRetry() async {
    if (_retrying) return;
    final asyncFn = widget.onRetryAsync;
    if (asyncFn != null) {
      setState(() => _retrying = true);
      try {
        await asyncFn();
      } finally {
        if (mounted) setState(() => _retrying = false);
      }
      return;
    }
    widget.onRetry?.call();
  }

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    final vPad = widget.compact ? AppSpacing.xxl : AppSpacing.giant;
    final canRetry = widget.onRetry != null || widget.onRetryAsync != null;

    return Center(
      child: Padding(
        padding: EdgeInsets.symmetric(
          horizontal: AppSpacing.xxxl,
          vertical: vPad,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: colors.error.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(
                widget.icon ?? Icons.warning_amber_rounded,
                size: 36,
                color: colors.error,
              ),
            ),
            SizedBox(height: widget.compact ? AppSpacing.lg : AppSpacing.xl),
            Text(
              widget.message,
              style: AppTypography.bodyLarge.copyWith(
                color: colors.textPrimary,
              ),
              textAlign: TextAlign.center,
            ),
            if (canRetry) ...[
              SizedBox(height: widget.compact ? AppSpacing.lg : AppSpacing.xxl),
              AppButton(
                label: widget.retryLabel ?? 'Try again',
                onPressed: _retrying ? null : _handleRetry,
                isLoading: _retrying,
                variant: AppButtonVariant.secondary,
                size: AppButtonSize.md,
              ),
            ],
          ],
        ),
      ),
    );
  }
}
