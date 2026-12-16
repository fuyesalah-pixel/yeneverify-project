import 'package:flutter/material.dart';

/// Full-screen brand surface used by the launch screen.
///
/// Light mode uses the signature green gradient from the supplied splash;
/// dark mode keeps the same depth with a restrained black-green radial glow.
///
/// Falls back to inline brand colors when theme colors aren't loaded yet
/// (cold start), preventing a white flash before the theme initialises.
class BrandSplashBackground extends StatelessWidget {
  const BrandSplashBackground({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return DecoratedBox(
      decoration: BoxDecoration(
        gradient: RadialGradient(
          center:
              isDark ? const Alignment(0, -0.25) : const Alignment(-0.4, -0.8),
          radius: isDark ? 0.95 : 1.15,
          colors: isDark
              ? [const Color(0xFF0B2A17), const Color(0xFF000000)]
              : [
                  const Color(0xFF16A34A), // brand primary
                  const Color(0xFF0A5F2A), // brand pressed
                  const Color(0xFF0B2A17), // brand deep
                ],
          stops: isDark ? const [0, 1] : const [0, 0.48, 1],
        ),
      ),
      child: child,
    );
  }
}
