// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Amharic (`am`).
class AppLocalizationsAm extends AppLocalizations {
  AppLocalizationsAm([String locale = 'am']) : super(locale);

  @override
  String get appName => 'ዬን ቨሪፋይ';

  @override
  String get loginTitle => 'ዬን ቨሪፋይ';

  @override
  String get loginSubtitle => 'ለመጀመር በGoogle ይግቡ';

  @override
  String get taglinePrimary => 'ማንኛውንም የኢትዮጵያ ባንክ ክፍያ ያረጋግጡ። በሰከንዶች።';

  @override
  String get taglineShort => 'ያረጋግጡ። ይምኑ። ያድጉ።';

  @override
  String get continueLabel => 'ቀጥል';

  @override
  String get cancelLabel => 'ሰርዝ';

  @override
  String get confirmLabel => 'አረጋግጥ';

  @override
  String get saveLabel => 'አስቀምጥ';

  @override
  String get deleteLabel => 'ሰርዝ';

  @override
  String get retryLabel => 'እንደገና ሞክር';

  @override
  String get okLabel => 'እሺ';

  @override
  String get closeLabel => 'ዝጋ';

  @override
  String get backLabel => 'ተመለስ';

  @override
  String get doneLabel => 'ተጠናቀቀ';

  @override
  String get loadingLabel => 'በመጫን ላይ…';

  @override
  String get requiredField => 'ይህ መስክ ያስፈልጋል';

  @override
  String get genericError => 'ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።';

  @override
  String get networkError => 'የኢንተርኔት ግንኙነት የለም። ኔትወርክዎን ያረጋግጡ።';

  @override
  String networkCantReachServer(String host) {
    return 'ወደ $host ማዳረስ አልተቻለም። ኢንተርኔትዎን ያረጋግጡ ወይም እንደገና ይሞክሩ።';
  }

  @override
  String get networkServerNotResponding =>
      'አገልጋዩ ምላሽ እየሰጠ አይደለም። ከጥቂት ጊዜ በኋላ እንደገና ይሞክሩ።';

  @override
  String get networkTimeoutServer =>
      'አገልጋዩ በጣም ረጅም ጊዜ እየወሰደ ነው። እባክዎ እንደገና ይሞክሩ።';

  @override
  String get networkNoRoute => 'ወደ አገልጋዩ ማዳረስ አልተቻለም። ኢንተርኔትዎን ያረጋግጡ።';

  @override
  String get networkGeneric => 'የኔትወርክ ችግር። እባክዎ እንደገና ይሞክሩ።';

  @override
  String get sessionExpired => 'ክፍለ ጊዜዎ ጊዜው አልፏል። እንደገና ይግቡ።';

  @override
  String get phoneNumber => 'ስልክ ቁጥር';

  @override
  String get phoneHint => '+251 9XX XXX XXX';

  @override
  String get phoneInvalid => 'የሚሰራ የኢትዮጵያ ስልክ ቁጥር ያስገቡ';

  @override
  String get pinIncorrect => 'የPIN ኮድ ስህተት ነው። እንደገና ይሞክሩ።';

  @override
  String get authWeakPin =>
      'PIN በጣም ደካማ ነው። 4 ወይም 6 አሃዞችን ይጠቀሙ፤ ተከታታይ ወይም የሚደጋገሙ ቁጥሮችን ያስወግዱ።';

  @override
  String pinLocked(int minutes) {
    return 'በጣም ብዙ ሙከራዎች። እንደገና በ$minutes ደቂቃ ውስጥ ይሞክሩ።';
  }

  @override
  String get errorDeviceLimit => 'በጣም ብዙ መሳሪያዎች። ከቅንብሮች ውስጥ አንዱን ያስወግዱ።';

  @override
  String get errorAccountBanned => 'ይህ መለያ ታግዷል። ድጋፍን ያግኙ።';

  @override
  String get pinSetupTitle => 'PIN ይፍጠሩ';

  @override
  String get pinSetupSubtitle => 'Yene Verify ን በየጊዜው ሲከፍቱ ይህን PIN ይጠቀሙ';

  @override
  String get pinEntryTitle => 'እንኳን ደህና መጡ';

  @override
  String get pinEntryForgot => 'PIN ረስዋል?';

  @override
  String get authTooManyAttempts => 'ብዙ ሙከራዎች። ከጥቂት ጊዜ በኋላ እንደገና ይሞክሩ።';

  @override
  String get pinTitle => 'PIN ያቀናብሩ';

  @override
  String pinSubtitle(int length) {
    return 'መለያዎን ለመጠበቅ $length አሃዝ PIN ይምረጡ';
  }

  @override
  String get pinConfirmTitle => 'PIN ያረጋግጡ';

  @override
  String get pinMismatch => 'PINs አይዛመዱም። እንደገና ይሞክሩ።';

  @override
  String pinWrong(int attemptsLeft) {
    return 'PIN ትክክል አይደለም። $attemptsLeft ሙከራ ቀርቷል።';
  }

  @override
  String get enterPin => 'PINዎን ያስገቡ';

  @override
  String get biometricTitle => 'ባዮሜትሪክ መክፈቻ አንቃ';

  @override
  String get biometricSubtitle =>
      'በፍጥነት እና ደህንነቱ በተጠበቀ ሁኔታ ለመክፈት የጣት አሻራ ወይም Face ID ይጠቀሙ።';

  @override
  String get biometricEnable => 'ባዮሜትሪክ አንቃ';

  @override
  String get biometricSkip => 'አሁን ዝለል';

  @override
  String get biometricPrompt => 'ማንነትዎን ያረጋግጡ';

  @override
  String get biometricFailed => 'ባዮሜትሪክ ማረጋገጥ አልተሳካም። PINዎን ይጠቀሙ።';

  @override
  String get verifyTitle => 'ክፍያ ያረጋግጡ';

  @override
  String get verifySubtitle => 'የደንበኛውን የክፍያ ማረጋገጫ ፎቶ ያንሱ ወይም ይስቀሉ።';

  @override
  String get takePhoto => 'ፎቶ አንሳ';

  @override
  String get uploadImage => 'ምስል ስቀል';

  @override
  String get choosePhotoSource => 'የደረሰኝ ፎቶ አክል';

  @override
  String get takePhotoDescription => 'የክፍያ ማረጋገጫ ስክሪኑን ያንሱ';

  @override
  String get uploadImageDescription => 'ከማዕከለ-ስዕሎት ያለ ፎቶ ይምረጡ';

  @override
  String get verificationPending => 'በማረጋገጥ ላይ…';

  @override
  String verificationPendingDetail(String bank) {
    return 'ደረሰኙን ከ$bank ጋር እየፈተሽን ነው። ይህ ከ10 ሰከንድ ያነሰ ጊዜ ይወስዳል።';
  }

  @override
  String get verdictVerified => 'ተረጋግጧል';

  @override
  String get verdictFake => 'ውሸት';

  @override
  String get verdictDuplicate => 'ተባዝቷል';

  @override
  String get verdictPending => 'በጥበቃ ላይ';

  @override
  String get verdictNeedsReview => 'ግምገማ';

  @override
  String get verdictError => 'ስህተት';

  @override
  String get verdictVerifiedMessage => 'ይህ ደረሰኝ ትክክለኛ ነው።';

  @override
  String verdictDuplicateMessage(String date) {
    return 'ይህ ደረሰኝ ቀደም ሲል $date ተረጋግጧል።';
  }

  @override
  String verdictErrorMessage(String bank) {
    return 'አሁን ወደ $bank ማዳረስ አልተቻለም። እንደገና ይሞክሩ።';
  }

  @override
  String get transactionReference => 'የግብይት ማጣቀሻ';

  @override
  String get transactionAmount => 'መጠን';

  @override
  String get transactionDate => 'ቀን';

  @override
  String get transactionBank => 'ባንክ';

  @override
  String get transactionSender => 'ላኪ';

  @override
  String get transactionReceiver => 'ተቀባይ';

  @override
  String get transactionsTitle => 'ግብይቶች';

  @override
  String get noTransactionsTitle => 'ምንም ማረጋገጫ የለም';

  @override
  String get noTransactionsBody => 'የተረጋገጡ ክፍያዎች እዚህ ይታያሉ።';

  @override
  String get verifyFirst => 'ክፍያ ያረጋግጡ';

  @override
  String get homeTitle => 'መነሻ';

  @override
  String get analyticsTitle => 'ትንታኔ';

  @override
  String get profileTitle => 'መገለጫ';

  @override
  String get settingsTitle => 'ቅንብሮች';

  @override
  String get historyTitle => 'ታሪክ';

  @override
  String get subMerchantsTitle => 'ቡድን';

  @override
  String get addSubMerchant => 'የቡድን አባል አክል';

  @override
  String get noSubMerchantsTitle => 'ምንም የቡድን አባላት የሉም';

  @override
  String get noSubMerchantsBody => 'ካሽ ሰጭዎችን ወይም ቅርንጫፍ ሰራተኞችን ክፍያ ለማረጋገጥ ያክሉ።';

