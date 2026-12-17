import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:package_info_plus/package_info_plus.dart';

import '../env/app_env.dart';

/// How strongly the backend asks the user to update.
enum UpdateUrgency { none, useful, optional, force }

class AppVersionInfo {
  final String version;
  final int buildNumber;
  final String platform;

  const AppVersionInfo({
    required this.version,
    required this.buildNumber,
    required this.platform,
  });
}

class AppPlatformPolicy {
  final String latestVersion;
  final String minSupportedVersion;
  final int latestBuildNumber;
  final int minSupportedBuildNumber;
  final String updateUrl;
  final String releaseNotes;
  final String releaseNotesAm;
  final String updateMode;
  final bool enabled;

  const AppPlatformPolicy({
    required this.latestVersion,
    required this.minSupportedVersion,
    required this.latestBuildNumber,
    required this.minSupportedBuildNumber,
    required this.updateUrl,
    required this.releaseNotes,
    required this.releaseNotesAm,
    required this.updateMode,
    required this.enabled,
  });

  factory AppPlatformPolicy.fromJson(Map<String, dynamic> json) {
    int asInt(dynamic value, [int fallback = 0]) {
      if (value is int) return value;
      if (value is num) return value.toInt();
      if (value is String) return int.tryParse(value) ?? fallback;
      return fallback;
    }

    String asStr(dynamic value, [String fallback = '']) {
      return value is String ? value : fallback;
    }

    return AppPlatformPolicy(
      latestVersion: asStr(json['latestVersion'], '0.0.0'),
      minSupportedVersion: asStr(json['minSupportedVersion'], '0.0.0'),
      latestBuildNumber: asInt(json['latestBuildNumber']),
      minSupportedBuildNumber: asInt(json['minSupportedBuildNumber']),
      updateUrl: asStr(json['updateUrl']),
      releaseNotes: asStr(json['releaseNotes']),
      releaseNotesAm: asStr(json['releaseNotesAm']),
      updateMode: asStr(json['updateMode'], 'optional'),
      enabled: json['enabled'] is bool ? json['enabled'] as bool : true,
    );
  }
}

class AppUpdateDecision {
  final UpdateUrgency urgency;
  final AppVersionInfo current;
  final AppPlatformPolicy policy;
  final String notes;

  const AppUpdateDecision({
    required this.urgency,
    required this.current,
    required this.policy,
    required this.notes,
  });

  bool get shouldPrompt => urgency != UpdateUrgency.none;
  bool get isBlocking => urgency == UpdateUrgency.force;
}

final appUpdateServiceProvider = Provider<AppUpdateService>((ref) {
  return AppUpdateService();
});

/// Fetches the public backend policy at `/version/app` and compares it with
/// the installed build. Failures are deliberately silent: an update check
/// must never block a user who already has a working session.
class AppUpdateService {
  Future<AppVersionInfo> currentVersion() async {
    final info = await PackageInfo.fromPlatform();
    final platform = switch (defaultTargetPlatform) {
      TargetPlatform.iOS => 'ios',
      _ => 'android',
    };
    return AppVersionInfo(
      version: info.version,
      buildNumber: int.tryParse(info.buildNumber) ?? 0,
      platform: platform,
    );
  }

  Uri _policyUri() {
    const base = AppEnv.apiBaseUrl;
    // API_BASE_URL is like https://host/api/v1; version endpoint is /version/app (no /api/v1 prefix)
    final origin = base.endsWith('/api/v1')
        ? base.substring(0, base.length - '/api/v1'.length)
        : base.replaceFirst(RegExp(r'/api/v1/?$'), '');
    return Uri.parse('$origin/version/app');
  }

  Future<AppUpdateDecision?> check() async {
    try {
      final dio = Dio(BaseOptions(
        connectTimeout: const Duration(milliseconds: AppEnv.apiTimeoutMs),
        receiveTimeout: const Duration(milliseconds: AppEnv.apiTimeoutMs),
        sendTimeout: const Duration(milliseconds: AppEnv.apiTimeoutMs),
      ));
      final response = await dio.getUri<Map<String, dynamic>>(_policyUri());
      final data = response.data;
      if (data == null) return null;

      final current = await currentVersion();
      final platformKey = current.platform;
      final raw = data[platformKey];
      if (raw is! Map) return null;

      final policy = AppPlatformPolicy.fromJson(Map<String, dynamic>.from(raw));
      if (!policy.enabled || policy.latestBuildNumber <= 0) return null;

      final urgency = _compare(current, policy);
      if (urgency == UpdateUrgency.none) return null;

      final notes = policy.releaseNotes.trim().isNotEmpty
          ? policy.releaseNotes.trim()
          : policy.releaseNotesAm.trim();

      return AppUpdateDecision(
        urgency: urgency,
        current: current,
        policy: policy,
        notes: notes,
      );
    } catch (e) {
      debugPrint('App update check skipped: $e');
      return null;
    }
  }

  UpdateUrgency _compare(AppVersionInfo current, AppPlatformPolicy policy) {
    // Build numbers are the source of truth (monotonic integers).
    if (current.buildNumber < policy.minSupportedBuildNumber) {
      return UpdateUrgency.force;
    }
    if (current.buildNumber >= policy.latestBuildNumber) {
      return UpdateUrgency.none;
    }
    return switch (policy.updateMode) {
      'force' => UpdateUrgency.force,
      'useful' => UpdateUrgency.useful,
      _ => UpdateUrgency.optional,
    };
  }
}
