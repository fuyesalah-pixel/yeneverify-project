// Step 22A onboarding tests: merchant setup validation/submission, success
// handover, invite accept/decline, and step-based dispatch.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:yene_verify/core/network/api_error.dart';
import 'package:yene_verify/core/network/api_result.dart';
import 'package:yene_verify/core/theme/app_theme.dart';
import 'package:yene_verify/core/widgets/buttons/app_button.dart';
import 'package:yene_verify/features/auth/data/models/auth_models.dart';
import 'package:yene_verify/features/auth/domain/auth_notifier.dart';
import 'package:yene_verify/features/billing/data/models/billing_session.dart';
import 'package:yene_verify/features/billing/data/models/package.dart';
import 'package:yene_verify/features/billing/presentation/providers/billing_provider.dart';
import 'package:yene_verify/features/billing/presentation/providers/checkout_provider.dart';
import 'package:yene_verify/features/onboarding/data/models/create_merchant_request.dart';
import 'package:yene_verify/features/onboarding/data/models/create_merchant_response.dart';
import 'package:yene_verify/features/onboarding/data/onboarding_repository.dart';
import 'package:yene_verify/features/onboarding/presentation/screens/invite_accept_screen.dart';
import 'package:yene_verify/features/onboarding/presentation/screens/merchant_setup_screen.dart';
import 'package:yene_verify/features/onboarding/presentation/screens/merchant_setup_success_screen.dart';
import 'package:yene_verify/features/onboarding/presentation/screens/onboarding_flow_screen.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

const _merchantState = AuthState(
  status: AuthStatus.unlocked,
  needsOnboarding: true,
  onboardingStep: 'MERCHANT_PROFILE',
);

class _FakeAuthNotifier extends AuthNotifier {
  _FakeAuthNotifier(this.current);

  AuthState current;

  @override
  Future<AuthState> build() async => current;

  @override
  Future<ApiError?> refreshOnboardingStatus() async => null;

  @override
  void setBusinessName(String name) {
    current = current.copyWith(businessName: name);
    state = AsyncData(current);
  }

  void emit(AuthState next) {
    current = next;
    state = AsyncData(next);
  }
}

class _FakeOnboardingRepository implements OnboardingRepository {
  _FakeOnboardingRepository({this.createResult, this.onDecline});

  final ApiResult<CreateMerchantResponse>? createResult;
  final void Function()? onDecline;

  int createCalls = 0;
  CreateMerchantRequest? lastRequest;
  String? acceptedToken;
  String? declinedToken;

  @override
  Future<ApiResult<CreateMerchantResponse>> createMerchant(
    CreateMerchantRequest request,
  ) async {
    createCalls++;
    lastRequest = request;
    return createResult ??
        const Success(
          CreateMerchantResponse(
            merchantId: 'm-1',
            businessName: 'Test Coffee Shop',
            status: 'ACTIVE',
            currentPackageCode: 'FREE',
            creditsBalance: '10',
          ),
        );
  }

  @override
  Future<ApiResult<AcceptInviteResponse>> acceptInvite(String token) async {
    acceptedToken = token;
    return const Success(
      AcceptInviteResponse(subMerchantId: 'sub-1', merchantId: 'm-1'),
    );
  }

  @override
  Future<ApiResult<bool>> declineInvite(String token) async {
    declinedToken = token;
    onDecline?.call();
    return const Success(true);
  }

  @override
  Future<ApiResult<AcceptInviteResponse>> acceptInviteById(String inviteId) async {
    acceptedToken = inviteId;
    return const Success(
      AcceptInviteResponse(subMerchantId: 'sub-1', merchantId: 'm-1'),
    );
  }

  @override
  Future<ApiResult<bool>> declineInviteById(String inviteId) async {
    declinedToken = inviteId;
    onDecline?.call();
    return const Success(true);
  }
}

class _FakeCheckoutNotifier extends CheckoutNotifier {
  _FakeCheckoutNotifier(this.session);

  final BillingSession session;

  @override
  Future<CheckoutState> build(String packageCode) async =>
      CheckoutState(session: session);
}

