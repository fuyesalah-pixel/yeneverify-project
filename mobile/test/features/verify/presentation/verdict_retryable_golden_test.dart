// Amber "Verification Delayed" screen, captured as a golden PNG.
//
// The golden doubles as the screenshot requested for the retryable ERROR
// state: cloud_off hero, TRY AGAIN badge, Try Again / Report / Done actions.
// Regenerate with:
//   flutter test test/features/verify/presentation/verdict_retryable_golden_test.dart --update-goldens
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yene_verify/core/network/api_result.dart';
import 'package:yene_verify/core/theme/app_colors.dart';
import 'package:yene_verify/features/verify/data/models/verification_result.dart';
import 'package:yene_verify/features/verify/data/verifications_api.dart';
import 'package:yene_verify/features/verify/data/verify_repository.dart';
import 'package:yene_verify/features/verify/presentation/screens/verdict_screen.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../verdict_harness.dart';

class _RetryableApi extends VerificationsApi {
  _RetryableApi() : super(Dio());

  @override
  Future<ApiResult<VerificationResult>> getById(String verificationId) async {
    return Success(
      sampleVerdict(
        status: VerificationStatus.error,
        retryable: true,
        errorCode: 'BANK_ADAPTER_UNAVAILABLE',
      ),
    );
  }
}

void main() {
  testWidgets('retryable ERROR renders the amber delayed screen',
      (tester) async {
    // Tall enough to include the actions without depending on scroll position.
    tester.view.physicalSize = const Size(1080, 2400);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          verificationsApiProvider.overrideWithValue(_RetryableApi()),
        ],
        child: MaterialApp(
          theme: ThemeData(
            useMaterial3: true,
            extensions: const <ThemeExtension<dynamic>>[AppColors.light],
          ),
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          supportedLocales: AppLocalizations.supportedLocales,
          locale: const Locale('en'),
          home: const VerdictScreen(verificationId: 'v-123456789'),
        ),
      ),
    );

    await tester.pump();
    await tester.pump(const Duration(milliseconds: 250));

    await expectLater(
      find.byType(VerdictScreen),
      matchesGoldenFile('goldens/verdict_retryable_screen.png'),
    );
  });
}
