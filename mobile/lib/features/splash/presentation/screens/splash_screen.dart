import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/update/app_update_service.dart';
import '../../../../core/update/update_prompt.dart';
import '../../../../core/widgets/brand/brand_background.dart';
import '../../../../core/widgets/brand/brand_logo.dart';
import '../../../auth/domain/auth_notifier.dart';

/// # SplashScreen
///
/// 1.5-second brand moment + auth-state bootstrap. Per DESIGN_PRINCIPLES: no
/// spinner, no loading indicator — the app shell is conceptually already
/// ready; the timer is only pacing.
///
/// The splash is now reactive: as soon as [authProvider] leaves AuthStatus.unknown
/// it navigates to /login, /pin-setup, /unlock or /dashboard. A one-shot 1.5s
/// timer still paces the first render, and an 8-second safety-net timer forces
/// /login if startup is stuck.
class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key, this.testKey});

  final Key? testKey;

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> {
  static const _brandDuration = Duration(milliseconds: 1500);
  static const _safetyNetDuration = Duration(seconds: 8);

  Timer? _brandTimer;
  Timer? _safetyNetTimer;
  late final Future<AppUpdateDecision?> _updateCheck;
  bool _updateGateResolved = false;
  bool _blockedByForceUpdate = false;

  @override
  void initState() {
    super.initState();

    _updateCheck = ref
        .read(appUpdateServiceProvider)
        .check()
        .timeout(const Duration(seconds: 4), onTimeout: () => null)
        .catchError((_) => null);

    _safetyNetTimer = Timer(_safetyNetDuration, () {
      if (!mounted || _blockedByForceUpdate) return;
      final status =
          ref.read(authProvider).valueOrNull?.status ?? AuthStatus.unknown;
      if (status == AuthStatus.unknown) {
        _navigateFor(AuthStatus.unauthenticated);
      }
    });

    // Reactive listener: navigate the moment auth leaves unknown.
    ref.listenManual(
      authProvider,
      (previous, next) {
        final status = next.valueOrNull?.status ?? AuthStatus.unknown;
        if (status == AuthStatus.unknown) return;
        _navigateFor(status);
      },
      fireImmediately: true,
    );

    _brandTimer = Timer(_brandDuration, () {
      // Keep the brand visible if auth is still resolving; the reactive
      // listener fires when it resolves.
    });
  }

  Future<void> _navigateFor(AuthStatus status) async {
    if (!mounted || _blockedByForceUpdate) return;

    final target = switch (status) {
      AuthStatus.unauthenticated => Routes.login,
      AuthStatus.pinSetup => Routes.pinSetup,
      AuthStatus.locked => Routes.unlock,
      AuthStatus.unlocked => Routes.dashboard,
      AuthStatus.unknown => null,
    };

    if (target == null) return;

    // Run the version gate once per launch. Force updates block navigation;
    // optional/useful updates are shown but do not prevent sign-in.
    if (!_updateGateResolved) {
      _updateGateResolved = true;
      final decision = await _updateCheck;
      if (!mounted) return;
      if (decision != null && decision.shouldPrompt) {
        if (decision.isBlocking) {
          _blockedByForceUpdate = true;
          await showUpdatePrompt(context, decision);
          return;
        }
        // Show non-blocking prompt but continue to the app after dismissal.
        await showUpdatePrompt(context, decision);
        if (!mounted) return;
      }
    }

    if (!mounted || _blockedByForceUpdate) return;
    context.go(target);
  }

  @override
  void dispose() {
    _brandTimer?.cancel();
    _safetyNetTimer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    final l10n = AppLocalizations.of(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final foreground = isDark ? colors.textPrimary : colors.onPrimary;

    return Scaffold(
      backgroundColor: colors.background,
      body: BrandSplashBackground(
        child: SafeArea(
          child: LayoutBuilder(
            builder: (context, constraints) {
              final logoWidth = math.min(constraints.maxWidth * 0.78, 340.0);

              return Center(
                child: Padding(
                  padding: AppSpacing.screenHTablet,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      BrandSplashLogo(
                        width: logoWidth,
                        appearance: isDark
                            ? BrandLogoAppearance.dark
                            : BrandLogoAppearance.onBrand,
                        semanticLabel: l10n.appName,
                      ),
                      const SizedBox(height: AppSpacing.xxl),
                      TweenAnimationBuilder<double>(
                        duration: const Duration(milliseconds: 650),
                        tween: Tween(begin: 0, end: 1),
                        builder: (context, value, child) => Opacity(
                          opacity: value,
                          child: Transform.translate(
                            offset: Offset(0, (1 - value) * 10),
                            child: child,
                          ),
                        ),
                        child: Text(
                          l10n.taglinePrimary,
                          maxLines: 2,
                          textAlign: TextAlign.center,
                          style: AppTypography.bodyMedium.copyWith(
                            color: foreground.withValues(alpha: 0.78),
                            letterSpacing: 0.15,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}
