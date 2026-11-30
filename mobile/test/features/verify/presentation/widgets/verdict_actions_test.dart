import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yene_verify/features/verify/data/models/verification_result.dart';
import 'package:yene_verify/features/verify/presentation/widgets/verdict_actions.dart';

import '../../verdict_harness.dart';

void main() {
  Future<void> pump(
    WidgetTester tester,
    VerificationStatus status, {
    bool retryable = false,
    VoidCallback? onDone,
    VoidCallback? onTryAgain,
    VoidCallback? onReport,
    VoidCallback? onViewOriginal,
  }) {
    return tester.pumpWidget(
      verdictTestApp(
        VerdictActions(
          status: status,
          retryable: retryable,
          onDone: onDone ?? () {},
          onTryAgain: onTryAgain ?? () {},
          onReport: onReport ?? () {},
          onViewOriginal: onViewOriginal,
        ),
      ),
    );
  }

  testWidgets('VERIFIED offers Done only', (tester) async {
    var done = 0;
    await pump(tester, VerificationStatus.verified, onDone: () => done++);

    expect(find.text('Report a problem'), findsNothing);
    expect(find.text('Try Again'), findsNothing);

    await tester.tap(find.text('Done'));
    expect(done, 1);
  });

  testWidgets('FAKE leads with Report a problem and never offers Try Again',
      (tester) async {
    var reported = 0;
    var retried = 0;
    await pump(
      tester,
      VerificationStatus.fake,
      onReport: () => reported++,
      onTryAgain: () => retried++,
    );

    expect(find.text('Try Again'), findsNothing);
    await tester.tap(find.text('Report a problem'));
    await tester.tap(find.text('Done'));

    expect(reported, 1);
    expect(retried, 0);
  });

  testWidgets('DUPLICATE leads with View original', (tester) async {
    var viewed = 0;
    await pump(
      tester,
      VerificationStatus.duplicate,
      onViewOriginal: () => viewed++,
    );

    await tester.tap(find.text('View original'));
    expect(viewed, 1);
  });

  testWidgets('retryable ERROR leads with Try Again and offers Report + Done',
      (tester) async {
    var retried = 0;
    var reported = 0;
    var done = 0;
    await pump(
      tester,
      VerificationStatus.error,
      retryable: true,
      onTryAgain: () => retried++,
      onReport: () => reported++,
      onDone: () => done++,
    );

    await tester.tap(find.text('Try Again'));
    await tester.tap(find.text('Report a problem'));
    await tester.tap(find.text('Done'));

    expect(retried, 1);
    expect(reported, 1);
    expect(done, 1);
  });

  testWidgets('definitive ERROR offers Report + Done, no Try Again',
      (tester) async {
    var retried = 0;
    var reported = 0;
    await pump(
      tester,
      VerificationStatus.error,
      retryable: false,
      onTryAgain: () => retried++,
      onReport: () => reported++,
    );

    expect(find.text('Try Again'), findsNothing);
    await tester.tap(find.text('Report a problem'));

    expect(retried, 0);
    expect(reported, 1);
    expect(find.text('Done'), findsOneWidget);
  });

  testWidgets('NEEDS_REVIEW leads with Try again', (tester) async {
    var retried = 0;
    await pump(
      tester,
      VerificationStatus.needsReview,
      onTryAgain: () => retried++,
    );

    await tester.tap(find.text('Try Again'));
    expect(retried, 1);
    expect(find.text('Report a problem'), findsNothing);
    expect(find.text('Done'), findsNothing);
  });
}
