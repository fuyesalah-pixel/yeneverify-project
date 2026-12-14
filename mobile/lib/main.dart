import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'app.dart';
import 'core/env/app_env.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  AppEnv.validate();
  // Firebase is required for Google Sign-In token exchange. On devices without
  // Google Play Services (or misconfigured builds) we must not crash at boot;
  // the app still launches and other flows remain usable.
  try {
    await Firebase.initializeApp();
  } catch (e) {
    debugPrint('Firebase init skipped: $e');
  }

  runApp(
    const ProviderScope(
      child: YeneVerifyApp(),
    ),
  );
}
