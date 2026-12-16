// Help center — static FAQ screen.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';

class HelpCenterScreen extends ConsumerWidget {
  const HelpCenterScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(title: Text(l10n.helpCenterTitle)),
      body: ListView(
        padding: AppSpacing.screen,
        children: const [
          _FaqItem(
            question: 'How do I verify a payment?',
            answer:
                'Scan the QR code or upload a receipt image. Yene Verify checks the transaction against your bank and confirms it in seconds.',
          ),
          _FaqItem(
            question: 'How do I top up my credits?',
            answer:
                'Go to Billing, choose a package, transfer the amount to the displayed CBE/Telebirr account, then upload your payment screenshot.',
          ),
          _FaqItem(
            question: 'How do I add a team member?',
            answer:
                'Go to Profile > Team, tap Invite, and enter their phone number. They’ll receive an SMS invite to join your business.',
          ),
          _FaqItem(
            question: 'How do I contact support?',
            answer:
                'Go to Profile > Contact support, or email support@togttrading.com directly.',
          ),
          _FaqItem(
            question: 'What is a sub-merchant?',
            answer:
                'A sub-merchant is a team member you invite to verify payments under your business. They have limited access based on your plan.',
          ),
        ],
      ),
    );
  }
}

class _FaqItem extends StatelessWidget {
  const _FaqItem({required this.question, required this.answer});

  final String question;
  final String answer;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return ExpansionTile(
      title: Text(question,
          style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
          child: Text(answer,
              style: TextStyle(fontSize: 14, color: colors.textSecondary)),
        ),
      ],
    );
  }
}
