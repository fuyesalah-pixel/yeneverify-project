import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import 'app_update_service.dart';

/// Shows the appropriate update prompt. Returns when the dialog is dismissed
/// (only possible for non-force updates).
Future<void> showUpdatePrompt(
  BuildContext context,
  AppUpdateDecision decision,
) async {
  await showDialog<void>(
    context: context,
    barrierDismissible: !decision.isBlocking,
    builder: (ctx) => _UpdateDialog(decision: decision),
  );
}

class _UpdateDialog extends StatelessWidget {
  const _UpdateDialog({required this.decision});

  final AppUpdateDecision decision;

  @override
  Widget build(BuildContext context) {
    final policy = decision.policy;
    final isForce = decision.isBlocking;
    final isUseful = decision.urgency == UpdateUrgency.useful;

    final title = switch (decision.urgency) {
      UpdateUrgency.force => 'Update required',
      UpdateUrgency.optional => 'Update available',
      UpdateUrgency.useful => 'A useful update is available',
      UpdateUrgency.none => 'Update',
    };

    final body = switch (decision.urgency) {
      UpdateUrgency.force =>
        'A new version of Yene Verify is required to continue. Please update to keep your account secure and working properly.',
      UpdateUrgency.optional =>
        'A newer version of Yene Verify is available with improvements and fixes.',
      UpdateUrgency.useful =>
        'We\'ve added improvements that make Yene Verify better for you. Update when it\'s convenient.',
      UpdateUrgency.none => '',
    };

    final notes = decision.notes.trim();
    final versionLabel =
        'Current: ${decision.current.version} (${decision.current.buildNumber})  •  Latest: ${policy.latestVersion} (${policy.latestBuildNumber})';

    return PopScope(
      canPop: !isForce,
      child: AlertDialog(
        title: Text(title),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(body),
              if (notes.isNotEmpty) ...[
                const SizedBox(height: 12),
                Text(
                  'What\'s new',
                  style: Theme.of(context).textTheme.titleSmall,
                ),
                const SizedBox(height: 4),
                Text(notes),
              ],
              const SizedBox(height: 12),
              Text(
                versionLabel,
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: Theme.of(context).colorScheme.onSurfaceVariant,
                    ),
              ),
            ],
          ),
        ),
        actions: [
          if (!isForce)
            TextButton(
              onPressed: () => Navigator.of(context).pop(),
              child: Text(isUseful ? 'Not now' : 'Later'),
            ),
          FilledButton(
            onPressed: () async {
              final url = policy.updateUrl.trim();
              if (url.isEmpty) {
                if (context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text(
                        'Please update Yene Verify from your app store.',
                      ),
                    ),
                  );
                }
                if (!isForce && context.mounted) {
                  Navigator.of(context).pop();
                }
                return;
              }
              final uri = Uri.tryParse(url);
              if (uri != null) {
                await launchUrl(uri, mode: LaunchMode.externalApplication);
              }
              if (!isForce && context.mounted) {
                Navigator.of(context).pop();
              }
            },
            child: const Text('Update now'),
          ),
        ],
      ),
    );
  }
}