Widget _routedApp({
  required List<Override> overrides,
  required Widget onboardingBuilder,
}) {
  final router = GoRouter(
    initialLocation: '/onboarding',
    routes: [
      GoRoute(
        path: '/onboarding',
        builder: (_, __) => onboardingBuilder,
      ),
      GoRoute(
        path: '/onboarding/success',
        builder: (_, state) => MerchantSetupSuccessScreen(
          businessName: (state.extra as String?) ?? '',
        ),
      ),
      GoRoute(
        path: '/dashboard',
        builder: (_, __) =>
            const Scaffold(body: Center(child: Text('Dashboard stub'))),
      ),
      GoRoute(
        path: '/billing/checkout/:id',
        builder: (_, state) => Scaffold(
          body: Center(
            child: Text('Checkout ${state.pathParameters['id']}'),
          ),
        ),
      ),
    ],
  );

  return ProviderScope(
    overrides: overrides,
    child: MaterialApp.router(
      routerConfig: router,
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      supportedLocales: AppLocalizations.supportedLocales,
      locale: const Locale('en'),
      theme: AppTheme.lightTheme(),
    ),
  );
}

AppButton _button(WidgetTester tester, String label) =>
    tester.widget<AppButton>(find.widgetWithText(AppButton, label));

Future<void> _enterBusinessName(WidgetTester tester, String name) async {
  await tester.enterText(find.byType(TextField).first, name);
  await tester.pump();
  await tester.tap(find.widgetWithText(AppButton, 'Continue'));
  await tester.pumpAndSettle();
}

Future<void> _continueToPlan(WidgetTester tester) async {
  await tester.tap(find.widgetWithText(AppButton, 'Continue'));
  await tester.pumpAndSettle();
}

Future<void> _startFree(WidgetTester tester) async {
  await tester.tap(find.widgetWithText(AppButton, 'Start with Free'));
  await tester.pump();
  await tester.pump();
}