  @override
  String creditsRemaining(int count) {
    return '$count ክሬዲቶች ቀርተዋል';
  }

  @override
  String creditsLow(int count) {
    return 'ትንሽ ክሬዲቶች ብቻ ቀርተዋል ($count)። ጥቅሉን ያድሱ።';
  }

  @override
  String get creditsEmpty => 'ደረሰኞችን ማረጋገጥ ለመቀጠል ጥቅሉን ያድሱ።';

  @override
  String get creditsUnlimited => 'ያልተገደበ';

  @override
  String get renewPackage => 'ጥቅሉን አድስ';

  @override
  String get billingTitle => 'ደንበኝነት';

  @override
  String get billingCurrentPlan => 'አሁን ያለው እቅድ';

  @override
  String billingPaymentInstructions(String amount) {
    return '$amount ወደ ታች ወዳለው መለያ ያስተላልፉ፣ ከዚያም የክፍያ ስክሪን ፎቶ ይስቀሉ።';
  }

  @override
  String get billingUploadProof => 'የክፍያ ማረጋገጫ ስቀል';

  @override
  String get billingVerifying => 'ክፍያዎን እያረጋገጥን…';

  @override
  String get billingSuccess => 'ክፍያ ተረጋግጧል። እቅድዎ አሁን ነቅቷል።';

  @override
  String get billingFailed => 'ክፍያ ሊረጋገጥ አልቻለም። ድጋፍ ያግኙ።';

  @override
  String get billingNeedsReview => 'ክፍያዎ በግምገማ ላይ ነው። በቅርቡ እናሳውቅዎታለን።';

  @override
  String get planFree => 'ነፃ';

  @override
  String get planPremium => 'ፕሪሚየም';

  @override
  String get planBusiness => 'ቢዝነስ';

  @override
  String get planBusinessPro => 'ቢዝነስ ፕሮ';

  @override
  String get planApiIntegration => 'API ውህደት';

  @override
  String planVerificationsPerMonth(int count) {
    return '$count ማረጋገጫዎች / ወር';
  }

  @override
  String get planUnlimitedVerifications => 'ያልተገደበ ማረጋገጫዎች';

  @override
  String get notificationsTitle => 'ማሳወቂያዎች';

  @override
  String get noNotificationsTitle => 'ሁሉም ወቅታዊ ነው';

  @override
  String get noNotificationsBody => 'አዲስ ማሳወቂያዎች የሉም።';

  @override
  String get logoutLabel => 'ውጣ';

  @override
  String get logoutConfirmTitle => 'ይወጡ?';

  @override
  String get logoutConfirmBody => 'ለመግባት ማንነትዎን ማረጋገጥ ያስፈልግዎታል።';

  @override
  String get deviceThisDevice => 'ይህ መሳሪያ';

  @override
  String get deviceRevoke => 'መሳሪያ አስወግድ';

  @override
  String get deviceRevokeConfirm => 'ይህን መሳሪያ ያስወግዱ? ዳግም ማረጋገጥ ያስፈልጋል።';

  @override
  String get businessName => 'የንግድ ስም';

  @override
  String get businessType => 'የንግድ ዓይነት';

  @override
  String get onboardingMerchantTitle => 'ንግድዎን እናስተካክል';

  @override
  String get onboardingMerchantSubtitle =>
      'የYene Verify ተሞክሮዎን ለማበጀት ይህን እንጠቀምበታለን';

  @override
  String get businessNameHint => 'ለምሳሌ፦ ሰላም ካፌ፣ አዲስ ኤሌክትሮኒክስ';

  @override
  String get businessNameRequired => 'የንግድ ስም ያስገቡ';

  @override
  String get businessNameTooShort => 'የንግድ ስም ቢያንስ 2 ፊደሎች መሆን አለበት';

  @override
  String get businessNameTooLong => 'የንግድ ስም ከ80 ፊደሎች መብለጥ የለበትም';

  @override
  String get addMoreDetails => 'ተጨማሪ ዝርዝሮችን ያክሉ';

  @override
  String get businessTypeCafe => 'ካፌ';

  @override
  String get businessTypeRestaurant => 'ምግብ ቤት';

  @override
  String get businessTypeRetail => 'ችርቻሮ';

  @override
  String get businessTypeServices => 'አገልግሎቶች';

  @override
  String get businessTypeOther => 'ሌላ';

  @override
  String get tinLabel => 'TIN (የታክስ መለያ)';

  @override
  String get addressLabel => 'አድራሻ';

  @override
  String get cityLabel => 'ከተማ';

  @override
  String get createBusiness => 'ንግድ ይፍጠሩ';

  @override
  String get onboardingSuccessTitle => 'ሁሉም ዝግጁ ነው';

  @override
  String onboardingSuccessSubtitle(String businessName) {
    return 'ንግድዎ $businessName አሁን በYene Verify ላይ ነው።';
  }

  @override
  String get inviteTitle => 'ተጋብዘዋል';

  @override
  String inviteBody(String merchantName) {
    return '$merchantName ቡድናቸውን እንዲቀላቀሉ ጋብዘውዎታል';
  }

  @override
  String inviteBranch(String branchLabel) {
    return 'ቅርንጫፍ፦ $branchLabel';
  }

  @override
  String get inviteAbility => 'ለዚህ ንግድ ክፍያዎችን ማረጋገጥ ይችላሉ።';

  @override
  String get inviteCodeLabel => 'ከSMS የመጣውን ኮድ ያስገቡ';

  @override
  String get inviteCodeHint => 'የግብዣ ኮድዎን ይለጥፉ';

  @override
  String get acceptInvite => 'ግብዣውን ተቀበል';

  @override
  String get declineInvite => 'አትቀበል';

  @override
  String get declineInviteConfirmTitle => 'ይህን ግብዣ ውድቅ ይላሉ?';

  @override
  String declineInviteConfirmBody(String merchantName) {
    return 'ወደ $merchantName ለመቀላቀል አዲስ ግብዣ ያስፈልግዎታል።';
  }

  @override
  String inviteExpired(String merchantName) {
    return 'ይህ ግብዣ ጊዜው አልፏል። ከ$merchantName አዲስ ይጠይቁ።';
  }

  @override
  String get inviteConsumed => 'ይህ ግብዣ አስቀድሞ ጥቅም ላይ ውሏል።';

  @override
  String get inviteInvalid => 'ኮዱ አልተስማማም። SMSውን ይመልከቱ።';

  @override
  String get fullName => 'ሙሉ ስም';

  @override
  String get language => 'ቋንቋ';

  @override
  String get languageEnglish => 'English';

  @override
  String get languageAmharic => 'አማርኛ';

  @override
  String get darkMode => 'ጨለማ ሁነታ';

  @override
  String appVersion(String version) {
    return 'ስሪት $version';
  }

  @override
  String get copyReference => 'ማጣቀሻ ቅዳ';

  @override
  String get copied => 'ተቀድቷል!';

  @override
  String get shareLabel => 'አጋራ';

  @override
  String get exportLabel => 'ወደ ውጭ ላክ';

  @override
  String get filterLabel => 'አጣራ';

  @override
  String get searchLabel => 'ፈልግ';

  @override
  String get searchHint => 'ግብይቶችን ፈልግ…';

  @override
  String noSearchResults(String query) {
    return 'ለ\"$query\" ምንም ውጤት የለም';
  }

  @override
  String get dateRangeLabel => 'የቀን ክልል';

  @override
  String get bankLabel => 'ባንክ';

  @override
  String get allBanks => 'ሁሉም ባንኮች';

  @override
  String get bankCbe => 'የኢትዮጵያ ንግድ ባንክ';

  @override
  String get bankTelebirr => 'ቴሌብር';

  @override
  String get bankAwash => 'ዓዋሽ ባንክ';

  @override
  String get bankDashen => 'ዳሸን ባንክ';

  @override
  String get bankAbyssinia => 'አቢሲኒያ ባንክ';

  @override
  String get bankMpesa => 'M-Pesa';

  @override
  String get bankZemen => 'ዘመን ባንክ';

  @override
  String get insightsTitle => 'ግንዛቤዎች';

  @override
  String get insightBestProducts => 'ምርጥ ሸቀጦች';

  @override
  String get insightPeakHours => 'ከፍተኛ ሰዓቶች';

  @override
  String get insightBestDays => 'ምርጥ ቀናት';

  @override
  String get insightTrend => 'አዝማሚያ';

  @override
  String get insightRecommendations => 'ምክሮች';

  @override
  String get insightAnomalies => 'ያልተለመዱ ሁኔታዎች';

  @override
  String get noInsightsTitle => 'በቂ ዳታ የለም';

  @override
  String get noInsightsBody => 'ግንዛቤዎችን ለማግኘት ተጨማሪ ማረጋገጫዎችን ያጠናቅቁ።';

  @override
  String get insightsTabOverview => 'አጠቃላይ እይታ';

