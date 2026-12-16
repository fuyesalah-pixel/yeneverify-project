import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_am.dart';
import 'app_localizations_en.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
      : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
    delegate,
    GlobalMaterialLocalizations.delegate,
    GlobalCupertinoLocalizations.delegate,
    GlobalWidgetsLocalizations.delegate,
  ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('am'),
    Locale('en')
  ];

  /// Application name
  ///
  /// In en, this message translates to:
  /// **'Yene Verify'**
  String get appName;

  /// No description provided for @loginTitle.
  ///
  /// In en, this message translates to:
  /// **'Yene Verify'**
  String get loginTitle;

  /// No description provided for @loginSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in with Google to get started'**
  String get loginSubtitle;

  /// Primary marketing tagline
  ///
  /// In en, this message translates to:
  /// **'Verify any Ethiopian bank payment. In seconds.'**
  String get taglinePrimary;

  /// Short marketing tagline
  ///
  /// In en, this message translates to:
  /// **'Verify. Trust. Grow.'**
  String get taglineShort;

  /// No description provided for @continueLabel.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get continueLabel;

  /// No description provided for @cancelLabel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get cancelLabel;

  /// No description provided for @confirmLabel.
  ///
  /// In en, this message translates to:
  /// **'Confirm'**
  String get confirmLabel;

  /// No description provided for @saveLabel.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get saveLabel;

  /// No description provided for @deleteLabel.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get deleteLabel;

  /// No description provided for @retryLabel.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get retryLabel;

  /// No description provided for @okLabel.
  ///
  /// In en, this message translates to:
  /// **'OK'**
  String get okLabel;

  /// No description provided for @closeLabel.
  ///
  /// In en, this message translates to:
  /// **'Close'**
  String get closeLabel;

  /// No description provided for @backLabel.
  ///
  /// In en, this message translates to:
  /// **'Back'**
  String get backLabel;

  /// No description provided for @doneLabel.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get doneLabel;

  /// No description provided for @loadingLabel.
  ///
  /// In en, this message translates to:
  /// **'Loading…'**
  String get loadingLabel;

  /// No description provided for @requiredField.
  ///
  /// In en, this message translates to:
  /// **'This field is required'**
  String get requiredField;

  /// No description provided for @genericError.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Please try again.'**
  String get genericError;

  /// No description provided for @networkError.
  ///
  /// In en, this message translates to:
  /// **'No internet connection. Please check your network.'**
  String get networkError;

  /// Shown when the API host cannot be reached at all (DNS lookup or host failure).
  ///
  /// In en, this message translates to:
  /// **'Can\'t reach {host}. Check your internet or try again.'**
  String networkCantReachServer(String host);

  /// No description provided for @networkServerNotResponding.
  ///
  /// In en, this message translates to:
  /// **'The server is not responding. Please try again in a moment.'**
  String get networkServerNotResponding;

  /// No description provided for @networkTimeoutServer.
  ///
  /// In en, this message translates to:
  /// **'The server is taking too long. Please try again.'**
  String get networkTimeoutServer;

  /// No description provided for @networkNoRoute.
  ///
  /// In en, this message translates to:
  /// **'Can\'t reach the server. Check your internet.'**
  String get networkNoRoute;

  /// No description provided for @networkGeneric.
  ///
  /// In en, this message translates to:
  /// **'Network problem. Please try again.'**
  String get networkGeneric;

  /// No description provided for @sessionExpired.
  ///
  /// In en, this message translates to:
  /// **'Your session has expired. Please log in again.'**
  String get sessionExpired;

  /// No description provided for @phoneNumber.
  ///
  /// In en, this message translates to:
  /// **'Phone number'**
  String get phoneNumber;

  /// No description provided for @phoneHint.
  ///
  /// In en, this message translates to:
  /// **'+251 9XX XXX XXX'**
  String get phoneHint;

  /// No description provided for @phoneInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter a valid Ethiopian phone number'**
  String get phoneInvalid;

  /// No description provided for @pinIncorrect.
  ///
  /// In en, this message translates to:
  /// **'Incorrect PIN. Try again.'**
  String get pinIncorrect;

  /// No description provided for @authWeakPin.
  ///
  /// In en, this message translates to:
  /// **'PIN is too weak. Use 4 or 6 digits, avoid sequential or repeated numbers.'**
  String get authWeakPin;

  /// No description provided for @pinLocked.
  ///
  /// In en, this message translates to:
  /// **'Too many attempts. Try again in {minutes} minutes.'**
  String pinLocked(int minutes);

  /// No description provided for @errorDeviceLimit.
  ///
  /// In en, this message translates to:
  /// **'Too many devices. Remove one from settings.'**
  String get errorDeviceLimit;

  /// No description provided for @errorAccountBanned.
  ///
  /// In en, this message translates to:
  /// **'This account has been suspended. Contact support.'**
  String get errorAccountBanned;

  /// No description provided for @pinSetupTitle.
  ///
  /// In en, this message translates to:
  /// **'Create your PIN'**
  String get pinSetupTitle;

  /// No description provided for @pinSetupSubtitle.
  ///
  /// In en, this message translates to:
  /// **'You\'ll use this every time you open Yene Verify'**
  String get pinSetupSubtitle;

  /// No description provided for @pinEntryTitle.
  ///
  /// In en, this message translates to:
  /// **'Welcome back'**
  String get pinEntryTitle;

  /// No description provided for @pinEntryForgot.
  ///
  /// In en, this message translates to:
  /// **'Forgot PIN?'**
  String get pinEntryForgot;

  /// No description provided for @authTooManyAttempts.
  ///
  /// In en, this message translates to:
  /// **'Too many attempts. Please wait before trying again.'**
  String get authTooManyAttempts;

  /// No description provided for @pinTitle.
  ///
  /// In en, this message translates to:
  /// **'Set your PIN'**
  String get pinTitle;

  /// No description provided for @pinSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose a {length}-digit PIN to secure your account'**
  String pinSubtitle(int length);

  /// No description provided for @pinConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Confirm your PIN'**
  String get pinConfirmTitle;

  /// No description provided for @pinMismatch.
  ///
  /// In en, this message translates to:
  /// **'PINs don\'t match. Try again.'**
  String get pinMismatch;

  /// No description provided for @pinWrong.
  ///
  /// In en, this message translates to:
  /// **'Incorrect PIN. {attemptsLeft} attempts left.'**
  String pinWrong(int attemptsLeft);

  /// No description provided for @enterPin.
  ///
  /// In en, this message translates to:
  /// **'Enter your PIN'**
  String get enterPin;

  /// No description provided for @biometricTitle.
  ///
  /// In en, this message translates to:
  /// **'Enable biometric unlock'**
  String get biometricTitle;

  /// No description provided for @biometricSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Use fingerprint or Face ID to unlock quickly and securely.'**
  String get biometricSubtitle;

  /// No description provided for @biometricEnable.
  ///
  /// In en, this message translates to:
  /// **'Enable biometrics'**
  String get biometricEnable;

  /// No description provided for @biometricSkip.
  ///
  /// In en, this message translates to:
  /// **'Skip for now'**
  String get biometricSkip;

  /// No description provided for @biometricPrompt.
  ///
  /// In en, this message translates to:
  /// **'Verify your identity'**
  String get biometricPrompt;

  /// No description provided for @biometricFailed.
  ///
  /// In en, this message translates to:
  /// **'Biometric authentication failed. Use your PIN.'**
  String get biometricFailed;

  /// No description provided for @verifyTitle.
  ///
  /// In en, this message translates to:
  /// **'Verify Payment'**
  String get verifyTitle;

  /// No description provided for @verifySubtitle.
  ///
  /// In en, this message translates to:
  /// **'Take or upload a photo of the customer\'s payment confirmation.'**
  String get verifySubtitle;

  /// Camera capture option label
  ///
  /// In en, this message translates to:
  /// **'Take Photo'**
  String get takePhoto;

  /// Gallery picker option label
  ///
  /// In en, this message translates to:
  /// **'Upload Image'**
  String get uploadImage;

  /// No description provided for @choosePhotoSource.
  ///
  /// In en, this message translates to:
  /// **'Add receipt photo'**
  String get choosePhotoSource;

  /// No description provided for @takePhotoDescription.
  ///
  /// In en, this message translates to:
  /// **'Capture the payment confirmation screen'**
  String get takePhotoDescription;

  /// No description provided for @uploadImageDescription.
  ///
  /// In en, this message translates to:
  /// **'Choose an existing photo from your gallery'**
  String get uploadImageDescription;

  /// No description provided for @verificationPending.
  ///
  /// In en, this message translates to:
  /// **'Verifying…'**
  String get verificationPending;

  /// No description provided for @verificationPendingDetail.
  ///
  /// In en, this message translates to:
  /// **'Checking the receipt with {bank}. This usually takes under 10 seconds.'**
  String verificationPendingDetail(String bank);

  /// No description provided for @verdictVerified.
  ///
  /// In en, this message translates to:
  /// **'VERIFIED'**
  String get verdictVerified;

  /// No description provided for @verdictFake.
  ///
  /// In en, this message translates to:
  /// **'FAKE'**
  String get verdictFake;

  /// No description provided for @verdictDuplicate.
  ///
  /// In en, this message translates to:
  /// **'DUPLICATE'**
  String get verdictDuplicate;

  /// No description provided for @verdictPending.
  ///
  /// In en, this message translates to:
  /// **'PENDING'**
  String get verdictPending;

  /// No description provided for @verdictNeedsReview.
  ///
  /// In en, this message translates to:
  /// **'REVIEW'**
  String get verdictNeedsReview;

  /// No description provided for @verdictError.
  ///
  /// In en, this message translates to:
  /// **'ERROR'**
  String get verdictError;

  /// No description provided for @verdictVerifiedMessage.
  ///
  /// In en, this message translates to:
  /// **'This receipt is genuine and verified.'**
  String get verdictVerifiedMessage;

  /// No description provided for @verdictDuplicateMessage.
  ///
  /// In en, this message translates to:
  /// **'This receipt has already been verified on {date}.'**
  String verdictDuplicateMessage(String date);

  /// No description provided for @verdictErrorMessage.
  ///
  /// In en, this message translates to:
  /// **'Could not reach {bank} at this time. Please try again.'**
  String verdictErrorMessage(String bank);

  /// No description provided for @transactionReference.
  ///
  /// In en, this message translates to:
  /// **'Transaction Reference'**
  String get transactionReference;

  /// No description provided for @transactionAmount.
  ///
  /// In en, this message translates to:
  /// **'Amount'**
  String get transactionAmount;

  /// No description provided for @transactionDate.
  ///
  /// In en, this message translates to:
  /// **'Date'**
  String get transactionDate;

  /// No description provided for @transactionBank.
  ///
  /// In en, this message translates to:
  /// **'Bank'**
  String get transactionBank;

  /// No description provided for @transactionSender.
  ///
  /// In en, this message translates to:
  /// **'Sender'**
  String get transactionSender;

  /// No description provided for @transactionReceiver.
  ///
  /// In en, this message translates to:
  /// **'Receiver'**
  String get transactionReceiver;

  /// No description provided for @transactionsTitle.
  ///
  /// In en, this message translates to:
  /// **'Transactions'**
  String get transactionsTitle;

  /// No description provided for @noTransactionsTitle.
  ///
  /// In en, this message translates to:
  /// **'No verifications yet'**
  String get noTransactionsTitle;

  /// No description provided for @noTransactionsBody.
  ///
  /// In en, this message translates to:
  /// **'Verified payments will appear here.'**
  String get noTransactionsBody;

  /// No description provided for @verifyFirst.
  ///
  /// In en, this message translates to:
  /// **'Verify a payment'**
  String get verifyFirst;

  /// No description provided for @homeTitle.
  ///
  /// In en, this message translates to:
  /// **'Home'**
  String get homeTitle;

  /// No description provided for @analyticsTitle.
  ///
  /// In en, this message translates to:
  /// **'Analytics'**
  String get analyticsTitle;

  /// No description provided for @profileTitle.
  ///
  /// In en, this message translates to:
  /// **'Profile'**
  String get profileTitle;

  /// No description provided for @settingsTitle.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settingsTitle;

  /// No description provided for @historyTitle.
  ///
  /// In en, this message translates to:
  /// **'History'**
  String get historyTitle;

  /// No description provided for @subMerchantsTitle.
  ///
  /// In en, this message translates to:
  /// **'Team'**
  String get subMerchantsTitle;

  /// No description provided for @addSubMerchant.
  ///
  /// In en, this message translates to:
  /// **'Add team member'**
  String get addSubMerchant;

  /// No description provided for @noSubMerchantsTitle.
  ///
  /// In en, this message translates to:
  /// **'No team members yet'**
  String get noSubMerchantsTitle;

  /// No description provided for @noSubMerchantsBody.
  ///
  /// In en, this message translates to:
  /// **'Add cashiers or branch staff to verify payments on your behalf.'**
  String get noSubMerchantsBody;

  /// No description provided for @creditsRemaining.
  ///
  /// In en, this message translates to:
  /// **'{count} credits remaining'**
  String creditsRemaining(int count);

  /// No description provided for @creditsLow.
  ///
  /// In en, this message translates to:
  /// **'Only {count} credits left. Renew your package.'**
  String creditsLow(int count);

  /// No description provided for @creditsEmpty.
  ///
  /// In en, this message translates to:
  /// **'Please renew your package to continue verifying receipts.'**
  String get creditsEmpty;

  /// No description provided for @creditsUnlimited.
  ///
  /// In en, this message translates to:
  /// **'Unlimited'**
  String get creditsUnlimited;

  /// No description provided for @renewPackage.
  ///
  /// In en, this message translates to:
  /// **'Renew package'**
  String get renewPackage;

  /// No description provided for @billingTitle.
  ///
  /// In en, this message translates to:
  /// **'Subscription'**
  String get billingTitle;

  /// No description provided for @billingCurrentPlan.
  ///
  /// In en, this message translates to:
  /// **'Current plan'**
  String get billingCurrentPlan;

  /// No description provided for @billingPaymentInstructions.
  ///
  /// In en, this message translates to:
  /// **'Transfer {amount} to the account below, then upload your payment screenshot.'**
  String billingPaymentInstructions(String amount);

  /// No description provided for @billingUploadProof.
  ///
  /// In en, this message translates to:
  /// **'Upload payment proof'**
  String get billingUploadProof;

  /// No description provided for @billingVerifying.
  ///
  /// In en, this message translates to:
  /// **'Verifying your payment…'**
  String get billingVerifying;

  /// No description provided for @billingSuccess.
  ///
  /// In en, this message translates to:
  /// **'Payment verified. Your plan is now active.'**
  String get billingSuccess;

  /// No description provided for @billingFailed.
  ///
  /// In en, this message translates to:
  /// **'Payment could not be verified. Please contact support.'**
  String get billingFailed;

  /// No description provided for @billingNeedsReview.
  ///
  /// In en, this message translates to:
  /// **'Your payment is under review. We\'ll notify you shortly.'**
  String get billingNeedsReview;

  /// No description provided for @planFree.
  ///
  /// In en, this message translates to:
  /// **'Free'**
  String get planFree;

  /// No description provided for @planPremium.
  ///
  /// In en, this message translates to:
  /// **'Premium'**
  String get planPremium;

  /// No description provided for @planBusiness.
  ///
  /// In en, this message translates to:
  /// **'Business'**
  String get planBusiness;

  /// No description provided for @planBusinessPro.
  ///
  /// In en, this message translates to:
  /// **'Business Pro'**
  String get planBusinessPro;

  /// No description provided for @planApiIntegration.
  ///
  /// In en, this message translates to:
  /// **'API Integration'**
  String get planApiIntegration;

  /// No description provided for @planVerificationsPerMonth.
  ///
  /// In en, this message translates to:
  /// **'{count} verifications / month'**
  String planVerificationsPerMonth(int count);

  /// No description provided for @planUnlimitedVerifications.
  ///
  /// In en, this message translates to:
  /// **'Unlimited verifications'**
  String get planUnlimitedVerifications;

  /// No description provided for @notificationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get notificationsTitle;

  /// No description provided for @noNotificationsTitle.
  ///
  /// In en, this message translates to:
  /// **'All caught up'**
  String get noNotificationsTitle;

  /// No description provided for @noNotificationsBody.
  ///
  /// In en, this message translates to:
  /// **'You have no new notifications.'**
  String get noNotificationsBody;

  /// No description provided for @logoutLabel.
  ///
  /// In en, this message translates to:
  /// **'Log out'**
  String get logoutLabel;

  /// No description provided for @logoutConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Log out?'**
  String get logoutConfirmTitle;

  /// No description provided for @logoutConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'You will need to verify your identity to log back in.'**
  String get logoutConfirmBody;

  /// No description provided for @deviceThisDevice.
  ///
  /// In en, this message translates to:
  /// **'This device'**
  String get deviceThisDevice;

  /// No description provided for @deviceRevoke.
  ///
  /// In en, this message translates to:
  /// **'Remove device'**
  String get deviceRevoke;

  /// No description provided for @deviceRevokeConfirm.
  ///
  /// In en, this message translates to:
  /// **'Remove this device? You will need to re-authenticate on it.'**
  String get deviceRevokeConfirm;

  /// No description provided for @businessName.
  ///
  /// In en, this message translates to:
  /// **'Business name'**
  String get businessName;

  /// No description provided for @businessType.
  ///
  /// In en, this message translates to:
  /// **'Business type'**
  String get businessType;

  /// No description provided for @onboardingMerchantTitle.
  ///
  /// In en, this message translates to:
  /// **'Let\'s set up your business'**
  String get onboardingMerchantTitle;

  /// No description provided for @onboardingMerchantSubtitle.
  ///
  /// In en, this message translates to:
  /// **'We\'ll use this to personalize your Yene Verify experience'**
  String get onboardingMerchantSubtitle;

  /// No description provided for @businessNameHint.
  ///
  /// In en, this message translates to:
  /// **'e.g., Selam Coffee, Addis Electronics'**
  String get businessNameHint;

  /// No description provided for @businessNameRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter your business name'**
  String get businessNameRequired;

  /// No description provided for @businessNameTooShort.
  ///
  /// In en, this message translates to:
  /// **'Business name must be at least 2 characters'**
  String get businessNameTooShort;

  /// No description provided for @businessNameTooLong.
  ///
  /// In en, this message translates to:
  /// **'Business name must be 80 characters or less'**
  String get businessNameTooLong;

  /// No description provided for @addMoreDetails.
  ///
  /// In en, this message translates to:
  /// **'Add more details'**
  String get addMoreDetails;

  /// No description provided for @businessTypeCafe.
  ///
  /// In en, this message translates to:
  /// **'Cafe'**
  String get businessTypeCafe;

  /// No description provided for @businessTypeRestaurant.
  ///
  /// In en, this message translates to:
  /// **'Restaurant'**
  String get businessTypeRestaurant;

  /// No description provided for @businessTypeRetail.
  ///
  /// In en, this message translates to:
  /// **'Retail'**
  String get businessTypeRetail;

  /// No description provided for @businessTypeServices.
  ///
  /// In en, this message translates to:
  /// **'Services'**
  String get businessTypeServices;

  /// No description provided for @businessTypeOther.
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get businessTypeOther;

  /// No description provided for @tinLabel.
  ///
  /// In en, this message translates to:
  /// **'TIN (Tax ID)'**
  String get tinLabel;

  /// No description provided for @addressLabel.
  ///
  /// In en, this message translates to:
  /// **'Address'**
  String get addressLabel;

  /// No description provided for @cityLabel.
  ///
  /// In en, this message translates to:
  /// **'City'**
  String get cityLabel;

  /// No description provided for @createBusiness.
  ///
  /// In en, this message translates to:
  /// **'Create business'**
  String get createBusiness;

  /// No description provided for @onboardingSuccessTitle.
  ///
  /// In en, this message translates to:
  /// **'You\'re all set'**
  String get onboardingSuccessTitle;

  /// No description provided for @onboardingSuccessSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your business {businessName} is now on Yene Verify.'**
  String onboardingSuccessSubtitle(String businessName);

  /// No description provided for @inviteTitle.
  ///
  /// In en, this message translates to:
  /// **'You\'re invited'**
  String get inviteTitle;

  /// No description provided for @inviteBody.
  ///
  /// In en, this message translates to:
  /// **'{merchantName} invited you to join their team'**
  String inviteBody(String merchantName);

  /// No description provided for @inviteBranch.
  ///
  /// In en, this message translates to:
  /// **'Branch: {branchLabel}'**
  String inviteBranch(String branchLabel);

  /// No description provided for @inviteAbility.
  ///
  /// In en, this message translates to:
  /// **'You\'ll be able to verify payments for this business.'**
  String get inviteAbility;

  /// No description provided for @inviteCodeLabel.
  ///
  /// In en, this message translates to:
  /// **'Enter the code from your SMS'**
  String get inviteCodeLabel;

  /// No description provided for @inviteCodeHint.
  ///
  /// In en, this message translates to:
  /// **'Paste your invite code'**
  String get inviteCodeHint;

  /// No description provided for @acceptInvite.
  ///
  /// In en, this message translates to:
  /// **'Accept invite'**
  String get acceptInvite;

  /// No description provided for @declineInvite.
  ///
  /// In en, this message translates to:
  /// **'Decline'**
  String get declineInvite;

  /// No description provided for @declineInviteConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Decline this invite?'**
  String get declineInviteConfirmTitle;

  /// No description provided for @declineInviteConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'You\'ll need a new invite to join {merchantName}.'**
  String declineInviteConfirmBody(String merchantName);

  /// No description provided for @inviteExpired.
  ///
  /// In en, this message translates to:
  /// **'This invite has expired. Ask {merchantName} for a new one.'**
  String inviteExpired(String merchantName);

  /// No description provided for @inviteConsumed.
  ///
  /// In en, this message translates to:
  /// **'This invite was already used.'**
  String get inviteConsumed;

  /// No description provided for @inviteInvalid.
  ///
  /// In en, this message translates to:
  /// **'That code doesn\'t match. Check the SMS.'**
  String get inviteInvalid;

  /// No description provided for @fullName.
  ///
  /// In en, this message translates to:
  /// **'Full name'**
  String get fullName;

  /// No description provided for @language.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get language;

  /// No description provided for @languageEnglish.
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get languageEnglish;

  /// No description provided for @languageAmharic.
  ///
  /// In en, this message translates to:
  /// **'አማርኛ'**
  String get languageAmharic;

  /// No description provided for @darkMode.
  ///
  /// In en, this message translates to:
  /// **'Dark mode'**
  String get darkMode;

  /// No description provided for @appVersion.
  ///
  /// In en, this message translates to:
  /// **'Version {version}'**
  String appVersion(String version);

  /// No description provided for @copyReference.
  ///
  /// In en, this message translates to:
  /// **'Copy reference'**
  String get copyReference;

  /// No description provided for @copied.
  ///
  /// In en, this message translates to:
  /// **'Copied!'**
  String get copied;

  /// No description provided for @shareLabel.
  ///
  /// In en, this message translates to:
  /// **'Share'**
  String get shareLabel;

  /// No description provided for @exportLabel.
  ///
  /// In en, this message translates to:
  /// **'Export'**
  String get exportLabel;

  /// No description provided for @filterLabel.
  ///
  /// In en, this message translates to:
  /// **'Filter'**
  String get filterLabel;

  /// No description provided for @searchLabel.
  ///
  /// In en, this message translates to:
  /// **'Search'**
  String get searchLabel;

  /// No description provided for @searchHint.
  ///
  /// In en, this message translates to:
  /// **'Search transactions…'**
  String get searchHint;

  /// No description provided for @noSearchResults.
  ///
  /// In en, this message translates to:
  /// **'No results for \"{query}\"'**
  String noSearchResults(String query);

  /// No description provided for @dateRangeLabel.
  ///
  /// In en, this message translates to:
  /// **'Date range'**
  String get dateRangeLabel;

  /// No description provided for @bankLabel.
  ///
  /// In en, this message translates to:
  /// **'Bank'**
  String get bankLabel;

  /// No description provided for @allBanks.
  ///
  /// In en, this message translates to:
  /// **'All banks'**
  String get allBanks;

  /// No description provided for @bankCbe.
  ///
  /// In en, this message translates to:
  /// **'Commercial Bank of Ethiopia'**
  String get bankCbe;

  /// No description provided for @bankTelebirr.
  ///
  /// In en, this message translates to:
  /// **'Telebirr'**
  String get bankTelebirr;

  /// No description provided for @bankAwash.
  ///
  /// In en, this message translates to:
  /// **'Awash Bank'**
  String get bankAwash;

  /// No description provided for @bankDashen.
  ///
  /// In en, this message translates to:
  /// **'Dashen Bank'**
  String get bankDashen;

  /// No description provided for @bankAbyssinia.
  ///
  /// In en, this message translates to:
  /// **'Bank of Abyssinia'**
  String get bankAbyssinia;

  /// No description provided for @bankMpesa.
  ///
  /// In en, this message translates to:
  /// **'M-Pesa'**
  String get bankMpesa;

  /// No description provided for @bankZemen.
  ///
  /// In en, this message translates to:
  /// **'Zemen Bank'**
  String get bankZemen;

  /// No description provided for @insightsTitle.
  ///
  /// In en, this message translates to:
  /// **'Insights'**
  String get insightsTitle;

  /// No description provided for @insightBestProducts.
  ///
  /// In en, this message translates to:
  /// **'Best selling products'**
  String get insightBestProducts;

  /// No description provided for @insightPeakHours.
  ///
  /// In en, this message translates to:
  /// **'Peak hours'**
  String get insightPeakHours;

  /// No description provided for @insightBestDays.
  ///
  /// In en, this message translates to:
  /// **'Best days'**
  String get insightBestDays;

  /// No description provided for @insightTrend.
  ///
  /// In en, this message translates to:
  /// **'Trend'**
  String get insightTrend;

  /// No description provided for @insightRecommendations.
  ///
  /// In en, this message translates to:
  /// **'Recommendations'**
  String get insightRecommendations;

  /// No description provided for @insightAnomalies.
  ///
  /// In en, this message translates to:
  /// **'Anomalies'**
  String get insightAnomalies;

  /// No description provided for @noInsightsTitle.
  ///
  /// In en, this message translates to:
  /// **'Not enough data yet'**
  String get noInsightsTitle;

  /// No description provided for @noInsightsBody.
  ///
  /// In en, this message translates to:
  /// **'Complete more verifications to unlock insights.'**
  String get noInsightsBody;

  /// No description provided for @insightsTabOverview.
  ///
  /// In en, this message translates to:
  /// **'Overview'**
  String get insightsTabOverview;

  /// No description provided for @insightsTabTrends.
  ///
  /// In en, this message translates to:
  /// **'Trends'**
  String get insightsTabTrends;

  /// No description provided for @insightsTabProducts.
  ///
  /// In en, this message translates to:
  /// **'Products'**
  String get insightsTabProducts;

  /// No description provided for @insightsTabTips.
  ///
  /// In en, this message translates to:
  /// **'Tips'**
  String get insightsTabTips;

  /// No description provided for @insightsMerchantOnlyTitle.
  ///
  /// In en, this message translates to:
  /// **'Insights are for business owners'**
  String get insightsMerchantOnlyTitle;

  /// No description provided for @insightsMerchantOnlyBody.
  ///
  /// In en, this message translates to:
  /// **'Use the business owner account to see sales analytics.'**
  String get insightsMerchantOnlyBody;

  /// No description provided for @insightsVerifications.
  ///
  /// In en, this message translates to:
  /// **'Verifications'**
  String get insightsVerifications;

  /// No description provided for @insightsTotalAmount.
  ///
  /// In en, this message translates to:
  /// **'Total amount'**
  String get insightsTotalAmount;

  /// No description provided for @insightsAvgTransaction.
  ///
  /// In en, this message translates to:
  /// **'Avg / tx'**
  String get insightsAvgTransaction;

  /// No description provided for @insightsSenders.
  ///
  /// In en, this message translates to:
  /// **'Senders'**
  String get insightsSenders;

  /// No description provided for @insightsCurrentPeriod.
  ///
  /// In en, this message translates to:
  /// **'This period'**
  String get insightsCurrentPeriod;

  /// No description provided for @insightsPreviousPeriod.
  ///
  /// In en, this message translates to:
  /// **'Previous period'**
  String get insightsPreviousPeriod;

  /// No description provided for @insightsTopProducts.
  ///
  /// In en, this message translates to:
  /// **'Top products'**
  String get insightsTopProducts;

  /// No description provided for @insightsProductsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Ranked by verified amount'**
  String get insightsProductsSubtitle;

  /// No description provided for @insightsProductsEmpty.
  ///
  /// In en, this message translates to:
  /// **'No product data yet'**
  String get insightsProductsEmpty;

  /// No description provided for @insightsUnlabeledProduct.
  ///
  /// In en, this message translates to:
  /// **'Unlabelled'**
  String get insightsUnlabeledProduct;

  /// No description provided for @insightsVerificationCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No verifications} =1{1 verification} other{{count} verifications}}'**
  String insightsVerificationCount(int count);

  /// No description provided for @insightsShare.
  ///
  /// In en, this message translates to:
  /// **'{percent}% of total'**
  String insightsShare(String percent);

  /// No description provided for @insightsBestMonths.
  ///
  /// In en, this message translates to:
  /// **'Best months'**
  String get insightsBestMonths;

  /// No description provided for @insightsTopHour.
  ///
  /// In en, this message translates to:
  /// **'Busiest hour: {hour}:00'**
  String insightsTopHour(int hour);

  /// No description provided for @insightsPeakHoursSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Verified volume by hour'**
  String get insightsPeakHoursSubtitle;

  /// No description provided for @insightsBestDaysSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Verified volume by weekday'**
  String get insightsBestDaysSubtitle;

  /// No description provided for @insightsAnomaliesEmpty.
  ///
  /// In en, this message translates to:
  /// **'No unusual activity detected.'**
  String get insightsAnomaliesEmpty;

  /// No description provided for @insightsRecommendationsEmpty.
  ///
  /// In en, this message translates to:
  /// **'No recommendations right now.'**
  String get insightsRecommendationsEmpty;

  /// No description provided for @insightsAnomalySpike.
  ///
  /// In en, this message translates to:
  /// **'Unusual spike'**
  String get insightsAnomalySpike;

  /// No description provided for @insightsAnomalyDrop.
  ///
  /// In en, this message translates to:
  /// **'Unusual drop'**
  String get insightsAnomalyDrop;

  /// No description provided for @insightsAnomalyZScore.
  ///
  /// In en, this message translates to:
  /// **'Z-score {score}'**
  String insightsAnomalyZScore(String score);

  /// No description provided for @trendUp.
  ///
  /// In en, this message translates to:
  /// **'+{percent}% vs last {period}'**
  String trendUp(String percent, String period);

  /// No description provided for @trendDown.
  ///
  /// In en, this message translates to:
  /// **'-{percent}% vs last {period}'**
  String trendDown(String percent, String period);

  /// No description provided for @periodWeek.
  ///
  /// In en, this message translates to:
  /// **'week'**
  String get periodWeek;

  /// No description provided for @periodMonth.
  ///
  /// In en, this message translates to:
  /// **'month'**
  String get periodMonth;

  /// No description provided for @auditLogTitle.
  ///
  /// In en, this message translates to:
  /// **'Audit log'**
  String get auditLogTitle;

  /// No description provided for @permissionCameraTitle.
  ///
  /// In en, this message translates to:
  /// **'Camera access needed'**
  String get permissionCameraTitle;

  /// No description provided for @permissionCameraBody.
  ///
  /// In en, this message translates to:
  /// **'Yene Verify needs camera access to capture payment screenshots.'**
  String get permissionCameraBody;

  /// No description provided for @permissionGalleryTitle.
  ///
  /// In en, this message translates to:
  /// **'Photo library access needed'**
  String get permissionGalleryTitle;

  /// No description provided for @permissionGalleryBody.
  ///
  /// In en, this message translates to:
  /// **'Yene Verify needs photo library access to upload payment screenshots.'**
  String get permissionGalleryBody;

  /// No description provided for @permissionOpenSettings.
  ///
  /// In en, this message translates to:
  /// **'Open settings'**
  String get permissionOpenSettings;

  /// No description provided for @onboardingStep1Title.
  ///
  /// In en, this message translates to:
  /// **'Verify payments instantly'**
  String get onboardingStep1Title;

  /// No description provided for @onboardingStep1Body.
  ///
  /// In en, this message translates to:
  /// **'Take a photo of any Ethiopian bank receipt and get a verified result in under 10 seconds.'**
  String get onboardingStep1Body;

  /// No description provided for @onboardingStep2Title.
  ///
  /// In en, this message translates to:
  /// **'Stop payment fraud'**
  String get onboardingStep2Title;

  /// No description provided for @onboardingStep2Body.
  ///
  /// In en, this message translates to:
  /// **'Duplicate receipt detection protects your business from the same receipt being used twice.'**
  String get onboardingStep2Body;

  /// No description provided for @onboardingStep3Title.
  ///
  /// In en, this message translates to:
  /// **'Grow with insights'**
  String get onboardingStep3Title;

  /// No description provided for @onboardingStep3Body.
  ///
  /// In en, this message translates to:
  /// **'Understand your peak hours, best products, and sales trends — all from your verified transactions.'**
  String get onboardingStep3Body;

  /// No description provided for @getStarted.
  ///
  /// In en, this message translates to:
  /// **'Get started'**
  String get getStarted;

  /// No description provided for @learnMoreLabel.
  ///
  /// In en, this message translates to:
  /// **'Learn more'**
  String get learnMoreLabel;

  /// Step 20 placeholder snackbar
  ///
  /// In en, this message translates to:
  /// **'Auth flow — coming Step 21'**
  String get authComingSoon;

  /// Step 20 debug link to the design-system showcase
  ///
  /// In en, this message translates to:
  /// **'Debug: Design System'**
  String get debugDesignSystem;

  /// Verify screen heading
  ///
  /// In en, this message translates to:
  /// **'Verify a payment'**
  String get verifyHeading;

  /// No description provided for @verifyHeadingSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Upload or photograph the customer\'s bank confirmation to verify it in seconds.'**
  String get verifyHeadingSubtitle;

  /// No description provided for @takePhotoCardSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Use your camera to capture the receipt'**
  String get takePhotoCardSubtitle;

  /// No description provided for @uploadImageCardSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose a screenshot from your gallery'**
  String get uploadImageCardSubtitle;

  /// Credits info card on the verify screen
  ///
  /// In en, this message translates to:
  /// **'You have {count} verifications remaining.'**
  String verificationsRemaining(int count);

  /// No description provided for @unlimitedVerifications.
  ///
  /// In en, this message translates to:
  /// **'Unlimited verifications'**
  String get unlimitedVerifications;

  /// No description provided for @preparingImage.
  ///
  /// In en, this message translates to:
  /// **'Preparing image…'**
  String get preparingImage;

  /// No description provided for @uploadingPercent.
  ///
  /// In en, this message translates to:
  /// **'Uploading… {percent}%'**
  String uploadingPercent(int percent);

  /// No description provided for @verifyTakesSeconds.
  ///
  /// In en, this message translates to:
  /// **'This takes a few seconds…'**
  String get verifyTakesSeconds;

  /// No description provided for @verifyStillWorking.
  ///
  /// In en, this message translates to:
  /// **'Still verifying…'**
  String get verifyStillWorking;

  /// No description provided for @verifyPendingBody.
  ///
  /// In en, this message translates to:
  /// **'Still verifying — this can take up to a minute for some banks.'**
  String get verifyPendingBody;

  /// No description provided for @refreshNow.
  ///
  /// In en, this message translates to:
  /// **'Refresh now'**
  String get refreshNow;

  /// No description provided for @checkTransactions.
  ///
  /// In en, this message translates to:
  /// **'Check transactions'**
  String get checkTransactions;

  /// No description provided for @verifyTooLong.
  ///
  /// In en, this message translates to:
  /// **'Verification is taking too long. Check back in a minute.'**
  String get verifyTooLong;

  /// No description provided for @errorImageTooLarge.
  ///
  /// In en, this message translates to:
  /// **'Image too large. Try a smaller screenshot.'**
  String get errorImageTooLarge;

  /// No description provided for @errorInvalidImageType.
  ///
  /// In en, this message translates to:
  /// **'Invalid image format. Use JPEG or PNG.'**
  String get errorInvalidImageType;

  /// No description provided for @errorUploadMismatch.
  ///
  /// In en, this message translates to:
  /// **'Upload verification failed. Try again.'**
  String get errorUploadMismatch;

  /// No description provided for @errorUploadIncomplete.
  ///
  /// In en, this message translates to:
  /// **'Upload didn\'t complete. Check your connection.'**
  String get errorUploadIncomplete;

  /// No description provided for @errorCreditsExhausted.
  ///
  /// In en, this message translates to:
  /// **'You\'re out of credits. Top up to continue.'**
  String get errorCreditsExhausted;

  /// No description provided for @errorBankNotDetected.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t identify the bank in this receipt. Try a clearer photo.'**
  String get errorBankNotDetected;

  /// No description provided for @cameraNotAvailable.
  ///
  /// In en, this message translates to:
  /// **'Camera not available. Use Upload image instead.'**
  String get cameraNotAvailable;

  /// No description provided for @cameraAccessNeeded.
  ///
  /// In en, this message translates to:
  /// **'Camera access needed'**
  String get cameraAccessNeeded;

  /// No description provided for @cameraAccessBody.
  ///
  /// In en, this message translates to:
  /// **'Allow camera access in your system settings to photograph receipts.'**
  String get cameraAccessBody;

  /// No description provided for @photoAccessNeeded.
  ///
  /// In en, this message translates to:
  /// **'Photo access needed'**
  String get photoAccessNeeded;

  /// No description provided for @photoAccessBody.
  ///
  /// In en, this message translates to:
  /// **'Allow photo access in your system settings to pick a receipt image.'**
  String get photoAccessBody;

  /// No description provided for @openSettings.
  ///
  /// In en, this message translates to:
  /// **'Open settings'**
  String get openSettings;

  /// No description provided for @usePhoto.
  ///
  /// In en, this message translates to:
  /// **'Use photo'**
  String get usePhoto;

  /// No description provided for @retakePhoto.
  ///
  /// In en, this message translates to:
  /// **'Retake'**
  String get retakePhoto;

  /// No description provided for @switchCamera.
  ///
  /// In en, this message translates to:
  /// **'Switch camera'**
  String get switchCamera;

  /// No description provided for @toggleFlash.
  ///
  /// In en, this message translates to:
  /// **'Toggle flash'**
  String get toggleFlash;

  /// No description provided for @galleryUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t open your gallery. Try again.'**
  String get galleryUnavailable;

  /// No description provided for @verdictTitle.
  ///
  /// In en, this message translates to:
  /// **'Verification result'**
  String get verdictTitle;

  /// No description provided for @backToVerify.
  ///
  /// In en, this message translates to:
  /// **'Back to verify'**
  String get backToVerify;

  /// No description provided for @verdictPlaceholderNote.
  ///
  /// In en, this message translates to:
  /// **'Receipt preview, share, and retry arrive in Part 2.'**
  String get verdictPlaceholderNote;

  /// No description provided for @statusPending.
  ///
  /// In en, this message translates to:
  /// **'Pending'**
  String get statusPending;

  /// No description provided for @statusVerified.
  ///
  /// In en, this message translates to:
  /// **'Verified'**
  String get statusVerified;

  /// No description provided for @statusFake.
  ///
  /// In en, this message translates to:
  /// **'Fake'**
  String get statusFake;

  /// No description provided for @statusDuplicate.
  ///
  /// In en, this message translates to:
  /// **'Duplicate'**
  String get statusDuplicate;

  /// No description provided for @statusNeedsReview.
  ///
  /// In en, this message translates to:
  /// **'Needs review'**
  String get statusNeedsReview;

  /// No description provided for @statusError.
  ///
  /// In en, this message translates to:
  /// **'Error'**
  String get statusError;

  /// No description provided for @viewPlans.
  ///
  /// In en, this message translates to:
  /// **'View plans'**
  String get viewPlans;

  /// No description provided for @verdictVerifiedLabel.
  ///
  /// In en, this message translates to:
  /// **'Payment Verified.'**
  String get verdictVerifiedLabel;

  /// No description provided for @verdictFakeLabel.
  ///
  /// In en, this message translates to:
  /// **'Fake Receipt.'**
  String get verdictFakeLabel;

  /// No description provided for @verdictDuplicateLabel.
  ///
  /// In en, this message translates to:
  /// **'Already verified'**
  String get verdictDuplicateLabel;

  /// No description provided for @verdictReviewLabel.
  ///
  /// In en, this message translates to:
  /// **'Under review'**
  String get verdictReviewLabel;

  /// No description provided for @verdictErrorLabel.
  ///
  /// In en, this message translates to:
  /// **'Verification failed'**
  String get verdictErrorLabel;

  /// No description provided for @verdictVerifiedSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Paid by {name}'**
  String verdictVerifiedSubtitle(String name);

  /// No description provided for @verdictFakeSubtitle.
  ///
  /// In en, this message translates to:
  /// **'This receipt was not found on the bank\'s server.'**
  String get verdictFakeSubtitle;

  /// No description provided for @verdictFakeMessage.
  ///
  /// In en, this message translates to:
  /// **'The bank confirms this reference does not exist.'**
  String get verdictFakeMessage;

  /// No description provided for @verdictTryAgainTitle.
  ///
  /// In en, this message translates to:
  /// **'Verification Delayed.'**
  String get verdictTryAgainTitle;

  /// No description provided for @verdictTryAgainMessage.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t reach the bank clearly. This is not a judgment on your customer. Please try again.'**
  String get verdictTryAgainMessage;

  /// No description provided for @verdictDuplicateSubtitle.
  ///
  /// In en, this message translates to:
  /// **'This receipt was already verified on {date}.'**
  String verdictDuplicateSubtitle(String date);

  /// No description provided for @verdictReviewSubtitle.
  ///
  /// In en, this message translates to:
  /// **'A team member will review this receipt within 24 hours.'**
  String get verdictReviewSubtitle;

  /// No description provided for @verdictReviewSupplementarySubtitle.
  ///
  /// In en, this message translates to:
  /// **'We need a clearer photo of this receipt to finish verifying it.'**
  String get verdictReviewSupplementarySubtitle;

  /// No description provided for @verdictReviewFixTitle.
  ///
  /// In en, this message translates to:
  /// **'Retake the receipt'**
  String get verdictReviewFixTitle;

  /// No description provided for @verdictReviewRetakeHint.
  ///
  /// In en, this message translates to:
  /// **'Keep the whole receipt in frame, flat and evenly lit.'**
  String get verdictReviewRetakeHint;

  /// No description provided for @verdictBankLabel.
  ///
  /// In en, this message translates to:
  /// **'Bank'**
  String get verdictBankLabel;

  /// No description provided for @verdictReferenceLabel.
  ///
  /// In en, this message translates to:
  /// **'Reference'**
  String get verdictReferenceLabel;

  /// No description provided for @verdictSenderLabel.
  ///
  /// In en, this message translates to:
  /// **'Sender'**
  String get verdictSenderLabel;

  /// No description provided for @verdictReceiverLabel.
  ///
  /// In en, this message translates to:
  /// **'Receiver'**
  String get verdictReceiverLabel;

  /// No description provided for @verdictPaidAtLabel.
  ///
  /// In en, this message translates to:
  /// **'Paid at'**
  String get verdictPaidAtLabel;

  /// No description provided for @verdictVerifiedAtLabel.
  ///
  /// In en, this message translates to:
  /// **'Verified at'**
  String get verdictVerifiedAtLabel;

  /// No description provided for @verdictDurationLabel.
  ///
  /// In en, this message translates to:
  /// **'Duration'**
  String get verdictDurationLabel;

  /// No description provided for @verdictFirstVerifiedLabel.
  ///
  /// In en, this message translates to:
  /// **'First verified'**
  String get verdictFirstVerifiedLabel;

  /// No description provided for @verdictFirstVerifiedHint.
  ///
  /// In en, this message translates to:
  /// **'Tap to see the original receipt.'**
  String get verdictFirstVerifiedHint;

  /// No description provided for @verdictDurationSeconds.
  ///
  /// In en, this message translates to:
  /// **'{seconds} seconds'**
  String verdictDurationSeconds(String seconds);

  /// No description provided for @verdictDoneButton.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get verdictDoneButton;

  /// No description provided for @verdictTryAgainButton.
  ///
  /// In en, this message translates to:
  /// **'Try Again'**
  String get verdictTryAgainButton;

  /// No description provided for @verdictReportButton.
  ///
  /// In en, this message translates to:
  /// **'Report a problem'**
  String get verdictReportButton;

  /// No description provided for @verdictViewOriginalButton.
  ///
  /// In en, this message translates to:
  /// **'View original'**
  String get verdictViewOriginalButton;

  /// No description provided for @verdictViewReceiptButton.
  ///
  /// In en, this message translates to:
  /// **'View receipt'**
  String get verdictViewReceiptButton;

  /// No description provided for @verdictCopySuccess.
  ///
  /// In en, this message translates to:
  /// **'Reference copied'**
  String get verdictCopySuccess;

  /// No description provided for @verdictStillVerifying.
  ///
  /// In en, this message translates to:
  /// **'Still verifying…'**
  String get verdictStillVerifying;

  /// No description provided for @verdictReportTitle.
  ///
  /// In en, this message translates to:
  /// **'Report a problem'**
  String get verdictReportTitle;

  /// No description provided for @verdictReportBody.
  ///
  /// In en, this message translates to:
  /// **'Tell us what is wrong with this verification. Our team will review it.'**
  String get verdictReportBody;

  /// No description provided for @verdictReportReasonHint.
  ///
  /// In en, this message translates to:
  /// **'What is wrong?'**
  String get verdictReportReasonHint;

  /// No description provided for @verdictReportReasonRequired.
  ///
  /// In en, this message translates to:
  /// **'Tell us what is wrong before submitting.'**
  String get verdictReportReasonRequired;

  /// No description provided for @verdictReportSubmitButton.
  ///
  /// In en, this message translates to:
  /// **'Submit report'**
  String get verdictReportSubmitButton;

  /// No description provided for @verdictReportSubmitted.
  ///
  /// In en, this message translates to:
  /// **'Report submitted. We will look into it.'**
  String get verdictReportSubmitted;

  /// No description provided for @verdictCancelButton.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get verdictCancelButton;

  /// No description provided for @verdictReviewNotificationInfo.
  ///
  /// In en, this message translates to:
  /// **'You will be notified when the review is complete.'**
  String get verdictReviewNotificationInfo;

  /// No description provided for @verdictReceiptUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Receipt image unavailable'**
  String get verdictReceiptUnavailable;

  /// No description provided for @verdictReceiptRetry.
  ///
  /// In en, this message translates to:
  /// **'Reload image'**
  String get verdictReceiptRetry;

  /// No description provided for @verdictOriginalUnavailable.
  ///
  /// In en, this message translates to:
  /// **'This receipt belongs to another business.'**
  String get verdictOriginalUnavailable;

  /// No description provided for @verdictErrorBankNotDetected.
  ///
  /// In en, this message translates to:
  /// **'We could not identify the bank on this receipt. Try a clearer photo.'**
  String get verdictErrorBankNotDetected;

  /// No description provided for @verdictErrorBankTimeout.
  ///
  /// In en, this message translates to:
  /// **'The bank\'s server is slow right now. Try again.'**
  String get verdictErrorBankTimeout;

  /// No description provided for @verdictErrorBankUnavailable.
  ///
  /// In en, this message translates to:
  /// **'The bank is unavailable right now. Try again later.'**
  String get verdictErrorBankUnavailable;

  /// No description provided for @verdictErrorOcrEmpty.
  ///
  /// In en, this message translates to:
  /// **'We could not read this receipt. Try a clearer photo.'**
  String get verdictErrorOcrEmpty;

  /// No description provided for @verdictErrorDefault.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Try again.'**
  String get verdictErrorDefault;

  /// No description provided for @verdictConfigureAccount.
  ///
  /// In en, this message translates to:
  /// **'Configure now'**
  String get verdictConfigureAccount;

  /// No description provided for @verdictConfigureAccountTitle.
  ///
  /// In en, this message translates to:
  /// **'Add your bank account details'**
  String get verdictConfigureAccountTitle;

  /// No description provided for @navHome.
  ///
  /// In en, this message translates to:
  /// **'Home'**
  String get navHome;

  /// No description provided for @navVerify.
  ///
  /// In en, this message translates to:
  /// **'Verify'**
  String get navVerify;

  /// No description provided for @navTransactions.
  ///
  /// In en, this message translates to:
  /// **'Transactions'**
  String get navTransactions;

  /// No description provided for @navInsights.
  ///
  /// In en, this message translates to:
  /// **'Insights'**
  String get navInsights;

  /// No description provided for @navProfile.
  ///
  /// In en, this message translates to:
  /// **'Profile'**
  String get navProfile;

  /// No description provided for @greetingMorning.
  ///
  /// In en, this message translates to:
  /// **'Good morning, {name}'**
  String greetingMorning(String name);

  /// No description provided for @greetingAfternoon.
  ///
  /// In en, this message translates to:
  /// **'Good afternoon, {name}'**
  String greetingAfternoon(String name);

  /// No description provided for @greetingEvening.
  ///
  /// In en, this message translates to:
  /// **'Good evening, {name}'**
  String greetingEvening(String name);

  /// No description provided for @dashboardWelcomeBack.
  ///
  /// In en, this message translates to:
  /// **'Welcome back'**
  String get dashboardWelcomeBack;

  /// No description provided for @dashboardBusinessFallback.
  ///
  /// In en, this message translates to:
  /// **'Your business'**
  String get dashboardBusinessFallback;

  /// No description provided for @dashboardCreditsLeft.
  ///
  /// In en, this message translates to:
  /// **'{count} verifications left'**
  String dashboardCreditsLeft(int count);

  /// No description provided for @dashboardUnlimited.
  ///
  /// In en, this message translates to:
  /// **'Unlimited verifications'**
  String get dashboardUnlimited;

  /// No description provided for @dashboardTopUp.
  ///
  /// In en, this message translates to:
  /// **'Top up'**
  String get dashboardTopUp;

  /// No description provided for @dashboardThisMonth.
  ///
  /// In en, this message translates to:
  /// **'This month'**
  String get dashboardThisMonth;

  /// No description provided for @dashboardVerifications.
  ///
  /// In en, this message translates to:
  /// **'Verifications'**
  String get dashboardVerifications;

  /// No description provided for @dashboardRange7.
  ///
  /// In en, this message translates to:
  /// **'Last 7 days'**
  String get dashboardRange7;

  /// No description provided for @dashboardRange30.
  ///
  /// In en, this message translates to:
  /// **'Last 30 days'**
  String get dashboardRange30;

  /// No description provided for @dashboardRange90.
  ///
  /// In en, this message translates to:
  /// **'Last 90 days'**
  String get dashboardRange90;

  /// No description provided for @dashboardRange365.
  ///
  /// In en, this message translates to:
  /// **'Last 12 months'**
  String get dashboardRange365;

  /// No description provided for @dashboardQuickVerifyTitle.
  ///
  /// In en, this message translates to:
  /// **'Verify a payment'**
  String get dashboardQuickVerifyTitle;

  /// No description provided for @dashboardQuickVerifyBody.
  ///
  /// In en, this message translates to:
  /// **'Scan a bank receipt'**
  String get dashboardQuickVerifyBody;

  /// No description provided for @dashboardQuickHistoryTitle.
  ///
  /// In en, this message translates to:
  /// **'Transactions'**
  String get dashboardQuickHistoryTitle;

  /// No description provided for @dashboardQuickHistoryBody.
  ///
  /// In en, this message translates to:
  /// **'Every verification in one place'**
  String get dashboardQuickHistoryBody;

  /// No description provided for @dashboardRecentTitle.
  ///
  /// In en, this message translates to:
  /// **'Recent activity'**
  String get dashboardRecentTitle;

  /// No description provided for @dashboardSeeAll.
  ///
  /// In en, this message translates to:
  /// **'See all'**
  String get dashboardSeeAll;

  /// No description provided for @dashboardEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'No verifications yet'**
  String get dashboardEmptyTitle;

  /// No description provided for @dashboardEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'Verified payments will appear here.'**
  String get dashboardEmptyBody;

  /// No description provided for @dashboardStaleBanner.
  ///
  /// In en, this message translates to:
  /// **'Some of this data couldn\'t load. Tap to retry.'**
  String get dashboardStaleBanner;

  /// No description provided for @dashboardErrorBody.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t load your dashboard.'**
  String get dashboardErrorBody;

  /// No description provided for @dashboardNotifications.
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get dashboardNotifications;

  /// No description provided for @dashboardInboxSoon.
  ///
  /// In en, this message translates to:
  /// **'Your inbox arrives in Step 26.'**
  String get dashboardInboxSoon;

  /// No description provided for @dashboardBillingSoon.
  ///
  /// In en, this message translates to:
  /// **'Billing arrives in Step 25.'**
  String get dashboardBillingSoon;

  /// No description provided for @shellComingSoon.
  ///
  /// In en, this message translates to:
  /// **'Coming soon'**
  String get shellComingSoon;

  /// No description provided for @shellHistoryBody.
  ///
  /// In en, this message translates to:
  /// **'Full transaction history arrives in Step 24.'**
  String get shellHistoryBody;

  /// No description provided for @shellInsightsBody.
  ///
  /// In en, this message translates to:
  /// **'Insights arrive in Step 26.'**
  String get shellInsightsBody;

  /// No description provided for @shellProfileBody.
  ///
  /// In en, this message translates to:
  /// **'Profile and settings arrive in Step 27.'**
  String get shellProfileBody;

  /// No description provided for @relativeTimeJustNow.
  ///
  /// In en, this message translates to:
  /// **'Just now'**
  String get relativeTimeJustNow;

  /// No description provided for @relativeTimeMinutes.
  ///
  /// In en, this message translates to:
  /// **'{count}m ago'**
  String relativeTimeMinutes(int count);

  /// No description provided for @relativeTimeHours.
  ///
  /// In en, this message translates to:
  /// **'{count}h ago'**
  String relativeTimeHours(int count);

  /// No description provided for @relativeTimeYesterday.
  ///
  /// In en, this message translates to:
  /// **'Yesterday'**
  String get relativeTimeYesterday;

  /// No description provided for @relativeTimeDays.
  ///
  /// In en, this message translates to:
  /// **'{count}d ago'**
  String relativeTimeDays(int count);

  /// No description provided for @transactionsSearchHint.
  ///
  /// In en, this message translates to:
  /// **'Search reference or amount'**
  String get transactionsSearchHint;

  /// No description provided for @transactionsFilterTitle.
  ///
  /// In en, this message translates to:
  /// **'Filters'**
  String get transactionsFilterTitle;

  /// No description provided for @transactionsFilterBank.
  ///
  /// In en, this message translates to:
  /// **'Bank'**
  String get transactionsFilterBank;

  /// No description provided for @transactionsFilterRange.
  ///
  /// In en, this message translates to:
  /// **'Date range'**
  String get transactionsFilterRange;

  /// No description provided for @transactionsApply.
  ///
  /// In en, this message translates to:
  /// **'Apply'**
  String get transactionsApply;

  /// No description provided for @transactionsClearAll.
  ///
  /// In en, this message translates to:
  /// **'Clear all'**
  String get transactionsClearAll;

  /// No description provided for @transactionsStatusAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get transactionsStatusAll;

  /// No description provided for @transactionsStatusVerified.
  ///
  /// In en, this message translates to:
  /// **'Verified'**
  String get transactionsStatusVerified;

  /// No description provided for @transactionsStatusFake.
  ///
  /// In en, this message translates to:
  /// **'Fake'**
  String get transactionsStatusFake;

  /// No description provided for @transactionsStatusDuplicate.
  ///
  /// In en, this message translates to:
  /// **'Duplicate'**
  String get transactionsStatusDuplicate;

  /// No description provided for @transactionsStatusReview.
  ///
  /// In en, this message translates to:
  /// **'Review'**
  String get transactionsStatusReview;

  /// No description provided for @transactionsStatusError.
  ///
  /// In en, this message translates to:
  /// **'Error'**
  String get transactionsStatusError;

  /// No description provided for @transactionsEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'No transactions found'**
  String get transactionsEmptyTitle;

  /// No description provided for @transactionsEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'Try a different filter or search.'**
  String get transactionsEmptyBody;

  /// No description provided for @transactionsEmptyAction.
  ///
  /// In en, this message translates to:
  /// **'Clear filters'**
  String get transactionsEmptyAction;

  /// No description provided for @transactionsLoadMoreError.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t load more. Tap to retry.'**
  String get transactionsLoadMoreError;

  /// No description provided for @transactionsNoMore.
  ///
  /// In en, this message translates to:
  /// **'No more results'**
  String get transactionsNoMore;

  /// No description provided for @transactionsRangeYear.
  ///
  /// In en, this message translates to:
  /// **'This year'**
  String get transactionsRangeYear;

  /// No description provided for @transactionsRangeAll.
  ///
  /// In en, this message translates to:
  /// **'All time'**
  String get transactionsRangeAll;

  /// No description provided for @teamActiveSection.
  ///
  /// In en, this message translates to:
  /// **'Active team members'**
  String get teamActiveSection;

  /// No description provided for @teamPendingSection.
  ///
  /// In en, this message translates to:
  /// **'Pending invites'**
  String get teamPendingSection;

  /// No description provided for @teamInviteHeading.
  ///
  /// In en, this message translates to:
  /// **'Invite someone to verify payments'**
  String get teamInviteHeading;

  /// No description provided for @teamInviteSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Enter the email they use to sign in. They\'ll get an invite link to accept.'**
  String get teamInviteSubtitle;

  /// No description provided for @teamEmailLabel.
  ///
  /// In en, this message translates to:
  /// **'Email address'**
  String get teamEmailLabel;

  /// No description provided for @teamEmailHint.
  ///
  /// In en, this message translates to:
  /// **'name@example.com'**
  String get teamEmailHint;

  /// No description provided for @teamEmailInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter a valid email address'**
  String get teamEmailInvalid;

  /// No description provided for @teamPhoneLabel.
  ///
  /// In en, this message translates to:
  /// **'Phone number'**
  String get teamPhoneLabel;

  /// No description provided for @teamPhoneHint.
  ///
  /// In en, this message translates to:
  /// **'+2519XXXXXXXX'**
  String get teamPhoneHint;

  /// No description provided for @teamNameLabel.
  ///
  /// In en, this message translates to:
  /// **'Name (optional) — what\'s their name?'**
  String get teamNameLabel;

  /// No description provided for @teamBranchLabel.
  ///
  /// In en, this message translates to:
  /// **'Branch label (optional)'**
  String get teamBranchLabel;

  /// No description provided for @teamBranchHint.
  ///
  /// In en, this message translates to:
  /// **'e.g., Bole Branch, Main Counter'**
  String get teamBranchHint;

  /// No description provided for @teamSendInvite.
  ///
  /// In en, this message translates to:
  /// **'Send invite'**
  String get teamSendInvite;

  /// No description provided for @teamPhoneInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter a valid Ethiopian phone number'**
  String get teamPhoneInvalid;

  /// No description provided for @teamInviteTitle.
  ///
  /// In en, this message translates to:
  /// **'Invite team member'**
  String get teamInviteTitle;

  /// No description provided for @teamInviteSuccessTitle.
  ///
  /// In en, this message translates to:
  /// **'Invite sent'**
  String get teamInviteSuccessTitle;

  /// No description provided for @teamShareInviteLink.
  ///
  /// In en, this message translates to:
  /// **'Share invite link'**
  String get teamShareInviteLink;

  /// No description provided for @teamInviteAcceptHint.
  ///
  /// In en, this message translates to:
  /// **'They\'ll appear in your team list once they accept.'**
  String get teamInviteAcceptHint;

  /// No description provided for @teamDone.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get teamDone;

  /// No description provided for @teamUpgrade.
  ///
  /// In en, this message translates to:
  /// **'Upgrade'**
  String get teamUpgrade;

  /// No description provided for @teamUpgradeBody.
  ///
  /// In en, this message translates to:
  /// **'You\'ve used every team seat on your current plan. Upgrade to add more people.'**
  String get teamUpgradeBody;

  /// No description provided for @teamCapFree.
  ///
  /// In en, this message translates to:
  /// **'FREE plan allows 1 team member. Upgrade to add more.'**
  String get teamCapFree;

  /// No description provided for @teamCapPremium.
  ///
  /// In en, this message translates to:
  /// **'PREMIUM plan allows 1 team member. Upgrade to add more.'**
  String get teamCapPremium;

  /// No description provided for @teamCapBusiness.
  ///
  /// In en, this message translates to:
  /// **'BUSINESS plan allows 10 team members. Upgrade to add more.'**
  String get teamCapBusiness;

  /// No description provided for @teamCapGeneric.
  ///
  /// In en, this message translates to:
  /// **'Your plan\'s team limit is reached. Upgrade to add more.'**
  String get teamCapGeneric;

  /// No description provided for @teamStatusActive.
  ///
  /// In en, this message translates to:
  /// **'Active'**
  String get teamStatusActive;

  /// No description provided for @teamStatusInvited.
  ///
  /// In en, this message translates to:
  /// **'Invited'**
  String get teamStatusInvited;

  /// No description provided for @teamStatusSuspended.
  ///
  /// In en, this message translates to:
  /// **'Suspended'**
  String get teamStatusSuspended;

  /// No description provided for @teamStatusRemoved.
  ///
  /// In en, this message translates to:
  /// **'Removed'**
  String get teamStatusRemoved;

  /// No description provided for @teamResend.
  ///
  /// In en, this message translates to:
  /// **'Resend'**
  String get teamResend;

  /// No description provided for @teamRevoke.
  ///
  /// In en, this message translates to:
  /// **'Revoke'**
  String get teamRevoke;

  /// No description provided for @teamRevokeConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Revoke this invite?'**
  String get teamRevokeConfirmTitle;

  /// No description provided for @teamRevokeConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'They won\'t be able to join with the current invite link.'**
  String get teamRevokeConfirmBody;

  /// No description provided for @teamResendSuccess.
  ///
  /// In en, this message translates to:
  /// **'Invite resent'**
  String get teamResendSuccess;

  /// No description provided for @teamResendFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t resend the invite. Try again.'**
  String get teamResendFailed;

  /// No description provided for @teamRemove.
  ///
  /// In en, this message translates to:
  /// **'Remove from team'**
  String get teamRemove;

  /// No description provided for @teamRemoveConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'They won\'t be able to verify payments anymore. Their past verifications will remain in your history.'**
  String get teamRemoveConfirmBody;

  /// No description provided for @teamRemoveSuccess.
  ///
  /// In en, this message translates to:
  /// **'Team member removed'**
  String get teamRemoveSuccess;

  /// No description provided for @teamRemoveFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t remove this team member. Try again.'**
  String get teamRemoveFailed;

  /// No description provided for @teamAlreadyMember.
  ///
  /// In en, this message translates to:
  /// **'This phone is already on your team'**
  String get teamAlreadyMember;

  /// No description provided for @teamDetailTitle.
  ///
  /// In en, this message translates to:
  /// **'Team member'**
  String get teamDetailTitle;

  /// No description provided for @teamNotJoined.
  ///
  /// In en, this message translates to:
  /// **'Invite pending — they have not joined yet'**
  String get teamNotJoined;

  /// No description provided for @teamJoinedLabel.
  ///
  /// In en, this message translates to:
  /// **'Joined'**
  String get teamJoinedLabel;

  /// No description provided for @teamLastActiveLabel.
  ///
  /// In en, this message translates to:
  /// **'Last active'**
  String get teamLastActiveLabel;

  /// No description provided for @teamChangeBranch.
  ///
  /// In en, this message translates to:
  /// **'Change branch label'**
  String get teamChangeBranch;

  /// No description provided for @teamBranchSaved.
  ///
  /// In en, this message translates to:
  /// **'Branch label updated'**
  String get teamBranchSaved;

  /// No description provided for @teamSave.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get teamSave;

  /// No description provided for @teamCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get teamCancel;

  /// No description provided for @teamNoBranch.
  ///
  /// In en, this message translates to:
  /// **'No branch label'**
  String get teamNoBranch;

  /// No description provided for @teamUnknown.
  ///
  /// In en, this message translates to:
  /// **'Team member'**
  String get teamUnknown;

  /// No description provided for @profileAccountSection.
  ///
  /// In en, this message translates to:
  /// **'Account'**
  String get profileAccountSection;

  /// No description provided for @profileEditBusiness.
  ///
  /// In en, this message translates to:
  /// **'Edit business info'**
  String get profileEditBusiness;

  /// No description provided for @profileChangePin.
  ///
  /// In en, this message translates to:
  /// **'Change PIN'**
  String get profileChangePin;

  /// No description provided for @profileTeamSection.
  ///
  /// In en, this message translates to:
  /// **'Team'**
  String get profileTeamSection;

  /// No description provided for @profileManageTeam.
  ///
  /// In en, this message translates to:
  /// **'Manage team'**
  String get profileManageTeam;

  /// No description provided for @profileSubscriptionSection.
  ///
  /// In en, this message translates to:
  /// **'Subscription'**
  String get profileSubscriptionSection;

  /// No description provided for @profilePreferencesSection.
  ///
  /// In en, this message translates to:
  /// **'Preferences'**
  String get profilePreferencesSection;

  /// No description provided for @profileTheme.
  ///
  /// In en, this message translates to:
  /// **'Theme'**
  String get profileTheme;

  /// No description provided for @profileThemeSystem.
  ///
  /// In en, this message translates to:
  /// **'System'**
  String get profileThemeSystem;

  /// No description provided for @profileThemeLight.
  ///
  /// In en, this message translates to:
  /// **'Light'**
  String get profileThemeLight;

  /// No description provided for @profileThemeDark.
  ///
  /// In en, this message translates to:
  /// **'Dark'**
  String get profileThemeDark;

  /// No description provided for @profileNotifications.
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get profileNotifications;

  /// No description provided for @profileSupportSection.
  ///
  /// In en, this message translates to:
  /// **'Support'**
  String get profileSupportSection;

  /// No description provided for @profileHelpCenter.
  ///
  /// In en, this message translates to:
  /// **'Help center'**
  String get profileHelpCenter;

  /// No description provided for @profileContactSupport.
  ///
  /// In en, this message translates to:
  /// **'Contact support'**
  String get profileContactSupport;

  /// No description provided for @profileSignOut.
  ///
  /// In en, this message translates to:
  /// **'Sign out'**
  String get profileSignOut;

  /// No description provided for @profileSignOutConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign out of Yene Verify?'**
  String get profileSignOutConfirmTitle;

  /// No description provided for @profileSignOutConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'You\'ll need to sign in again with Google.'**
  String get profileSignOutConfirmBody;

  /// No description provided for @profileComingSoon.
  ///
  /// In en, this message translates to:
  /// **'Coming soon'**
  String get profileComingSoon;

  /// No description provided for @profileVerificationAccounts.
  ///
  /// In en, this message translates to:
  /// **'Verification accounts'**
  String get profileVerificationAccounts;

  /// No description provided for @profileVerificationAccountsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Bank accounts used to verify payments'**
  String get profileVerificationAccountsSubtitle;

  /// No description provided for @verificationAccountsTitle.
  ///
  /// In en, this message translates to:
  /// **'Verification accounts'**
  String get verificationAccountsTitle;

  /// No description provided for @verificationAccountsIntro.
  ///
  /// In en, this message translates to:
  /// **'These numbers are not printed on receipts. Add them once so payments from these banks can be verified automatically.'**
  String get verificationAccountsIntro;

  /// No description provided for @verificationAccountsCbe.
  ///
  /// In en, this message translates to:
  /// **'Commercial Bank of Ethiopia (CBE)'**
  String get verificationAccountsCbe;

  /// No description provided for @verificationAccountsCbeLabel.
  ///
  /// In en, this message translates to:
  /// **'Your CBE account number'**
  String get verificationAccountsCbeLabel;

  /// No description provided for @verificationAccountsAbyssinia.
  ///
  /// In en, this message translates to:
  /// **'Bank of Abyssinia'**
  String get verificationAccountsAbyssinia;

  /// No description provided for @verificationAccountsAbyssiniaLabel.
  ///
  /// In en, this message translates to:
  /// **'Your Bank of Abyssinia account number'**
  String get verificationAccountsAbyssiniaLabel;

  /// No description provided for @verificationAccountsAwash.
  ///
  /// In en, this message translates to:
  /// **'Awash Bank'**
  String get verificationAccountsAwash;

  /// No description provided for @verificationAccountsAwashLabel.
  ///
  /// In en, this message translates to:
  /// **'Your Awash Bank account number'**
  String get verificationAccountsAwashLabel;

  /// No description provided for @verificationAccountsAccountHint.
  ///
  /// In en, this message translates to:
  /// **'e.g., 1000123456789'**
  String get verificationAccountsAccountHint;

  /// No description provided for @verificationAccountsCbeHelper.
  ///
  /// In en, this message translates to:
  /// **'We only use the last 8 digits for verification.'**
  String get verificationAccountsCbeHelper;

  /// No description provided for @verificationAccountsAbyssiniaHelper.
  ///
  /// In en, this message translates to:
  /// **'We only use the last 5 digits for verification.'**
  String get verificationAccountsAbyssiniaHelper;

  /// No description provided for @verificationAccountsAwashHelper.
  ///
  /// In en, this message translates to:
  /// **'We use this number to look up your account.'**
  String get verificationAccountsAwashHelper;

  /// No description provided for @verificationAccountsInvalidLength.
  ///
  /// In en, this message translates to:
  /// **'Enter 10 to 16 digits'**
  String get verificationAccountsInvalidLength;

  /// No description provided for @verificationAccountsSaved.
  ///
  /// In en, this message translates to:
  /// **'Verification accounts saved'**
  String get verificationAccountsSaved;

  /// No description provided for @verificationAccountsStepUpTitle.
  ///
  /// In en, this message translates to:
  /// **'Confirm with your PIN'**
  String get verificationAccountsStepUpTitle;

  /// No description provided for @verificationAccountsStepUpBody.
  ///
  /// In en, this message translates to:
  /// **'Enter your PIN to save bank account details.'**
  String get verificationAccountsStepUpBody;

  /// No description provided for @verificationAccountsPinRequired.
  ///
  /// In en, this message translates to:
  /// **'Set up your PIN first to save bank accounts.'**
  String get verificationAccountsPinRequired;

  /// No description provided for @onboardingAccountsTitle.
  ///
  /// In en, this message translates to:
  /// **'Bank account details (optional)'**
  String get onboardingAccountsTitle;

  /// No description provided for @onboardingAccountsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Add the account numbers your bank needs to verify payments.'**
  String get onboardingAccountsSubtitle;

  /// No description provided for @onboardingAccountsInvalid.
  ///
  /// In en, this message translates to:
  /// **'Check the number of digits for the selected banks.'**
  String get onboardingAccountsInvalid;

  /// No description provided for @teamInvitedAgo.
  ///
  /// In en, this message translates to:
  /// **'Invited {time}'**
  String teamInvitedAgo(String time);

  /// No description provided for @teamInviteSent.
  ///
  /// In en, this message translates to:
  /// **'Invite sent to {email}'**
  String teamInviteSent(String email);

  /// No description provided for @teamSeatsRemaining.
  ///
  /// In en, this message translates to:
  /// **'{remaining} of {limit} team seats remaining'**
  String teamSeatsRemaining(int remaining, int limit);

  /// No description provided for @teamActivity.
  ///
  /// In en, this message translates to:
  /// **'{count} verifications last 30 days'**
  String teamActivity(int count);

  /// No description provided for @teamRemoveConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Remove {name}?'**
  String teamRemoveConfirmTitle(String name);

  /// No description provided for @profileTeamCount.
  ///
  /// In en, this message translates to:
  /// **'{members} members · {pending} pending'**
  String profileTeamCount(int members, int pending);

  /// No description provided for @profilePlanRenews.
  ///
  /// In en, this message translates to:
  /// **'{plan} · renews in {days} days'**
  String profilePlanRenews(String plan, int days);

  /// No description provided for @profilePlanNoRenewal.
  ///
  /// In en, this message translates to:
  /// **'{plan}'**
  String profilePlanNoRenewal(String plan);

  /// No description provided for @profileBusiness.
  ///
  /// In en, this message translates to:
  /// **'Business: {name}'**
  String profileBusiness(String name);

  /// No description provided for @billingScreenTitle.
  ///
  /// In en, this message translates to:
  /// **'Billing'**
  String get billingScreenTitle;

  /// No description provided for @billingPlansSection.
  ///
  /// In en, this message translates to:
  /// **'Available plans'**
  String get billingPlansSection;

  /// No description provided for @billingNoPlans.
  ///
  /// In en, this message translates to:
  /// **'No plans are available right now.'**
  String get billingNoPlans;

  /// No description provided for @billingHistoryTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment history'**
  String get billingHistoryTitle;

  /// No description provided for @billingViewHistory.
  ///
  /// In en, this message translates to:
  /// **'View history'**
  String get billingViewHistory;

  /// No description provided for @billingNoHistory.
  ///
  /// In en, this message translates to:
  /// **'No billing history yet'**
  String get billingNoHistory;

  /// No description provided for @billingNoHistoryBody.
  ///
  /// In en, this message translates to:
  /// **'Payments you make will appear here.'**
  String get billingNoHistoryBody;

  /// No description provided for @billingManage.
  ///
  /// In en, this message translates to:
  /// **'Manage'**
  String get billingManage;

  /// No description provided for @billingRenew.
  ///
  /// In en, this message translates to:
  /// **'Renew'**
  String get billingRenew;

  /// No description provided for @billingChoose.
  ///
  /// In en, this message translates to:
  /// **'Choose'**
  String get billingChoose;

  /// No description provided for @billingUpgrade.
  ///
  /// In en, this message translates to:
  /// **'Upgrade'**
  String get billingUpgrade;

  /// No description provided for @billingCurrentBadge.
  ///
  /// In en, this message translates to:
  /// **'Current plan'**
  String get billingCurrentBadge;

  /// No description provided for @billingExpiresIn.
  ///
  /// In en, this message translates to:
  /// **'Expires in {days} days'**
  String billingExpiresIn(int days);

  /// No description provided for @billingUnlimited.
  ///
  /// In en, this message translates to:
  /// **'Unlimited'**
  String get billingUnlimited;

  /// No description provided for @billingCreditsLeft.
  ///
  /// In en, this message translates to:
  /// **'{count} credits left'**
  String billingCreditsLeft(int count);

  /// No description provided for @billingOwnerOnly.
  ///
  /// In en, this message translates to:
  /// **'Only the business owner can manage billing.'**
  String get billingOwnerOnly;

  /// No description provided for @billingBack.
  ///
  /// In en, this message translates to:
  /// **'Back'**
  String get billingBack;

  /// No description provided for @billingPayFor.
  ///
  /// In en, this message translates to:
  /// **'Pay for {name}'**
  String billingPayFor(String name);

  /// No description provided for @billingPayAmount.
  ///
  /// In en, this message translates to:
  /// **'Pay {amount} to activate your plan'**
  String billingPayAmount(String amount);

  /// No description provided for @billingMethodCbe.
  ///
  /// In en, this message translates to:
  /// **'CBE'**
  String get billingMethodCbe;

  /// No description provided for @billingMethodTelebirr.
  ///
  /// In en, this message translates to:
  /// **'Telebirr'**
  String get billingMethodTelebirr;

  /// No description provided for @billingAccountNumber.
  ///
  /// In en, this message translates to:
  /// **'Account number'**
  String get billingAccountNumber;

  /// No description provided for @billingAccountName.
  ///
  /// In en, this message translates to:
  /// **'Account name'**
  String get billingAccountName;

  /// No description provided for @billingPhoneNumber.
  ///
  /// In en, this message translates to:
  /// **'Phone number'**
  String get billingPhoneNumber;

  /// No description provided for @billingCopy.
  ///
  /// In en, this message translates to:
  /// **'Copy'**
  String get billingCopy;

  /// No description provided for @billingCopied.
  ///
  /// In en, this message translates to:
  /// **'Copied to clipboard'**
  String get billingCopied;

  /// No description provided for @billingSteps.
  ///
  /// In en, this message translates to:
  /// **'1. Pay the exact amount using CBE or Telebirr.\n2. Take a screenshot of your confirmation.\n3. Upload it below.'**
  String get billingSteps;

  /// No description provided for @billingIvePaid.
  ///
  /// In en, this message translates to:
  /// **'I\'ve paid'**
  String get billingIvePaid;

  /// No description provided for @billingUploadHeading.
  ///
  /// In en, this message translates to:
  /// **'Upload your payment confirmation'**
  String get billingUploadHeading;

  /// No description provided for @billingUploadBody.
  ///
  /// In en, this message translates to:
  /// **'Upload a screenshot showing the amount, date and reference.'**
  String get billingUploadBody;

  /// No description provided for @billingChange.
  ///
  /// In en, this message translates to:
  /// **'Change'**
  String get billingChange;

  /// No description provided for @billingRemove.
  ///
  /// In en, this message translates to:
  /// **'Remove'**
  String get billingRemove;

  /// No description provided for @billingSubmitForVerification.
  ///
  /// In en, this message translates to:
  /// **'Submit for verification'**
  String get billingSubmitForVerification;

  /// No description provided for @billingSessionExpired.
  ///
  /// In en, this message translates to:
  /// **'This checkout session has expired. Start again from Billing.'**
  String get billingSessionExpired;

  /// No description provided for @billingResultApprovedTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment verified'**
  String get billingResultApprovedTitle;

  /// No description provided for @billingResultActivated.
  ///
  /// In en, this message translates to:
  /// **'{name} activated'**
  String billingResultActivated(String name);

  /// No description provided for @billingResultActiveUntil.
  ///
  /// In en, this message translates to:
  /// **'Active until {date}'**
  String billingResultActiveUntil(String date);

  /// No description provided for @billingResultCreditsAdded.
  ///
  /// In en, this message translates to:
  /// **'+{count} verifications'**
  String billingResultCreditsAdded(int count);

  /// No description provided for @billingResultStartUsing.
  ///
  /// In en, this message translates to:
  /// **'Start using your credits'**
  String get billingResultStartUsing;

  /// No description provided for @billingResultPendingTitle.
  ///
  /// In en, this message translates to:
  /// **'Verification in progress'**
  String get billingResultPendingTitle;

  /// No description provided for @billingResultPendingBody.
  ///
  /// In en, this message translates to:
  /// **'We\'re confirming your payment with the bank. This usually takes a few seconds.'**
  String get billingResultPendingBody;

  /// No description provided for @billingResultTimeout.
  ///
  /// In en, this message translates to:
  /// **'Verification is taking too long. Check billing history later.'**
  String get billingResultTimeout;

  /// No description provided for @billingResultCheckHistory.
  ///
  /// In en, this message translates to:
  /// **'Check billing history'**
  String get billingResultCheckHistory;

  /// No description provided for @billingResultReviewTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment under review'**
  String get billingResultReviewTitle;

  /// No description provided for @billingResultReviewBody.
  ///
  /// In en, this message translates to:
  /// **'The amount doesn\'t match the package price. Our team will review this within 24 hours.'**
  String get billingResultReviewBody;

  /// No description provided for @billingResultRejectedTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment not verified'**
  String get billingResultRejectedTitle;

  /// No description provided for @billingResultRejectedBody.
  ///
  /// In en, this message translates to:
  /// **'The receipt couldn\'t be verified.'**
  String get billingResultRejectedBody;

  /// No description provided for @billingResultDuplicateBody.
  ///
  /// In en, this message translates to:
  /// **'This receipt was already used.'**
  String get billingResultDuplicateBody;

  /// No description provided for @billingTryAgain.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get billingTryAgain;

  /// No description provided for @billingContactSupport.
  ///
  /// In en, this message translates to:
  /// **'Contact support'**
  String get billingContactSupport;

  /// No description provided for @billingSupportSoon.
  ///
  /// In en, this message translates to:
  /// **'Support is coming soon.'**
  String get billingSupportSoon;

  /// No description provided for @billingStatusPending.
  ///
  /// In en, this message translates to:
  /// **'Pending'**
  String get billingStatusPending;

  /// No description provided for @billingStatusApproved.
  ///
  /// In en, this message translates to:
  /// **'Approved'**
  String get billingStatusApproved;

  /// No description provided for @billingStatusMismatch.
  ///
  /// In en, this message translates to:
  /// **'Amount mismatch'**
  String get billingStatusMismatch;

  /// No description provided for @billingStatusReview.
  ///
  /// In en, this message translates to:
  /// **'Needs review'**
  String get billingStatusReview;

  /// No description provided for @billingStatusDuplicate.
  ///
  /// In en, this message translates to:
  /// **'Duplicate'**
  String get billingStatusDuplicate;

  /// No description provided for @billingStatusFake.
  ///
  /// In en, this message translates to:
  /// **'Fake'**
  String get billingStatusFake;

  /// No description provided for @billingStatusRejected.
  ///
  /// In en, this message translates to:
  /// **'Rejected'**
  String get billingStatusRejected;

  /// No description provided for @billingExpectedAmount.
  ///
  /// In en, this message translates to:
  /// **'Expected amount'**
  String get billingExpectedAmount;

  /// No description provided for @billingSubmittedAmount.
  ///
  /// In en, this message translates to:
  /// **'Submitted amount'**
  String get billingSubmittedAmount;

  /// No description provided for @billingReference.
  ///
  /// In en, this message translates to:
  /// **'Reference'**
  String get billingReference;

  /// No description provided for @billingSubmittedOn.
  ///
  /// In en, this message translates to:
  /// **'Submitted'**
  String get billingSubmittedOn;

  /// No description provided for @billingResultDetailsTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment details'**
  String get billingResultDetailsTitle;

  /// No description provided for @billingFeatureUnlimited.
  ///
  /// In en, this message translates to:
  /// **'Unlimited verifications'**
  String get billingFeatureUnlimited;

  /// No description provided for @billingFeatureCredits.
  ///
  /// In en, this message translates to:
  /// **'{count} verifications/month'**
  String billingFeatureCredits(int count);

  /// No description provided for @billingFeatureSeatsOne.
  ///
  /// In en, this message translates to:
  /// **'1 team member'**
  String get billingFeatureSeatsOne;

  /// No description provided for @billingFeatureSeats.
  ///
  /// In en, this message translates to:
  /// **'{count} team members'**
  String billingFeatureSeats(int count);

  /// No description provided for @billingFeatureSeatsUnlimited.
  ///
  /// In en, this message translates to:
  /// **'Unlimited team members'**
  String get billingFeatureSeatsUnlimited;

  /// No description provided for @googleSignInTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in with Google'**
  String get googleSignInTitle;

  /// No description provided for @googleSignInSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Use your Google account to sign in quickly and securely.'**
  String get googleSignInSubtitle;

  /// No description provided for @googleSignInButton.
  ///
  /// In en, this message translates to:
  /// **'Continue with Google'**
  String get googleSignInButton;

  /// No description provided for @googleSignInLoading.
  ///
  /// In en, this message translates to:
  /// **'Signing in with Google…'**
  String get googleSignInLoading;

  /// No description provided for @googlePairPhoneTitle.
  ///
  /// In en, this message translates to:
  /// **'Complete your profile'**
  String get googlePairPhoneTitle;

  /// No description provided for @googlePairPhoneSubtitle.
  ///
  /// In en, this message translates to:
  /// **'You\'re almost in'**
  String get googlePairPhoneSubtitle;

  /// No description provided for @googlePairPhoneBody.
  ///
  /// In en, this message translates to:
  /// **'Your Google account is ready. Add a phone number if you want, or skip for now ? you can always add it later.'**
  String get googlePairPhoneBody;

  /// No description provided for @googlePairPhoneButton.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get googlePairPhoneButton;

  /// No description provided for @fullNameHint.
  ///
  /// In en, this message translates to:
  /// **'e.g., Selam Ayele'**
  String get fullNameHint;

  /// No description provided for @devicesTitle.
  ///
  /// In en, this message translates to:
  /// **'Google accounts on this device'**
  String get devicesTitle;

  /// No description provided for @devicePhoneSuffix.
  ///
  /// In en, this message translates to:
  /// **'...{last4}'**
  String devicePhoneSuffix(String last4);

  /// No description provided for @deviceRemove.
  ///
  /// In en, this message translates to:
  /// **'Remove'**
  String get deviceRemove;

  /// No description provided for @deviceRemoveConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Remove {email}?'**
  String deviceRemoveConfirmTitle(String email);

  /// No description provided for @deviceRemoveConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'You will need to re-authenticate with Google on this device.'**
  String get deviceRemoveConfirmBody;

  /// No description provided for @settingsSignInMethods.
  ///
  /// In en, this message translates to:
  /// **'Sign-in methods'**
  String get settingsSignInMethods;

  /// No description provided for @settingsSignInGoogle.
  ///
  /// In en, this message translates to:
  /// **'Google'**
  String get settingsSignInGoogle;

  /// No description provided for @settingsSignInGoogleSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in with your Google account'**
  String get settingsSignInGoogleSubtitle;

  /// No description provided for @settingsSignInGoogleNotLinked.
  ///
  /// In en, this message translates to:
  /// **'Not linked to this device'**
  String get settingsSignInGoogleNotLinked;

  /// No description provided for @settingsDevicesTitle.
  ///
  /// In en, this message translates to:
  /// **'Paired devices'**
  String get settingsDevicesTitle;

  /// No description provided for @settingsPhone.
  ///
  /// In en, this message translates to:
  /// **'Phone number'**
  String get settingsPhone;

  /// No description provided for @profileUnknownUser.
  ///
  /// In en, this message translates to:
  /// **'User'**
  String get profileUnknownUser;

  /// No description provided for @pinSkip.
  ///
  /// In en, this message translates to:
  /// **'Skip for now'**
  String get pinSkip;

  /// No description provided for @profileSetUpPin.
  ///
  /// In en, this message translates to:
  /// **'Set up PIN'**
  String get profileSetUpPin;

  /// No description provided for @profileSetUpPinSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Create a PIN to secure your account'**
  String get profileSetUpPinSubtitle;

  /// No description provided for @regionLabel.
  ///
  /// In en, this message translates to:
  /// **'Region'**
  String get regionLabel;

  /// No description provided for @currentPin.
  ///
  /// In en, this message translates to:
  /// **'Current PIN'**
  String get currentPin;

  /// No description provided for @newPin.
  ///
  /// In en, this message translates to:
  /// **'New PIN'**
  String get newPin;

  /// No description provided for @confirmPin.
  ///
  /// In en, this message translates to:
  /// **'Confirm new PIN'**
  String get confirmPin;

  /// No description provided for @pinChangeTitle.
  ///
  /// In en, this message translates to:
  /// **'Change PIN'**
  String get pinChangeTitle;

  /// No description provided for @pinChangeSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Enter your current PIN and choose a new one'**
  String get pinChangeSubtitle;

  /// No description provided for @pinChanged.
  ///
  /// In en, this message translates to:
  /// **'PIN changed successfully.'**
  String get pinChanged;

  /// No description provided for @editBusinessTitle.
  ///
  /// In en, this message translates to:
  /// **'Business information'**
  String get editBusinessTitle;

  /// No description provided for @editBusinessSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Update your business details'**
  String get editBusinessSubtitle;

  /// No description provided for @notificationsEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'All caught up'**
  String get notificationsEmptyTitle;

  /// No description provided for @notificationsEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'You have no new notifications.'**
  String get notificationsEmptyBody;

  /// No description provided for @markAllRead.
  ///
  /// In en, this message translates to:
  /// **'Mark all as read'**
  String get markAllRead;

  /// No description provided for @helpCenterTitle.
  ///
  /// In en, this message translates to:
  /// **'Help center'**
  String get helpCenterTitle;

  /// No description provided for @contactSupportTitle.
  ///
  /// In en, this message translates to:
  /// **'Contact support'**
  String get contactSupportTitle;

  /// No description provided for @contactSupportBody.
  ///
  /// In en, this message translates to:
  /// **'Email us at support@togttrading.com or message us on WhatsApp.'**
  String get contactSupportBody;

  /// No description provided for @authEmailAlreadyLinked.
  ///
  /// In en, this message translates to:
  /// **'This Google email is already connected to a phone.'**
  String get authEmailAlreadyLinked;

  /// No description provided for @authPhoneAlreadyLinked.
  ///
  /// In en, this message translates to:
  /// **'This phone number is already connected to another account.'**
  String get authPhoneAlreadyLinked;

  /// No description provided for @forgotPinTitle.
  ///
  /// In en, this message translates to:
  /// **'Reset your PIN'**
  String get forgotPinTitle;

  /// No description provided for @forgotPinSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Verify your Google account and phone number, then choose a new PIN.'**
  String get forgotPinSubtitle;

  /// No description provided for @forgotPinGoogleStep.
  ///
  /// In en, this message translates to:
  /// **'Sign in with the Google account linked to your profile.'**
  String get forgotPinGoogleStep;

  /// No description provided for @forgotPinGoogleContinue.
  ///
  /// In en, this message translates to:
  /// **'Continue with Google'**
  String get forgotPinGoogleContinue;

  /// No description provided for @forgotPinGoogleDone.
  ///
  /// In en, this message translates to:
  /// **'Google account verified'**
  String get forgotPinGoogleDone;

  /// No description provided for @forgotPinPhoneStep.
  ///
  /// In en, this message translates to:
  /// **'Enter the phone number registered on this account.'**
  String get forgotPinPhoneStep;

  /// No description provided for @forgotPinPhoneLabel.
  ///
  /// In en, this message translates to:
  /// **'Phone number'**
  String get forgotPinPhoneLabel;

  /// No description provided for @forgotPinPinStep.
  ///
  /// In en, this message translates to:
  /// **'Choose a new PIN for this account.'**
  String get forgotPinPinStep;

  /// No description provided for @forgotPinSubmit.
  ///
  /// In en, this message translates to:
  /// **'Reset PIN'**
  String get forgotPinSubmit;

  /// No description provided for @forgotPinMismatch.
  ///
  /// In en, this message translates to:
  /// **'Incorrect Google account or phone number.'**
  String get forgotPinMismatch;

  /// No description provided for @forgotPinLockedTitle.
  ///
  /// In en, this message translates to:
  /// **'You are locked out'**
  String get forgotPinLockedTitle;

  /// No description provided for @forgotPinLockedBody.
  ///
  /// In en, this message translates to:
  /// **'Too many recovery attempts. Please contact our admin.'**
  String get forgotPinLockedBody;

  /// No description provided for @forgotPinContactAdmin.
  ///
  /// In en, this message translates to:
  /// **'Contact admin'**
  String get forgotPinContactAdmin;

  /// No description provided for @forgotPinSuccess.
  ///
  /// In en, this message translates to:
  /// **'PIN reset. Please sign in again.'**
  String get forgotPinSuccess;

  /// No description provided for @changePinNoCurrentSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Set a PIN for this account'**
  String get changePinNoCurrentSubtitle;

  /// No description provided for @enableFingerprint.
  ///
  /// In en, this message translates to:
  /// **'Enable Fingerprint Unlock'**
  String get enableFingerprint;

  /// No description provided for @enableFingerprintHint.
  ///
  /// In en, this message translates to:
  /// **'Use your fingerprint to unlock the app.'**
  String get enableFingerprintHint;

  /// No description provided for @fingerprintNeedsPin.
  ///
  /// In en, this message translates to:
  /// **'Set and save a PIN before enabling fingerprint unlock.'**
  String get fingerprintNeedsPin;

  /// No description provided for @onboardingWizardTitle.
  ///
  /// In en, this message translates to:
  /// **'Set up your business'**
  String get onboardingWizardTitle;

  /// No description provided for @onboardingStepBusiness.
  ///
  /// In en, this message translates to:
  /// **'Business'**
  String get onboardingStepBusiness;

  /// No description provided for @onboardingStepAccounts.
  ///
  /// In en, this message translates to:
  /// **'Bank accounts'**
  String get onboardingStepAccounts;

  /// No description provided for @onboardingStepPlan.
  ///
  /// In en, this message translates to:
  /// **'Plan'**
  String get onboardingStepPlan;

  /// No description provided for @onboardingStepOf.
  ///
  /// In en, this message translates to:
  /// **'Step {current} of {total}'**
  String onboardingStepOf(int current, int total);

  /// No description provided for @onboardingBusinessStepTitle.
  ///
  /// In en, this message translates to:
  /// **'Tell us about your business'**
  String get onboardingBusinessStepTitle;

  /// No description provided for @onboardingBusinessStepSubtitle.
  ///
  /// In en, this message translates to:
  /// **'This is the name your team and customers will see.'**
  String get onboardingBusinessStepSubtitle;

  /// No description provided for @onboardingAccountsStepTitle.
  ///
  /// In en, this message translates to:
  /// **'Add your bank accounts'**
  String get onboardingAccountsStepTitle;

  /// No description provided for @onboardingAccountsStepSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Add the accounts you use to receive customer payments. You can add more later.'**
  String get onboardingAccountsStepSubtitle;

  /// No description provided for @onboardingAccountsHint.
  ///
  /// In en, this message translates to:
  /// **'Select a bank to add its account number.'**
  String get onboardingAccountsHint;

  /// No description provided for @onboardingPlanTitle.
  ///
  /// In en, this message translates to:
  /// **'Choose how you\'ll start'**
  String get onboardingPlanTitle;

  /// No description provided for @onboardingPlanSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Start free today, or activate a paid plan with a payment receipt.'**
  String get onboardingPlanSubtitle;

  /// No description provided for @onboardingPlanFreeTitle.
  ///
  /// In en, this message translates to:
  /// **'Free'**
  String get onboardingPlanFreeTitle;

  /// No description provided for @onboardingPlanFreeBody.
  ///
  /// In en, this message translates to:
  /// **'10 verifications included. Upgrade whenever you\'re ready.'**
  String get onboardingPlanFreeBody;

  /// No description provided for @onboardingPlanFreePrice.
  ///
  /// In en, this message translates to:
  /// **'Free'**
  String get onboardingPlanFreePrice;

  /// No description provided for @onboardingPlanPaidBody.
  ///
  /// In en, this message translates to:
  /// **'You\'ll see our payment account and upload your receipt on the next screen.'**
  String get onboardingPlanPaidBody;

  /// No description provided for @onboardingPlanPopular.
  ///
  /// In en, this message translates to:
  /// **'Recommended'**
  String get onboardingPlanPopular;

  /// No description provided for @onboardingContinue.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get onboardingContinue;

  /// No description provided for @onboardingBack.
  ///
  /// In en, this message translates to:
  /// **'Back'**
  String get onboardingBack;

  /// No description provided for @onboardingStartFree.
  ///
  /// In en, this message translates to:
  /// **'Start with Free'**
  String get onboardingStartFree;

  /// No description provided for @onboardingContinueToPayment.
  ///
  /// In en, this message translates to:
  /// **'Continue to payment'**
  String get onboardingContinueToPayment;

  /// No description provided for @onboardingPreparingPayment.
  ///
  /// In en, this message translates to:
  /// **'Preparing your payment details…'**
  String get onboardingPreparingPayment;

  /// No description provided for @onboardingPlanUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Paid plans are unavailable right now. You can still start free and upgrade later.'**
  String get onboardingPlanUnavailable;

  /// No description provided for @floatingAssistantTitle.
  ///
  /// In en, this message translates to:
  /// **'Floating assistant'**
  String get floatingAssistantTitle;

  /// No description provided for @floatingAssistantBody.
  ///
  /// In en, this message translates to:
  /// **'Scan or upload receipts from any app, even when Yene Verify is closed.'**
  String get floatingAssistantBody;

  /// No description provided for @floatingAssistantActive.
  ///
  /// In en, this message translates to:
  /// **'Active'**
  String get floatingAssistantActive;

  /// No description provided for @floatingAssistantInactive.
  ///
  /// In en, this message translates to:
  /// **'Off'**
  String get floatingAssistantInactive;

  /// No description provided for @floatingAssistantPermissionHint.
  ///
  /// In en, this message translates to:
  /// **'Allow display over other apps to show the assistant bubble.'**
  String get floatingAssistantPermissionHint;

  /// No description provided for @floatingAssistantNotificationsHint.
  ///
  /// In en, this message translates to:
  /// **'Allow notifications so Android can keep the assistant running.'**
  String get floatingAssistantNotificationsHint;

  /// No description provided for @floatingAssistantEnableFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t start the assistant. Check overlay and notification permissions.'**
  String get floatingAssistantEnableFailed;

  /// No description provided for @floatingAssistantSettings.
  ///
  /// In en, this message translates to:
  /// **'Open settings'**
  String get floatingAssistantSettings;

  /// No description provided for @floatingAssistantScan.
  ///
  /// In en, this message translates to:
  /// **'Scan receipt'**
  String get floatingAssistantScan;

  /// No description provided for @floatingAssistantUpload.
  ///
  /// In en, this message translates to:
  /// **'Upload image'**
  String get floatingAssistantUpload;

  /// No description provided for @floatingAssistantBubbleLabel.
  ///
  /// In en, this message translates to:
  /// **'Yene Verify assistant'**
  String get floatingAssistantBubbleLabel;

  /// No description provided for @floatingAssistantServiceTitle.
  ///
  /// In en, this message translates to:
  /// **'Yene Verify assistant'**
  String get floatingAssistantServiceTitle;

  /// No description provided for @floatingAssistantServiceBody.
  ///
  /// In en, this message translates to:
  /// **'Tap the bubble to scan or upload a receipt.'**
  String get floatingAssistantServiceBody;

  /// No description provided for @floatingAssistantTurnOff.
  ///
  /// In en, this message translates to:
  /// **'Turn off'**
  String get floatingAssistantTurnOff;

  /// No description provided for @floatingAssistantPopupTitle.
  ///
  /// In en, this message translates to:
  /// **'Yene Verify'**
  String get floatingAssistantPopupTitle;

  /// No description provided for @dashboardQuickBulkTitle.
  ///
  /// In en, this message translates to:
  /// **'Bulk verify'**
  String get dashboardQuickBulkTitle;

  /// No description provided for @bulkSelectTitle.
  ///
  /// In en, this message translates to:
  /// **'Select receipts'**
  String get bulkSelectTitle;

  /// No description provided for @bulkSelectSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose receipt images to verify in a batch.'**
  String get bulkSelectSubtitle;

  /// No description provided for @bulkSelectLimitHint.
  ///
  /// In en, this message translates to:
  /// **'Up to {max} receipts · processed {batch} at a time'**
  String bulkSelectLimitHint(int max, int batch);

  /// No description provided for @bulkSelectPrompt.
  ///
  /// In en, this message translates to:
  /// **'Add receipt images'**
  String get bulkSelectPrompt;

  /// No description provided for @bulkSelectHint.
  ///
  /// In en, this message translates to:
  /// **'Pick screenshots or photos of your payment receipts.'**
  String get bulkSelectHint;

  /// No description provided for @bulkSelectButton.
  ///
  /// In en, this message translates to:
  /// **'Choose images'**
  String get bulkSelectButton;

  /// No description provided for @bulkUploadTitle.
  ///
  /// In en, this message translates to:
  /// **'Uploading receipts'**
  String get bulkUploadTitle;

  /// No description provided for @bulkUnexpectedError.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong while processing this batch.'**
  String get bulkUnexpectedError;

  /// No description provided for @bulkUploaded.
  ///
  /// In en, this message translates to:
  /// **'Uploaded'**
  String get bulkUploaded;

  /// No description provided for @bulkUploadingCurrent.
  ///
  /// In en, this message translates to:
  /// **'Uploading {current} of {total}'**
  String bulkUploadingCurrent(int current, int total);

  /// No description provided for @bulkUploadingSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Keep the app open while images upload.'**
  String get bulkUploadingSubtitle;

  /// No description provided for @bulkSubmittingTitle.
  ///
  /// In en, this message translates to:
  /// **'Starting verification'**
  String get bulkSubmittingTitle;

  /// No description provided for @bulkSubmittingBody.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 receipt} other{{count} receipts}} submitted for verification'**
  String bulkSubmittingBody(int count);

  /// No description provided for @bulkProgress.
  ///
  /// In en, this message translates to:
  /// **'Verified'**
  String get bulkProgress;

  /// No description provided for @bulkCompletedOfTotal.
  ///
  /// In en, this message translates to:
  /// **'{completed} of {total} verified'**
  String bulkCompletedOfTotal(int completed, int total);

  /// No description provided for @bulkProcessingSubtitle.
  ///
  /// In en, this message translates to:
  /// **'We are verifying your receipts. This can take a few minutes.'**
  String get bulkProcessingSubtitle;

  /// No description provided for @bulkProcessingTitle.
  ///
  /// In en, this message translates to:
  /// **'Verifying in batches of 10'**
  String get bulkProcessingTitle;

  /// No description provided for @bulkTotal.
  ///
  /// In en, this message translates to:
  /// **'Total receipts'**
  String get bulkTotal;

  /// No description provided for @bulkVerified.
  ///
  /// In en, this message translates to:
  /// **'Verified'**
  String get bulkVerified;

  /// No description provided for @bulkFake.
  ///
  /// In en, this message translates to:
  /// **'Fake'**
  String get bulkFake;

  /// No description provided for @bulkDuplicate.
  ///
  /// In en, this message translates to:
  /// **'Duplicate'**
  String get bulkDuplicate;

  /// No description provided for @bulkNeedsReview.
  ///
  /// In en, this message translates to:
  /// **'Needs review'**
  String get bulkNeedsReview;

  /// No description provided for @bulkError.
  ///
  /// In en, this message translates to:
  /// **'Errors'**
  String get bulkError;

  /// No description provided for @bulkReal.
  ///
  /// In en, this message translates to:
  /// **'Real'**
  String get bulkReal;

  /// No description provided for @bulkFakeLabel.
  ///
  /// In en, this message translates to:
  /// **'Fake'**
  String get bulkFakeLabel;

  /// No description provided for @bulkDuplicateLabel.
  ///
  /// In en, this message translates to:
  /// **'Duplicate'**
  String get bulkDuplicateLabel;

  /// No description provided for @bulkDownloadPdf.
  ///
  /// In en, this message translates to:
  /// **'Download PDF report'**
  String get bulkDownloadPdf;

  /// No description provided for @bulkNewJob.
  ///
  /// In en, this message translates to:
  /// **'Start new batch'**
  String get bulkNewJob;

  /// No description provided for @bulkPdfSaved.
  ///
  /// In en, this message translates to:
  /// **'PDF report saved'**
  String get bulkPdfSaved;

  /// No description provided for @bulkPdfFailed.
  ///
  /// In en, this message translates to:
  /// **'Could not download the PDF report.'**
  String get bulkPdfFailed;

  /// No description provided for @bulkErrorTitle.
  ///
  /// In en, this message translates to:
  /// **'Bulk verification stopped'**
  String get bulkErrorTitle;

  /// No description provided for @bulkErrorTooMany.
  ///
  /// In en, this message translates to:
  /// **'You can verify up to 1,000 receipts at a time.'**
  String get bulkErrorTooMany;

  /// No description provided for @bulkErrorUpload.
  ///
  /// In en, this message translates to:
  /// **'An image could not be uploaded. Check your connection and try again.'**
  String get bulkErrorUpload;

  /// No description provided for @bulkErrorSubmit.
  ///
  /// In en, this message translates to:
  /// **'The batch could not be submitted. Please try again.'**
  String get bulkErrorSubmit;

  /// No description provided for @bulkErrorProgress.
  ///
  /// In en, this message translates to:
  /// **'Lost track of this batch. Please try again.'**
  String get bulkErrorProgress;

  /// No description provided for @bulkErrorResults.
  ///
  /// In en, this message translates to:
  /// **'The results could not be loaded. Please try again.'**
  String get bulkErrorResults;

  /// No description provided for @bulkErrorGeneric.
  ///
  /// In en, this message translates to:
  /// **'Bulk verification could not be completed.'**
  String get bulkErrorGeneric;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['am', 'en'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'am':
      return AppLocalizationsAm();
    case 'en':
      return AppLocalizationsEn();
  }

  throw FlutterError(
      'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
      'an issue with the localizations generation tool. Please file an issue '
      'on GitHub with a reproducible sample app and the gen-l10n configuration '
      'that was used.');
}