void main() {
  test('CreateMerchantResponse parses the nested backend shape', () {
    final response = CreateMerchantResponse.fromJson({
      'merchant': {
        'id': 'm-1',
        'businessName': "Selam's Coffee",
        'status': 'ACTIVE',
        'currentPackageCode': 'FREE',
        'creditsBalance': '10',
        'createdAt': '2026-11-02T10:00:00.000Z',
      },
      'subscription': {'id': 'sub-1', 'status': 'ACTIVE'},
    });

    expect(response.merchantId, 'm-1');
    expect(response.businessName, "Selam's Coffee");
    expect(response.creditsBalance, '10');
    expect(response.currentPackageCode, 'FREE');
  });

  group('MerchantSetupScreen', () {
    testWidgets('continue is disabled until the business name is valid',
        (tester) async {
      final repo = _FakeOnboardingRepository();
      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(_merchantState)),
          onboardingRepositoryProvider.overrideWithValue(repo),
          packagesProvider.overrideWith((ref) => const <Package>[]),
        ],
        onboardingBuilder: const MerchantSetupScreen(),
      ));
      await tester.pump();

      expect(find.text('Tell us about your business'), findsOneWidget);
      expect(_button(tester, 'Continue').onPressed, isNull);

      await tester.enterText(find.byType(TextField), 'A');
      await tester.pump();
      expect(_button(tester, 'Continue').onPressed, isNull);

      await tester.enterText(find.byType(TextField), 'Test Coffee Shop');
      await tester.pump();
      expect(_button(tester, 'Continue').onPressed, isNotNull);
    });

    testWidgets(
        'creates the merchant on the free plan, then lands on dashboard',
        (tester) async {
      final repo = _FakeOnboardingRepository();
      final auth = _FakeAuthNotifier(_merchantState);

      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => auth),
          onboardingRepositoryProvider.overrideWithValue(repo),
          packagesProvider.overrideWith((ref) => const <Package>[]),
        ],
        onboardingBuilder: const MerchantSetupScreen(),
      ));
      await tester.pump();

      await _enterBusinessName(tester, '  Test Coffee Shop  ');
      await _continueToPlan(tester);
      await _startFree(tester);

      expect(repo.createCalls, 1);
      expect(repo.lastRequest?.businessName, 'Test Coffee Shop');
      expect(auth.current.businessName, 'Test Coffee Shop');
      expect(find.byType(MerchantSetupSuccessScreen), findsOneWidget);
      expect(find.text("You're all set"), findsOneWidget);
      expect(
        find.text('Your business Test Coffee Shop is now on Yene Verify.'),
        findsOneWidget,
      );

      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();
      expect(find.text('Dashboard stub'), findsOneWidget);
    });

    testWidgets('going back keeps the entered business name', (tester) async {
      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(_merchantState)),
          onboardingRepositoryProvider
              .overrideWithValue(_FakeOnboardingRepository()),
          packagesProvider.overrideWith((ref) => const <Package>[]),
        ],
        onboardingBuilder: const MerchantSetupScreen(),
      ));
      await tester.pump();

      await _enterBusinessName(tester, 'Test Coffee Shop');
      expect(find.text('Add your bank accounts'), findsOneWidget);

      await tester.tap(find.widgetWithText(AppButton, 'Back'));
      await tester.pumpAndSettle();

      expect(find.text('Tell us about your business'), findsOneWidget);
      expect(
        tester.widget<EditableText>(find.byType(EditableText)).controller.text,
        'Test Coffee Shop',
      );
    });

    testWidgets('paid plan creates the merchant and opens checkout',
        (tester) async {
      final repo = _FakeOnboardingRepository();
      const session = BillingSession(
        billingSessionId: 'bs-1',
        packageCode: 'PREMIUM',
        packageName: 'Premium',
        expectedAmountMinor: '29900',
        currency: 'ETB',
        instructions: PaymentInstructions(
          cbeAccountNumber: '1000123456789',
          cbeAccountName: 'Yene Verify',
          telebirrPhoneNumber: '0911223344',
          telebirrAccountName: 'Yene Verify',
        ),
      );

      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(_merchantState)),
          onboardingRepositoryProvider.overrideWithValue(repo),
          packagesProvider.overrideWith((ref) => const [
                Package(
                  code: 'PREMIUM',
                  name: 'Premium',
                  priceMinor: '29900',
                  creditsPerMonth: 200,
                  displayOrder: 1,
                ),
              ]),
          checkoutProvider.overrideWith(
            () => _FakeCheckoutNotifier(session),
          ),
        ],
        onboardingBuilder: const MerchantSetupScreen(),
      ));
      await tester.pump();

      await _enterBusinessName(tester, 'Test Coffee Shop');
      await _continueToPlan(tester);

      expect(find.text('Premium'), findsOneWidget);
      await tester.tap(find.text('Premium'));
      await tester.pump();

      expect(_button(tester, 'Continue to payment').onPressed, isNotNull);
      await tester.tap(
        find.widgetWithText(AppButton, 'Continue to payment'),
      );
      await tester.pumpAndSettle();

      expect(repo.createCalls, 1);
      expect(repo.lastRequest?.businessName, 'Test Coffee Shop');
      expect(find.text('Checkout bs-1'), findsOneWidget);
    });

    testWidgets('MERCHANT_ALREADY_ONBOARDED redirects to the dashboard',
        (tester) async {
      final repo = _FakeOnboardingRepository(
        createResult: const Failure(
          ApiError(
            code: 'MERCHANT_ALREADY_ONBOARDED',
            httpStatus: 409,
          ),
        ),
      );

      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(_merchantState)),
          onboardingRepositoryProvider.overrideWithValue(repo),
          packagesProvider.overrideWith((ref) => const <Package>[]),
        ],
        onboardingBuilder: const MerchantSetupScreen(),
      ));
      await tester.pump();

      await _enterBusinessName(tester, 'Test Coffee Shop');
      await _continueToPlan(tester);
      await _startFree(tester);
      await tester.pumpAndSettle();

      expect(find.text('Dashboard stub'), findsOneWidget);
    });
  });

  group('OnboardingFlowScreen step dispatch', () {
    testWidgets('MERCHANT_PROFILE shows the merchant form', (tester) async {
      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(_merchantState)),
          onboardingRepositoryProvider
              .overrideWithValue(_FakeOnboardingRepository()),
        ],
        onboardingBuilder: const OnboardingFlowScreen(),
      ));
      await tester.pump();

      expect(find.byType(MerchantSetupScreen), findsOneWidget);
    });

    testWidgets('SUB_MERCHANT_ACCEPT shows the invite screen', (tester) async {
      const inviteState = AuthState(
        status: AuthStatus.unlocked,
        needsOnboarding: true,
        onboardingStep: 'SUB_MERCHANT_ACCEPT',
        pendingInvite: PendingInvite(
          id: 'inv-1',
          merchantName: 'Kebede Trading',
          branchLabel: 'Bole',
        ),
      );

      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(inviteState)),
          onboardingRepositoryProvider
              .overrideWithValue(_FakeOnboardingRepository()),
        ],
        onboardingBuilder: const OnboardingFlowScreen(),
      ));
      await tester.pump();

      expect(find.byType(InviteAcceptScreen), findsOneWidget);
      expect(
        find.text('Kebede Trading invited you to join their team'),
        findsOneWidget,
      );
      expect(find.text('Branch: Bole'), findsOneWidget);
    });
  });

  group('InviteAcceptScreen', () {
    const inviteState = AuthState(
      status: AuthStatus.unlocked,
      needsOnboarding: true,
      onboardingStep: 'SUB_MERCHANT_ACCEPT',
      pendingInvite: PendingInvite(
        id: 'inv-1',
        merchantName: 'Kebede Trading',
      ),
    );

    testWidgets('accept is disabled until a token is entered', (tester) async {
      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(inviteState)),
          onboardingRepositoryProvider
              .overrideWithValue(_FakeOnboardingRepository()),
        ],
        onboardingBuilder: const InviteAcceptScreen(),
      ));
      await tester.pump();

      expect(_button(tester, 'Accept invite').onPressed, isNull);

      await tester.enterText(find.byType(TextField), 'eyJhbGciOiJIUzI1NiJ9');
      await tester.pump();
      expect(_button(tester, 'Accept invite').onPressed, isNotNull);
    });

    testWidgets('accept posts the token and lands on the dashboard',
        (tester) async {
      final repo = _FakeOnboardingRepository();
      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(inviteState)),
          onboardingRepositoryProvider.overrideWithValue(repo),
        ],
        onboardingBuilder: const InviteAcceptScreen(),
      ));
      await tester.pump();

      await tester.enterText(find.byType(TextField), 'invite-token-123');
      await tester.pump();
      await tester.tap(find.widgetWithText(AppButton, 'Accept invite'));
      await tester.pumpAndSettle();

      expect(repo.acceptedToken, 'invite-token-123');
      expect(find.text('Dashboard stub'), findsOneWidget);
    });

    testWidgets('decline confirms, posts, and swaps to the merchant form',
        (tester) async {
      final auth = _FakeAuthNotifier(inviteState);
      final repo = _FakeOnboardingRepository(
        onDecline: () => auth.emit(const AuthState(
          status: AuthStatus.unlocked,
          needsOnboarding: true,
          onboardingStep: 'MERCHANT_PROFILE',
        )),
      );

      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => auth),
          onboardingRepositoryProvider.overrideWithValue(repo),
        ],
        onboardingBuilder: const OnboardingFlowScreen(),
      ));
      await tester.pump();

      await tester.enterText(find.byType(TextField), 'invite-token-123');
      await tester.pump();
      await tester.tap(find.widgetWithText(AppButton, 'Decline'));
      await tester.pumpAndSettle();

      expect(find.text('Decline this invite?'), findsOneWidget);

      await tester.tap(find.text('Decline').last);
      await tester.pumpAndSettle();

      expect(repo.declinedToken, 'invite-token-123');
      expect(find.byType(MerchantSetupScreen), findsOneWidget);
    });
  });

  group('MerchantSetupScreen verification accounts', () {
    Future<void> pumpAccountsStep(
      WidgetTester tester,
      _FakeOnboardingRepository repo,
    ) async {
      tester.view.physicalSize = const Size(1000, 3200);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(_routedApp(
        overrides: [
          authProvider.overrideWith(() => _FakeAuthNotifier(_merchantState)),
          onboardingRepositoryProvider.overrideWithValue(repo),
          packagesProvider.overrideWith((ref) => const <Package>[]),
        ],
        onboardingBuilder: const MerchantSetupScreen(),
      ));
      await tester.pump();

      await _enterBusinessName(tester, 'Test Coffee Shop');
    }

    testWidgets('checked accounts are sent with the merchant request',
        (tester) async {
      final repo = _FakeOnboardingRepository();
      await pumpAccountsStep(tester, repo);

      await tester.tap(find.text('Commercial Bank of Ethiopia (CBE)'));
      await tester.pumpAndSettle();
      await tester.enterText(find.byType(TextFormField).first, '1000123456789');
      await tester.pumpAndSettle();

      expect(_button(tester, 'Continue').onPressed, isNotNull);

      await _continueToPlan(tester);
      await _startFree(tester);
      await tester.pumpAndSettle();

      expect(repo.createCalls, 1);
      expect(repo.lastRequest?.verificationAccounts, {
        'cbe': {'full': '1000123456789'},
      });
    });

    testWidgets('an invalid account number blocks merchant creation',
        (tester) async {
      final repo = _FakeOnboardingRepository();
      await pumpAccountsStep(tester, repo);

      await tester.tap(find.text('Commercial Bank of Ethiopia (CBE)'));
      await tester.pumpAndSettle();
      await tester.enterText(find.byType(TextFormField).first, '123');
      await tester.pumpAndSettle();

      expect(
        find.text('Check the number of digits for the selected banks.'),
        findsOneWidget,
      );
      expect(_button(tester, 'Continue').onPressed, isNull);
    });
  });
}