  @override
  String get insightsTabTrends => 'አዝማሚያዎች';

  @override
  String get insightsTabProducts => 'ሸቀጦች';

  @override
  String get insightsTabTips => 'ምክሮች';

  @override
  String get insightsMerchantOnlyTitle => 'ግንዛቤዎች ለንግድ ባለቤቶች ብቻ ናቸው';

  @override
  String get insightsMerchantOnlyBody =>
      'የሽያጭ ግንዛቤዎችን ለማየት የንግድ ባለቤት መለያ ይጠቀሙ።';

  @override
  String get insightsVerifications => 'ማረጋገጫዎች';

  @override
  String get insightsTotalAmount => 'ጠቅላላ መጠን';

  @override
  String get insightsAvgTransaction => 'አማካይ/ግብይት';

  @override
  String get insightsSenders => 'ላኪዎች';

  @override
  String get insightsCurrentPeriod => 'ይህ ወቅት';

  @override
  String get insightsPreviousPeriod => 'ቀዳሚ ወቅት';

  @override
  String get insightsTopProducts => 'ከፍተኛ ሸቀጦች';

  @override
  String get insightsProductsSubtitle => 'በተረጋገጠ መጠን የተደረደሩ';

  @override
  String get insightsProductsEmpty => 'እስካሁን የሸቀጥ ዳታ የለም';

  @override
  String get insightsUnlabeledProduct => 'ያልተለየ';

  @override
  String insightsVerificationCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ማረጋገጫዎች',
      zero: 'ማረጋገጫ የለም',
    );
    return '$_temp0';
  }

  @override
  String insightsShare(String percent) {
    return 'ከጠቅላላው $percent%';
  }

  @override
  String get insightsBestMonths => 'ምርጥ ወራቶች';

  @override
  String insightsTopHour(int hour) {
    return 'በብዛት የሚበዛው ሰዓት፡ $hour:00';
  }

  @override
  String get insightsPeakHoursSubtitle => 'በሰዓት የተረጋገጠ መጠን';

  @override
  String get insightsBestDaysSubtitle => 'በሳምንታዊ ቀን የተረጋገጠ መጠን';

  @override
  String get insightsAnomaliesEmpty => 'ያልተለመደ እንቅስቃሴ አልተገኘም።';

  @override
  String get insightsRecommendationsEmpty => 'አሁን ምክር የለም።';

  @override
  String get insightsAnomalySpike => 'ያልተለመደ ጭማሪ';

  @override
  String get insightsAnomalyDrop => 'ያልተለመደ ቅናሽ';

  @override
  String insightsAnomalyZScore(String score) {
    return 'Z-ውጤት $score';
  }

  @override
  String trendUp(String percent, String period) {
    return '+$percent% ካለፈው $period ጋር ሲነጻጸር';
  }

  @override
  String trendDown(String percent, String period) {
    return '-$percent% ካለፈው $period ጋር ሲነጻጸር';
  }

  @override
  String get periodWeek => 'ሳምንት';

  @override
  String get periodMonth => 'ወር';

  @override
  String get auditLogTitle => 'የኦዲት ምዝገባ';

  @override
  String get permissionCameraTitle => 'የካሜራ ፈቃድ ያስፈልጋል';

  @override
  String get permissionCameraBody =>
      'ዬን ቨሪፋይ የክፍያ ፎቶዎችን ለማንሳት የካሜራ ፈቃድ ያስፈልገዋል።';

  @override
  String get permissionGalleryTitle => 'የፎቶ ማዕከለ-ስዕሎት ፈቃድ ያስፈልጋል';

  @override
  String get permissionGalleryBody =>
      'ዬን ቨሪፋይ ፎቶዎችን ለመስቀል የፎቶ ማዕከለ-ስዕሎት ፈቃድ ያስፈልገዋል።';

  @override
  String get permissionOpenSettings => 'ቅንብሮች ክፈት';

  @override
  String get onboardingStep1Title => 'ክፍያዎችን ወዲያውኑ ያረጋግጡ';

  @override
  String get onboardingStep1Body =>
      'ማንኛውንም የኢትዮጵያ ባንክ ደረሰኝ ፎቶ ያንሱ እና ውጤቱን በ10 ሰከንድ ያነሰ ጊዜ ያግኙ።';

  @override
  String get onboardingStep2Title => 'የክፍያ ማጭበርበርን ያስቁ';

  @override
  String get onboardingStep2Body =>
      'ተመሳሳይ ደረሰኝ ሁለት ጊዜ ጥቅም ላይ ከዋለ ቢዝነስዎን የሚከላከለው የድብልቅ ደረሰኝ ፍለጋ።';

  @override
  String get onboardingStep3Title => 'በግንዛቤዎች ያድጉ';

  @override
  String get onboardingStep3Body =>
      'ከፍተኛ ሰዓቶችዎን፣ ምርጥ ምርቶችዎን እና የሽያጭ አዝማሚያዎችዎን ያውቁ።';

  @override
  String get getStarted => 'ጀምር';

  @override
  String get learnMoreLabel => 'ተጨማሪ ይወቁ';

  @override
  String get authComingSoon => 'የምስገት ፍሰት — በStep 21 ይመጣል';

  @override
  String get debugDesignSystem => 'ዴበግ: የንድፍ ስርዓት';

  @override
  String get verifyHeading => 'ክፍያ ያረጋግጡ';

  @override
  String get verifyHeadingSubtitle =>
      'የደንበኛውን የባንክ ማረጋገጫ ፎቶ ያንሱ ወይም ይስቀሉ — በሰከንዶች ውስጥ ያረጋግጡ።';

  @override
  String get takePhotoCardSubtitle => 'ማረጋገጫውን በካሜራዎ ያንሱ';

  @override
  String get uploadImageCardSubtitle => 'ከማዕከለ-ስዕሎትዎ ስክሪንሾት ይምረጡ';

  @override
  String verificationsRemaining(int count) {
    return '$count ማረጋገጫዎች ቀርተውዎታል።';
  }

  @override
  String get unlimitedVerifications => 'ያልተገደበ ማረጋገጫ';

  @override
  String get preparingImage => 'ምስሉ እየተዘጋጀ ነው…';

  @override
  String uploadingPercent(int percent) {
    return 'እየተሰቀለ ነው… $percent%';
  }

  @override
  String get verifyTakesSeconds => 'ጥቂት ሰከንዶች ይወስዳል…';

  @override
  String get verifyStillWorking => 'አሁንም እያረጋገጠ ነው…';

  @override
  String get verifyPendingBody =>
      'እያረጋገጠ ነው — ለአንዳንድ ባንኮች እስከ አንድ ደቂቃ ሊወስድ ይችላል።';

  @override
  String get refreshNow => 'አሁን አድስ';

  @override
  String get checkTransactions => 'ግብይቶችን ይመልከቱ';

  @override
  String get verifyTooLong => 'ማረጋገጫው ብዙ ጊዜ እየወሰደ ነው። ከአንድ ደቂቃ በኋላ ይመልከቱ።';

  @override
  String get errorImageTooLarge => 'ምስሉ በጣም ትልቅ ነው። ያነሰ ስክሪንሾት ይሞክሩ።';

  @override
  String get errorInvalidImageType => 'ልክ ያልሆነ የምስል ቅርጸት። JPEG ወይም PNG ይጠቀሙ።';

  @override
  String get errorUploadMismatch => 'የሰቀለው ምስል ማረጋገጫ አልተሳካም። በድጋሚ ይሞክሩ።';

  @override
  String get errorUploadIncomplete => 'ስቀላው አልተጠናቀቀም። ግንኙነትዎን ይመልከቱ።';

  @override
  String get errorCreditsExhausted => 'ክሬዲትዎ አልቋል። ለመቀጠል ይሙሉ።';

  @override
  String get errorBankNotDetected =>
      'በዚህ ደረሰኝ ውስጥ ባንኩን ማወቅ አልቻልንም። ግልጽ ፎቶ ይሞክሩ።';

  @override
  String get cameraNotAvailable => 'ካሜራ አይገኝም። በምትኩ “ምስል ይስቀሉ” ይጠቀሙ።';

  @override
  String get cameraAccessNeeded => 'የካሜራ ፍቃድ ያስፈልጋል';

  @override
  String get cameraAccessBody => 'ደረሰኞችን ለማንሳት በስርዓት ቅንብሮችዎ ውስጥ የካሜራ ፍቃድ ይስጡ።';

  @override
  String get photoAccessNeeded => 'የፎቶ ፍቃድ ያስፈልጋል';

  @override
  String get photoAccessBody => 'የደረሰኝ ምስል ለመምረጥ በስርዓት ቅንብሮችዎ ውስጥ የፎቶ ፍቃድ ይስጡ።';

  @override
  String get openSettings => 'ቅንብሮችን ይክፈቱ';

  @override
  String get usePhoto => 'ፎቶውን ተጠቀም';

  @override
  String get retakePhoto => 'እንደገና አንሳ';

  @override
  String get switchCamera => 'ካሜራ ቀይር';

  @override
  String get toggleFlash => 'ፍላሽ ቀይር';

  @override
  String get galleryUnavailable => 'ማዕከለ-ስዕሎትዎን መክፈት አልቻልንም። በድጋሚ ይሞክሩ።';

  @override
  String get verdictTitle => 'የማረጋገጫ ውጤት';

  @override
  String get backToVerify => 'ወደ ማረጋገጫ ተመለስ';

  @override
  String get verdictPlaceholderNote =>
      'የደረሰኝ ቅድመ-እይታ፣ ማጋራት እና ድጋሚ ሙከራ በክፍል 2 ይመጣሉ።';

  @override
  String get statusPending => 'በሂደት ላይ';

  @override
  String get statusVerified => 'ተረጋግጧል';

  @override
  String get statusFake => 'ሐሰት';

  @override
  String get statusDuplicate => 'ተደጋጋሚ';

  @override
  String get statusNeedsReview => 'ግምገማ ይፈልጋል';

  @override
  String get statusError => 'ስህተት';

  @override
  String get viewPlans => 'እቅዶችን ይመልከቱ';

  @override
  String get verdictVerifiedLabel => 'ክፍያ ተረጋግጧል።';

  @override
  String get verdictFakeLabel => 'ሐሰተኛ ደረሰኝ።';

  @override
  String get verdictDuplicateLabel => 'አስቀድሞ ተረጋግጧል';

  @override
  String get verdictReviewLabel => 'በግምገማ ላይ';

  @override
  String get verdictErrorLabel => 'ማረጋገጫ አልተሳካም';

  @override
  String verdictVerifiedSubtitle(String name) {
    return 'በ$name የተከፈለ';
  }

  @override
  String get verdictFakeSubtitle => 'ይህ ደረሰኝ በባንኩ አገልጋይ ላይ አልተገኘም።';

  @override
  String get verdictFakeMessage => 'ባንኩ ይህ መጠቀስ እንደሌለ ያረጋግጣል።';

  @override
  String get verdictTryAgainTitle => 'ማረጋገጫ ተራዘመ።';

  @override
  String get verdictTryAgainMessage =>
      'ባንኩን በግልጽ ማገናኘት አልቻልንም። ይህ ስለ ደንበኛዎ ብይን አይደለም። እባክዎ እንደገና ይሞክሩ።';

  @override
  String verdictDuplicateSubtitle(String date) {
    return 'ይህ ደረሰኝ ቀድሞ በ$date ተረጋግጧል።';
  }

  @override
  String get verdictReviewSubtitle => 'የቡድን አባል ይህን ደረሰኝ በ24 ሰዓት ውስጥ ይገመግማል።';

  @override
  String get verdictReviewSupplementarySubtitle =>
      'ይህን ደረሰኝ ለማረጋገጥ የበለጠ ግልጽ ፎቶ ያስፈልገናል።';

  @override
  String get verdictReviewFixTitle => 'ደረሰኙን እንደገና ያንሱ';

  @override
  String get verdictReviewRetakeHint =>
      'ሙሉ ደረሰኙ በፎቶው ውስጥ እንዲገባ፣ ጠፍጣፋ ሆኖ እንዲቆይ እና በበቂ ብርሃን እንዲታይ ያድርጉ።';

  @override
  String get verdictBankLabel => 'ባንክ';

  @override
  String get verdictReferenceLabel => 'ማጣቀሻ';

  @override
  String get verdictSenderLabel => 'ላኪ';

  @override
  String get verdictReceiverLabel => 'ተቀባይ';

  @override
  String get verdictPaidAtLabel => 'የተከፈለበት';

  @override
  String get verdictVerifiedAtLabel => 'የተረጋገጠበት';

  @override
  String get verdictDurationLabel => 'ቆይታ';

  @override
  String get verdictFirstVerifiedLabel => 'በመጀመሪያ የተረጋገጠበት';

  @override
  String get verdictFirstVerifiedHint => 'ዋናውን ደረሰኝ ለማየት ይንኩ።';

  @override
  String verdictDurationSeconds(String seconds) {
    return '$seconds ሰከንድ';
  }

  @override
  String get verdictDoneButton => 'ተጠናቀቀ';

  @override
  String get verdictTryAgainButton => 'እንደገና ሞክር';

  @override
  String get verdictReportButton => 'ችግር አሳውቅ';

  @override
  String get verdictViewOriginalButton => 'ዋናውን ይመልከቱ';

  @override
  String get verdictViewReceiptButton => 'ደረሰኙን ይመልከቱ';

  @override
  String get verdictCopySuccess => 'ማጣቀሻ ተቀድቷል';

  @override
  String get verdictStillVerifying => 'አሁንም እያረጋገጠ ነው…';

  @override
  String get verdictReportTitle => 'ችግር አሳውቅ';

  @override
  String get verdictReportBody => 'በዚህ ማረጋገጫ ላይ ያለውን ችግር ይንገሩን። ቡድናችን ይገመግማል።';

  @override
  String get verdictReportReasonHint => 'ችግሩ ምንድን ነው?';

  @override
  String get verdictReportReasonRequired => 'ከመላክዎ በፊት ችግሩን ይግለጹ።';

  @override
  String get verdictReportSubmitButton => 'ሪፖርት ላክ';

  @override
  String get verdictReportSubmitted => 'ሪፖርቱ ተልኳል። እንመለከተዋለን።';

  @override
  String get verdictCancelButton => 'ሰርዝ';

  @override
  String get verdictReviewNotificationInfo => 'ግምገማው ሲጠናቀቅ ማሳወቂያ ይደርስዎታል።';

  @override
  String get verdictReceiptUnavailable => 'የደረሰኝ ምስል አይገኝም';

  @override
  String get verdictReceiptRetry => 'ምስሉን እንደገና ጫን';

  @override
  String get verdictOriginalUnavailable => 'ይህ ደረሰኝ የሌላ ንግድ ነው።';

  @override
  String get verdictErrorBankNotDetected =>
      'በዚህ ደረሰኝ ላይ ባንኩን ማወቅ አልቻልንም። ግልጽ ፎቶ ይሞክሩ።';

  @override
  String get verdictErrorBankTimeout => 'የባንኩ አገልጋይ አሁን ቀርፋፋ ነው። እንደገና ይሞክሩ።';

  @override
  String get verdictErrorBankUnavailable => 'ባንኩ አሁን አይገኝም። በኋላ ይሞክሩ።';

  @override
  String get verdictErrorOcrEmpty => 'ይህን ደረሰኝ ማንበብ አልቻልንም። ግልጽ ፎቶ ይሞክሩ።';

  @override
  String get verdictErrorDefault => 'ችግር ተፈጥሯል። እንደገና ይሞክሩ።';

  @override
  String get verdictConfigureAccount => 'አሁን ያዘጋጁ';

  @override
  String get verdictConfigureAccountTitle => 'የባንክ መለያ መረጃዎን ያክሉ';

  @override
  String get navHome => 'መነሻ';

  @override
  String get navVerify => 'አረጋግጥ';

  @override
  String get navTransactions => 'ግብይቶች';

  @override
  String get navInsights => 'ግንዛቤዎች';

  @override
  String get navProfile => 'መገለጫ';

  @override
  String greetingMorning(String name) {
    return 'እንደምን አደሩ፣ $name';
  }

  @override
  String greetingAfternoon(String name) {
    return 'እንደምን ዋሉ፣ $name';
  }

  @override
  String greetingEvening(String name) {
    return 'እንደምን አመሹ፣ $name';
  }

  @override
  String get dashboardWelcomeBack => 'እንኳን ደህና መጡ';

  @override
  String get dashboardBusinessFallback => 'የእርስዎ ንግድ';

  @override
  String dashboardCreditsLeft(int count) {
    return '$count ማረጋገጫዎች ቀርተዋል';
  }

  @override
  String get dashboardUnlimited => 'ያልተገደበ ማረጋገጫ';

  @override
  String get dashboardTopUp => 'ክሬዲት ይሙሉ';

  @override
  String get dashboardThisMonth => 'በዚህ ወር';

  @override
  String get dashboardVerifications => 'ማረጋገጫዎች';

  @override
  String get dashboardRange7 => 'ባለፉት 7 ቀናት';

  @override
  String get dashboardRange30 => 'ባለፉት 30 ቀናት';

  @override
  String get dashboardRange90 => 'ባለፉት 90 ቀናት';

  @override
  String get dashboardRange365 => 'ባለፉት 12 ወራት';

  @override
  String get dashboardQuickVerifyTitle => 'ክፍያ ያረጋግጡ';

  @override
  String get dashboardQuickVerifyBody => 'የባንክ ደረሰኝ ይቃኙ';

  @override
  String get dashboardQuickHistoryTitle => 'ግብይቶች';

  @override
  String get dashboardQuickHistoryBody => 'ሁሉም ማረጋገጫዎች በአንድ ቦታ';

  @override
  String get dashboardRecentTitle => 'የቅርብ እንቅስቃሴ';

  @override
  String get dashboardSeeAll => 'ሁሉንም ይመልከቱ';

  @override
  String get dashboardEmptyTitle => 'እስካሁን ማረጋገጫ የለም';

  @override
  String get dashboardEmptyBody => 'የተረጋገጡ ክፍያዎች እዚህ ይታያሉ።';

  @override
  String get dashboardStaleBanner => 'የተወሰነ መረጃ ሊጫን አልቻለም። ለማደስ ይንኩ።';

  @override
  String get dashboardErrorBody => 'ዳሽቦርድዎን ማምጣት አልቻልንም።';

  @override
  String get dashboardNotifications => 'ማሳወቂያዎች';

  @override
  String get dashboardInboxSoon => 'የማሳወቂያ ሳጥንዎ በደረጃ 26 ይመጣል።';

  @override
  String get dashboardBillingSoon => 'የክፍያ አስተዳደር በደረጃ 25 ይመጣል።';

  @override
  String get shellComingSoon => 'በቅርቡ ይመጣል';

  @override
  String get shellHistoryBody => 'ሙሉ የግብይት ታሪክ በደረጃ 24 ይመጣል።';

  @override
  String get shellInsightsBody => 'ግንዛቤዎች በደረጃ 26 ይመጣሉ።';

  @override
  String get shellProfileBody => 'መገለጫ እና ቅንብሮች በደረጃ 27 ይመጣሉ።';

  @override
  String get relativeTimeJustNow => 'አሁን';

  @override
  String relativeTimeMinutes(int count) {
    return 'ከ$count ደቂቃ በፊት';
  }

  @override
  String relativeTimeHours(int count) {
    return 'ከ$count ሰዓት በፊት';
  }

  @override
  String get relativeTimeYesterday => 'ትናንት';

  @override
  String relativeTimeDays(int count) {
    return 'ከ$count ቀን በፊት';
  }

  @override
  String get transactionsSearchHint => 'ማጣቀሻ ወይም መጠን ይፈልጉ';

  @override
  String get transactionsFilterTitle => 'ማጣሪያዎች';

  @override
  String get transactionsFilterBank => 'ባንክ';

  @override
  String get transactionsFilterRange => 'የቀን ክልል';

  @override
  String get transactionsApply => 'ተግብር';

  @override
  String get transactionsClearAll => 'ሁሉንም አጽዳ';

  @override
  String get transactionsStatusAll => 'ሁሉም';

  @override
  String get transactionsStatusVerified => 'የተረጋገጠ';

  @override
  String get transactionsStatusFake => 'ሐሰተኛ';

  @override
  String get transactionsStatusDuplicate => 'ተደጋጋሚ';

  @override
  String get transactionsStatusReview => 'በግምገማ';

  @override
  String get transactionsStatusError => 'ስህተት';

  @override
  String get transactionsEmptyTitle => 'ግብይት አልተገኘም';

  @override
  String get transactionsEmptyBody => 'ሌላ ማጣሪያ ወይም ፍለጋ ይሞክሩ።';

  @override
  String get transactionsEmptyAction => 'ማጣሪያዎችን አጽዳ';

  @override
  String get transactionsLoadMoreError => 'ተጨማሪ ማምጣት አልተቻለም። ለመድገም ይንኩ።';

  @override
  String get transactionsNoMore => 'ተጨማሪ ውጤት የለም';

  @override
  String get transactionsRangeYear => 'በዚህ ዓመት';

  @override
  String get transactionsRangeAll => 'ሁሉም ጊዜ';

  @override
  String get teamActiveSection => 'ንቁ የቡድን አባላት';

  @override
  String get teamPendingSection => 'በመጠባበቅ ላይ ያሉ ግብዣዎች';

  @override
  String get teamInviteHeading => 'ክፍያዎችን እንዲያረጋግጥ አንድ ሰው ይጋብዙ';

  @override
  String get teamInviteSubtitle =>
      'የሚገቡበትን ኢሜይል ያስገቡ። ለመቀበል የግብዣ አገናኝ ይደርሳቸዋል።';

  @override
  String get teamEmailLabel => 'የኢሜይል አድራሻ';

  @override
  String get teamEmailHint => 'name@example.com';

  @override
  String get teamEmailInvalid => 'ትክክለኛ የኢሜይል አድራሻ ያስገቡ';

  @override
  String get teamPhoneLabel => 'የስልክ ቁጥር';

  @override
  String get teamPhoneHint => '+2519XXXXXXXX';

  @override
  String get teamNameLabel => 'ስም (አማራጭ) — ስማቸው ማን ነው?';

  @override
  String get teamBranchLabel => 'የቅርንጫፍ መግለጫ (አማራጭ)';

  @override
  String get teamBranchHint => 'ለምሳሌ፣ ቦሌ ቅርንጫፍ፣ ዋና ቆጣሪ';

  @override
  String get teamSendInvite => 'ግብዣ ላክ';

  @override
  String get teamPhoneInvalid => 'ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ';

  @override
  String get teamInviteTitle => 'የቡድን አባል ይጋብዙ';

  @override
  String get teamInviteSuccessTitle => 'ግብዣ ተልኳል';

  @override
  String get teamShareInviteLink => 'የግብዣ አገናኝ አጋራ';

  @override
  String get teamInviteAcceptHint => 'ከተቀበሉ በኋላ በቡድን ዝርዝርዎ ውስጥ ይታያሉ።';

  @override
  String get teamDone => 'ተከናውኗል';

  @override
  String get teamUpgrade => 'አሻሽል';

  @override
  String get teamUpgradeBody =>
      'በአሁኑ እቅድዎ ሁሉንም የቡድን ቦታዎች ተጠቅመዋል። ተጨማሪ ሰዎችን ለማከል ያሻሽሉ።';

  @override
  String get teamCapFree => 'የFREE እቅድ 1 የቡድን አባል ብቻ ይፈቅዳል። ተጨማሪ ለማከል ያሻሽሉ።';

  @override
  String get teamCapPremium =>
      'የPREMIUM እቅድ 1 የቡድን አባል ብቻ ይፈቅዳል። ተጨማሪ ለማከል ያሻሽሉ።';

  @override
  String get teamCapBusiness =>
      'የBUSINESS እቅድ 10 የቡድን አባላት ይፈቅዳል። ተጨማሪ ለማከል ያሻሽሉ።';

  @override
  String get teamCapGeneric => 'የእቅድዎ የቡድን ገደብ ደርሷል። ተጨማሪ ለማከል ያሻሽሉ።';

  @override
  String get teamStatusActive => 'ንቁ';

  @override
  String get teamStatusInvited => 'ተጋብዟል';

  @override
  String get teamStatusSuspended => 'ታግዷል';

  @override
  String get teamStatusRemoved => 'ተወግዷል';

  @override
  String get teamResend => 'እንደገና ላክ';

  @override
  String get teamRevoke => 'ሰርዝ';

  @override
  String get teamRevokeConfirmTitle => 'ይህን ግብዣ ይሰረዝ?';

  @override
  String get teamRevokeConfirmBody => 'በአሁኑ የግብዣ አገናኝ መቀላቀል አይችሉም።';

  @override
  String get teamResendSuccess => 'ግብዣ እንደገና ተልኳል';

  @override
  String get teamResendFailed => 'ግብዣውን እንደገና መላክ አልተቻለም። እንደገና ይሞክሩ።';

  @override
  String get teamRemove => 'ከቡድን አስወግድ';

  @override
  String get teamRemoveConfirmBody =>
      'ከእንደዚህ በኋላ ክፍያዎችን ማረጋገጥ አይችሉም። ያለፉ ማረጋገጫዎቻቸው በታሪክዎ ውስጥ ይቆያሉ።';

  @override
  String get teamRemoveSuccess => 'የቡድን አባል ተወግዷል';

  @override
  String get teamRemoveFailed => 'ይህን የቡድን አባል ማስወገድ አልተቻለም። እንደገና ይሞክሩ።';

  @override
  String get teamAlreadyMember => 'ይህ ስልክ አስቀድሞ በቡድንዎ ውስጥ ነው';

  @override
  String get teamDetailTitle => 'የቡድን አባል';

  @override
  String get teamNotJoined => 'ግብዣ በመጠባበቅ ላይ — አልተቀላቀሉም';

  @override
  String get teamJoinedLabel => 'የተቀላቀሉበት';

  @override
  String get teamLastActiveLabel => 'መጨረሻ ንቁ';

  @override
  String get teamChangeBranch => 'የቅርንጫፍ መግለጫ ቀይር';

  @override
  String get teamBranchSaved => 'የቅርንጫፍ መግለጫ ተሻሽሏል';

  @override
  String get teamSave => 'አስቀምጥ';

  @override
  String get teamCancel => 'ተወው';

  @override
  String get teamNoBranch => 'የቅርንጫፍ መግለጫ የለም';

  @override
  String get teamUnknown => 'የቡድን አባል';

  @override
  String get profileAccountSection => 'መለያ';

  @override
  String get profileEditBusiness => 'የንግድ መረጃ አስተካክል';

  @override
  String get profileChangePin => 'PIN ቀይር';

  @override
  String get profileTeamSection => 'ቡድን';

  @override
  String get profileManageTeam => 'ቡድን አስተዳድር';

  @override
  String get profileSubscriptionSection => 'ደንበኝነት';

  @override
  String get profilePreferencesSection => 'ምርጫዎች';

  @override
  String get profileTheme => 'ገጽታ';

  @override
  String get profileThemeSystem => 'የስርዓቱ';

  @override
  String get profileThemeLight => 'ብሩህ';

  @override
  String get profileThemeDark => 'ጨለማ';

  @override
  String get profileNotifications => 'ማሳወቂያዎች';

  @override
  String get profileSupportSection => 'ድጋፍ';

  @override
  String get profileHelpCenter => 'የእርዳታ ማዕከል';

  @override
  String get profileContactSupport => 'ድጋፍን ያግኙ';

  @override
  String get profileSignOut => 'ውጣ';

  @override
  String get profileSignOutConfirmTitle => 'ከYene Verify ይውጡ?';

  @override
  String get profileSignOutConfirmBody => 'እንደገና በGoogle መግባት ይኖርብዎታል።';

  @override
  String get profileComingSoon => 'በቅርቡ';

  @override
  String get profileVerificationAccounts => 'የማረጋገጫ መለያዎች';

  @override
  String get profileVerificationAccountsSubtitle =>
      'ክፍያዎችን ለማረጋገጥ የሚያገለግሉ የባንክ መለያዎች';

  @override
  String get verificationAccountsTitle => 'የማረጋገጫ መለያዎች';

  @override
  String get verificationAccountsIntro =>
      'እነዚህ ቁጥሮች በደረሰኞች ላይ አይታዩም። ከእነዚህ ባንኮች የሚመጡ ክፍያዎችን በራስ-ሰር ለማረጋገጥ አንድ ጊዜ ያስገቡ።';

  @override
  String get verificationAccountsCbe => 'የኢትዮጵያ ንግድ ባንክ (CBE)';

  @override
  String get verificationAccountsCbeLabel => 'የእርስዎ የCBE አካውንት ቁጥር';

  @override
  String get verificationAccountsAbyssinia => 'ባንክ አቢሲኒያ';

  @override
  String get verificationAccountsAbyssiniaLabel => 'የእርስዎ የአቢሲኒያ ባንክ አካውንት ቁጥር';

  @override
  String get verificationAccountsAwash => 'አዋሽ ባንክ';

  @override
  String get verificationAccountsAwashLabel => 'የእርስዎ የአዋሽ ባንክ አካውንት ቁጥር';

  @override
  String get verificationAccountsAccountHint => 'ለምሳሌ፦ 1000123456789';

  @override
  String get verificationAccountsCbeHelper =>
      'ለማረጋገጫ የመጨረሻዎቹን 8 አሃዞች ብቻ እንጠቀማለን።';

  @override
  String get verificationAccountsAbyssiniaHelper =>
      'ለማረጋገጫ የመጨረሻዎቹን 5 አሃዞች ብቻ እንጠቀማለን።';

  @override
  String get verificationAccountsAwashHelper =>
      'ይህን ቁጥር አካውንትዎን ለመፈለግ እንጠቀማለን።';

  @override
  String get verificationAccountsInvalidLength => 'ከ10 እስከ 16 አሃዞች ያስገቡ';

  @override
  String get verificationAccountsSaved => 'የማረጋገጫ መለያዎች ተቀምጠዋል';

  @override
  String get verificationAccountsStepUpTitle => 'በPIN ያረጋግጡ';

  @override
  String get verificationAccountsStepUpBody =>
      'የባንክ መለያ መረጃን ለማስቀመጥ PINዎን ያስገቡ።';

  @override
  String get verificationAccountsPinRequired =>
      'ባንክ መለያ ቁጥሮችን ተቀናበር እንደሚችል PIN ይምረጡ።';

  @override
  String get onboardingAccountsTitle => 'የባንክ መለያ መረጃ (አማራጭ)';

  @override
  String get onboardingAccountsSubtitle =>
      'ባንክዎ ክፍያን ለማረጋገጥ የሚፈልገውን የመለያ ቁጥር ያክሉ።';

  @override
  String get onboardingAccountsInvalid => 'ለተመረጡት ባንኮች የአሃዝ ብዛት ያረጋግጡ።';

  @override
  String teamInvitedAgo(String time) {
    return 'የተጋበዙት $time';
  }

  @override
  String teamInviteSent(String email) {
    return 'ግብዣ ወደ $email ተልኳል';
  }

  @override
  String teamSeatsRemaining(int remaining, int limit) {
    return 'ከ$limit የቡድን ቦታዎች $remaining ቀርተዋል';
  }

  @override
  String teamActivity(int count) {
    return 'ባለፉት 30 ቀናት $count ማረጋገጫዎች';
  }

  @override
  String teamRemoveConfirmTitle(String name) {
    return '$nameን ያስወግዱ?';
  }

  @override
  String profileTeamCount(int members, int pending) {
    return '$members አባላት · $pending በመጠባበቅ';
  }

  @override
  String profilePlanRenews(String plan, int days) {
    return '$plan · በ$days ቀናት ይታደሳል';
  }

  @override
  String profilePlanNoRenewal(String plan) {
    return '$plan';
  }

  @override
  String profileBusiness(String name) {
    return 'ንግድ: $name';
  }

  @override
  String get billingScreenTitle => 'ክፍያ';

  @override
  String get billingPlansSection => 'ያሉ ፕላኖች';

  @override
  String get billingNoPlans => 'አሁን ምንም ፕላን አይገኝም።';

  @override
  String get billingHistoryTitle => 'የክፍያ ታሪክ';

  @override
  String get billingViewHistory => 'ታሪክ ይመልከቱ';

  @override
  String get billingNoHistory => 'እስካሁን የክፍያ ታሪክ የለም';

  @override
  String get billingNoHistoryBody => 'የሚፈጽሟቸው ክፍያዎች እዚህ ይታያሉ።';

  @override
  String get billingManage => 'ያስተዳድሩ';

  @override
  String get billingRenew => 'አድስ';

  @override
  String get billingChoose => 'ምረጥ';

  @override
  String get billingUpgrade => 'አሻሽል';

  @override
  String get billingCurrentBadge => 'የአሁኑ ፕላን';

  @override
  String billingExpiresIn(int days) {
    return 'በ$days ቀናት ውስጥ ያበቃል';
  }

  @override
  String get billingUnlimited => 'ያልተገደበ';

  @override
  String billingCreditsLeft(int count) {
    return '$count ክሬዲቶች ቀርተዋል';
  }

  @override
  String get billingOwnerOnly => 'የንግድ ባለቤቱ ብቻ ክፍያን ማስተዳደር ይችላል።';

  @override
  String get billingBack => 'ተመለስ';

  @override
  String billingPayFor(String name) {
    return 'ለ$name ይክፈሉ';
  }

  @override
  String billingPayAmount(String amount) {
    return 'ፕላንዎን ለማንቃት $amount ይክፈሉ';
  }

  @override
  String get billingMethodCbe => 'CBE';

  @override
  String get billingMethodTelebirr => 'ቴሌብር';

  @override
  String get billingAccountNumber => 'የአካውንት ቁጥር';

  @override
  String get billingAccountName => 'የአካውንት ስም';

  @override
  String get billingPhoneNumber => 'ስልክ ቁጥር';

  @override
  String get billingCopy => 'ቅዳ';

  @override
  String get billingCopied => 'ወደ ክሊፕቦርድ ተቀድቷል';

  @override
  String get billingSteps =>
      '1. ትክክለኛውን መጠን በCBE ወይም በቴሌብር ይክፈሉ።\n2. የማረጋገጫ ስክሪንሾት ያንሱ።\n3. ከታች ይስቀሉ።';

  @override
  String get billingIvePaid => 'ከፍያለሁ';

  @override
  String get billingUploadHeading => 'የክፍያ ማረጋገጫዎን ይስቀሉ';

  @override
  String get billingUploadBody => 'መጠኑን፣ ቀኑን እና ማጣቀሻውን የሚያሳይ ስክሪንሾት ይስቀሉ።';

  @override
  String get billingChange => 'ቀይር';

  @override
  String get billingRemove => 'አስወግድ';

  @override
  String get billingSubmitForVerification => 'ለማረጋገጫ አስገባ';

  @override
  String get billingSessionExpired =>
      'ይህ የክፍያ ክፍለ ጊዜ አልቋል። ከክፍያ ገጽ እንደገና ይጀምሩ።';

  @override
  String get billingResultApprovedTitle => 'ክፍያ ተረጋግጧል';

  @override
  String billingResultActivated(String name) {
    return '$name ንቁ ሆኗል';
  }

  @override
  String billingResultActiveUntil(String date) {
    return 'እስከ $date ድረስ ንቁ';
  }

  @override
  String billingResultCreditsAdded(int count) {
    return '+$count ማረጋገጫዎች';
  }

  @override
  String get billingResultStartUsing => 'ክሬዲቶችዎን ይጠቀሙ';

  @override
  String get billingResultPendingTitle => 'ማረጋገጫ በሂደት ላይ';

  @override
  String get billingResultPendingBody =>
      'ክፍያዎን ከባንክ ጋር እያረጋገጥን ነው። ይህ በተለምዶ ጥቂት ሰከንዶች ይወስዳል።';

  @override
  String get billingResultTimeout =>
      'ማረጋገጫው ብዙ ጊዜ እየወሰደ ነው። በኋላ የክፍያ ታሪኩን ይመልከቱ።';

  @override
  String get billingResultCheckHistory => 'የክፍያ ታሪክን ይመልከቱ';

  @override
  String get billingResultReviewTitle => 'ክፍያ በግምገማ ላይ';

  @override
  String get billingResultReviewBody =>
      'መጠኑ ከፕላኑ ዋጋ ጋር አይመሳሰልም። ቡድናችን በ24 ሰዓት ውስጥ ይገመግማል።';

  @override
  String get billingResultRejectedTitle => 'ክፍያ አልተረጋገጠም';

  @override
  String get billingResultRejectedBody => 'ደረሰኙ ሊረጋገጥ አልቻለም።';

  @override
  String get billingResultDuplicateBody => 'ይህ ደረሰኝ አስቀድሞ ጥቅም ላይ ውሏል።';

  @override
  String get billingTryAgain => 'እንደገና ሞክር';

  @override
  String get billingContactSupport => 'ድጋፍ ያግኙ';

  @override
  String get billingSupportSoon => 'ድጋፍ በቅርቡ ይመጣል።';

  @override
  String get billingStatusPending => 'በመጠባበቅ ላይ';

  @override
  String get billingStatusApproved => 'ጸድቋል';

  @override
  String get billingStatusMismatch => 'የመጠን ልዩነት';

  @override
  String get billingStatusReview => 'ግምገማ ያስፈልጋል';

  @override
  String get billingStatusDuplicate => 'ተደጋጋሚ';

  @override
  String get billingStatusFake => 'የተሳሳተ';

  @override
  String get billingStatusRejected => 'ተከልክሏል';

  @override
  String get billingExpectedAmount => 'የሚጠበቅ መጠን';

  @override
  String get billingSubmittedAmount => 'የተከፈለ መጠን';

  @override
  String get billingReference => 'ማጣቀሻ';

  @override
  String get billingSubmittedOn => 'የተላከበት ቀን';

  @override
  String get billingResultDetailsTitle => 'የክፍያ ዝርዝር';

  @override
  String get billingFeatureUnlimited => 'ያልተገደቡ ማረጋገጫዎች';

  @override
  String billingFeatureCredits(int count) {
    return '$count ማረጋገጫዎች/ወር';
  }

  @override
  String get billingFeatureSeatsOne => '1 የቡድን አባል';

  @override
  String billingFeatureSeats(int count) {
    return '$count የቡድን አባላት';
  }

  @override
  String get billingFeatureSeatsUnlimited => 'ያልተገደበ የቡድን አባላት';

  @override
  String get googleSignInTitle => 'በGoogle ይግቡ';

  @override
  String get googleSignInSubtitle =>
      'የGoogle መለያዎን ይጠቀሙ እና በጥቂት ሰከንዶች ውስጥ ይግቡ።';

  @override
  String get googleSignInButton => 'በGoogle ይግቡ';

  @override
  String get googleSignInLoading => 'በGoogle መግባት…';

  @override
  String get googlePairPhoneTitle => '?????? ?????';

  @override
  String get googlePairPhoneSubtitle =>
      '?? ??? ????';

  @override
  String get googlePairPhoneBody =>
      '?Google ???? ??? ??? ???? ??? ??? ??? ??? ??? ???? ? ??? ??? ?????';

  @override
  String get googlePairPhoneButton => 'ቀጥል';

  @override
  String get fullNameHint => 'ለምሳሌ፦ ሰላም አየሌ';

  @override
  String get devicesTitle => 'በዚህ መሳሪያ ውስጥ የGoogle መለያዎች';

  @override
  String devicePhoneSuffix(String last4) {
    return '...$last4';
  }

  @override
  String get deviceRemove => 'አስወግድ';

  @override
  String deviceRemoveConfirmTitle(String email) {
    return '$emailን አስወግድ ይላሉ?';
  }

  @override
  String get deviceRemoveConfirmBody =>
      'ዳግም በዚህ መሳሪያ ውስጥ ከGoogle ጋር መግባት ይሞክራል።';

  @override
  String get settingsSignInMethods => 'የመግባት ዘዴዎች';

  @override
  String get settingsSignInGoogle => 'Google';

  @override
  String get settingsSignInGoogleSubtitle => 'በGoogle መለያ ይግቡ';

  @override
  String get settingsSignInGoogleNotLinked => 'በዚህ መሳሪያ አልተገናኙም';

  @override
  String get settingsDevicesTitle => 'የገብተው መሳሪያዎች';

  @override
  String get settingsPhone => 'የስልክ ቁጥር';

  @override
  String get profileUnknownUser => 'ተጠቃሚ';

  @override
  String get pinSkip => 'አሁን ዝለል';

  @override
  String get profileSetUpPin => 'PIN ያቀናብሩ';

  @override
  String get profileSetUpPinSubtitle => 'መለያዎን ለመጠበቅ PIN ይምረጡ';

  @override
  String get regionLabel => 'Region';

  @override
  String get currentPin => 'Current PIN';

  @override
  String get newPin => 'New PIN';

  @override
  String get confirmPin => 'Confirm new PIN';

  @override
  String get pinChangeTitle => 'Change PIN';

  @override
  String get pinChangeSubtitle => 'Enter your current PIN and choose a new one';

  @override
  String get pinChanged => 'PIN changed successfully.';

  @override
  String get editBusinessTitle => 'Business information';

  @override
  String get editBusinessSubtitle => 'Update your business details';

  @override
  String get notificationsEmptyTitle => 'All caught up';

  @override
  String get notificationsEmptyBody => 'You have no new notifications.';

  @override
  String get markAllRead => 'Mark all as read';

  @override
  String get helpCenterTitle => 'Help center';

  @override
  String get contactSupportTitle => 'Contact support';

  @override
  String get contactSupportBody =>
      'Email us at support@togttrading.com or message us on WhatsApp.';

  @override
  String get authEmailAlreadyLinked =>
      'This Google email is already connected to a phone.';

  @override
  String get authPhoneAlreadyLinked =>
      'This phone number is already connected to another account.';

  @override
  String get forgotPinTitle => 'PINዎን ያስተካክሉ';

  @override
  String get forgotPinSubtitle =>
      'የGoogle መለያዎን እና የስልክ ቁጥርዎን ያረጋግጡ፣ ከዚያ አዲስ PIN ይምረጡ።';

  @override
  String get forgotPinGoogleStep => 'ከመለያዎ ጋር የተገናኘውን የGoogle መለያ ይግቡ።';

  @override
  String get forgotPinGoogleContinue => 'በGoogle ይቀጥሉ';

  @override
  String get forgotPinGoogleDone => 'የGoogle መለያ ተረጋግጧል';

  @override
  String get forgotPinPhoneStep => 'በዚህ መለያ ላይ የተመዘገበውን የስልክ ቁጥር ያስገቡ።';

  @override
  String get forgotPinPhoneLabel => 'የስልክ ቁጥር';

  @override
  String get forgotPinPinStep => 'ለዚህ መለያ አዲስ PIN ይምረጡ።';

  @override
  String get forgotPinSubmit => 'PIN ያስተካክሉ';

  @override
  String get forgotPinMismatch => 'የተሳሳተ የGoogle መለያ ወይም የስልክ ቁጥር።';

  @override
  String get forgotPinLockedTitle => 'ተቆልፈዋል';

  @override
  String get forgotPinLockedBody => 'ብዙ የማስተካከል ሙከራዎች። እባክዎ አስተዳዳሪውን ያግኙ።';

  @override
  String get forgotPinContactAdmin => 'አስተዳዳሪውን ያግኙ';

  @override
  String get forgotPinSuccess => 'PIN ተስተካክሏል። እባክዎ እንደገና ይግቡ።';

  @override
  String get changePinNoCurrentSubtitle => 'ለዚህ መለያ PIN ያዘጋጁ';

  @override
  String get enableFingerprint => 'የጣት አሻራ መክፈቻን አንቃ';

  @override
  String get enableFingerprintHint => 'መተግበሪያውን ለመክፈት የጣት አሻራዎን ይጠቀሙ።';

  @override
  String get fingerprintNeedsPin => 'የጣት አሻራ ከማንቃት በፊት PIN ያዘጋጁ እና ያስቀምጡ።';

  @override
  String get onboardingWizardTitle => 'ንግድዎን ያዘጋጁ';

  @override
  String get onboardingStepBusiness => 'ንግድ';

  @override
  String get onboardingStepAccounts => 'የባንክ ሂሳቦች';

  @override
  String get onboardingStepPlan => 'እቅድ';

  @override
  String onboardingStepOf(int current, int total) {
    return 'ደረጃ $current ከ $total';
  }

  @override
  String get onboardingBusinessStepTitle => 'ስለ ንግድዎ ይንገሩን';

  @override
  String get onboardingBusinessStepSubtitle => 'ይህ ቡድንዎ እና ደንበኞችዎ የሚያዩት ስም ነው።';

  @override
  String get onboardingAccountsStepTitle => 'የባንክ ሂሳቦችዎን ያክሉ';

  @override
  String get onboardingAccountsStepSubtitle =>
      'የደንበኛ ክፍያዎችን የሚቀበሉባቸውን ሂሳቦች ያክሉ። በኋላ መጨመርም ይችላሉ።';

  @override
  String get onboardingAccountsHint => 'የሂሳብ ቁጥሩን ለመጨመር ባንክ ይምረጡ።';

  @override
  String get onboardingPlanTitle => 'እንዴት መጀመር እንደሚፈልጉ ይምረጡ';

  @override
  String get onboardingPlanSubtitle =>
      'ዛሬ በነጻ ይጀምሩ ወይም የክፍያ ደረሰኝ በመስቀል የሚከፈልበትን እቅድ ያንቁ።';

  @override
  String get onboardingPlanFreeTitle => 'ነጻ';

  @override
  String get onboardingPlanFreeBody => '10 ማረጋገጫዎች ተካተዋል። ዝግጁ ሲሆኑ ያሳድጉ።';

  @override
  String get onboardingPlanFreePrice => 'ነጻ';

  @override
  String get onboardingPlanPaidBody =>
      'የእኛን የክፍያ ሂሳብ ያዩና ደረሰኝዎን በሚቀጥለው ገጽ ይስቀሉ።';

  @override
  String get onboardingPlanPopular => 'የሚመከር';

  @override
  String get onboardingContinue => 'ቀጥል';

  @override
  String get onboardingBack => 'ተመለስ';

  @override
  String get onboardingStartFree => 'በነጻ ጀምር';

  @override
  String get onboardingContinueToPayment => 'ወደ ክፍያ ቀጥል';

  @override
  String get onboardingPreparingPayment => 'የክፍያ መረጃዎን በማዘጋጀት ላይ…';

  @override
  String get onboardingPlanUnavailable =>
      'የሚከፈልባቸው እቅዶች አሁን አይገኙም። በነጻ መጀመርና በኋላ ማሳደግ ይችላሉ።';

  @override
  String get floatingAssistantTitle => 'ተንቀሳቃሽ ረዳት';

  @override
  String get floatingAssistantBody =>
      'ከየትኛውም መተግበሪያ ደረሰኝ ይቃኙ ወይም ይስቀሉ፤ Yene Verify ተዘግቶም ቢሆን።';

  @override
  String get floatingAssistantActive => 'ንቁ';

  @override
  String get floatingAssistantInactive => 'ጠፍቷል';

  @override
  String get floatingAssistantPermissionHint =>
      'ረዳቱ እንዲታይ በሌሎች መተግበሪያዎች ላይ እንዲታይ ፍቃድ ይስጡ።';

  @override
  String get floatingAssistantNotificationsHint =>
      'Android ረዳቱን እንዲያስቀጥል ማሳወቂያዎችን ይፍቀዱ።';

  @override
  String get floatingAssistantEnableFailed =>
      'ረዳቱን ማስጀመር አልተቻለም። የማሳያ እና የማሳወቂያ ፍቃዶችን ያረጋግጡ።';

  @override
  String get floatingAssistantSettings => 'ቅንብሮችን ክፈት';

  @override
  String get floatingAssistantScan => 'ደረሰኝ ቃኝ';

  @override
  String get floatingAssistantUpload => 'ምስል ስቀል';

  @override
  String get floatingAssistantBubbleLabel => 'የYene Verify ረዳት';

  @override
  String get floatingAssistantServiceTitle => 'የYene Verify ረዳት';

  @override
  String get floatingAssistantServiceBody => 'ደረሰኝ ለመቃኘት ወይም ለመስቀል አረፋውን ይንኩ።';

  @override
  String get floatingAssistantTurnOff => 'አጥፋ';

  @override
  String get floatingAssistantPopupTitle => 'Yene Verify';

  @override
  String get dashboardQuickBulkTitle => 'በቡድን አረጋግጥ';

  @override
  String get bulkSelectTitle => 'ደረሰኞችን ይምረጡ';

  @override
  String get bulkSelectSubtitle => 'በአንድ ጊዜ ለማረጋገጥ የደረሰኝ ምስሎችን ይምረጡ።';

  @override
  String bulkSelectLimitHint(int max, int batch) {
    return 'እስከ $max ደረሰኞች · $batch በአንድ ጊዜ ይሠራባቸዋል';
  }

  @override
  String get bulkSelectPrompt => 'የደረሰኝ ምስሎችን ያክሉ';

  @override
  String get bulkSelectHint => 'የክፍያ ደረሰኞችዎን ስክሪንሾች ወይም ፎቶዎች ይምረጡ።';

  @override
  String get bulkSelectButton => 'ምስሎችን ይምረጡ';

  @override
  String get bulkUploadTitle => 'ደረሰኞች በመስቀል ላይ';

  @override
  String get bulkUnexpectedError => 'ይህን ስብስብ ሲያካሂድ ስህተት ተከስቷል።';

  @override
  String get bulkUploaded => 'ተሰቅሏል';

  @override
  String bulkUploadingCurrent(int current, int total) {
    return '$current ከ $total በመስቀል ላይ';
  }

  @override
  String get bulkUploadingSubtitle => 'ምስሎች እስኪሰቀሉ መተግበሪያውን ክፍት ያድርጉ።';

  @override
  String get bulkSubmittingTitle => 'ማረጋገጫ በመጀመር ላይ';

  @override
  String bulkSubmittingBody(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ደረሰኞች',
      one: '1 ደረሰኝ',
    );
    return '$_temp0 ለማረጋገጥ ተልኳል';
  }

  @override
  String get bulkProgress => 'የተረጋገጠ';

  @override
  String bulkCompletedOfTotal(int completed, int total) {
    return '$completed ከ $total ተረጋግጧል';
  }

  @override
  String get bulkProcessingSubtitle =>
      'ደረሰኞችዎን በማረጋገጥ ላይ ነን። ጥቂት ደቂቃዎች ሊወስድ ይችላል።';

  @override
  String get bulkProcessingTitle => 'በ10 አንድ ስብስብ በማረጋገጥ ላይ';

  @override
  String get bulkTotal => 'ጠቅላላ ደረሰኞች';

  @override
  String get bulkVerified => 'የተረጋገጠ';

  @override
  String get bulkFake => 'ሐሰተኛ';

  @override
  String get bulkDuplicate => 'ተደጋጋሚ';

  @override
  String get bulkNeedsReview => 'ግምገማ ይፈልጋል';

  @override
  String get bulkError => 'ስህተቶች';

  @override
  String get bulkReal => 'እውነተኛ';

  @override
  String get bulkFakeLabel => 'ሐሰተኛ';

  @override
  String get bulkDuplicateLabel => 'ተደጋጋሚ';

  @override
  String get bulkDownloadPdf => 'የPDF ሪፖርት ያውርዱ';

  @override
  String get bulkNewJob => 'አዲስ ስብስብ ይጀምሩ';

  @override
  String get bulkPdfSaved => 'የPDF ሪፖርት ተቀምጧል';

  @override
  String get bulkPdfFailed => 'የPDF ሪፖርቱን ማውረድ አልተቻለም።';

  @override
  String get bulkErrorTitle => 'የጅምላ ማረጋገጫ ቆሟል';

  @override
  String get bulkErrorTooMany => 'በአንድ ጊዜ እስከ 1,000 ደረሰኞች ማረጋገጥ ይችላሉ።';

  @override
  String get bulkErrorUpload =>
      'አንድ ምስል መስቀል አልተቻለም። ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።';

  @override
  String get bulkErrorSubmit => 'ስብስቡን መላክ አልተቻለም። እባክዎ እንደገና ይሞክሩ።';

  @override
  String get bulkErrorProgress => 'የስብስቡን ሂደት ማሳወቅ አልተቻለም። እባክዎ እንደገና ይሞክሩ።';

  @override
  String get bulkErrorResults => 'ውጤቶቹን መጫን አልተቻለም። እባክዎ እንደገና ይሞክሩ።';

  @override
  String get bulkErrorGeneric => 'የጅምላ ማረጋገጫውን ማጠናቀቅ አልተቻለም።';
}
