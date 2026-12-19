// In-app notifications inbox — GET /notifications, POST /notifications/read-all.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:yene_verify/l10n/app_localizations.dart';

import '../../../../core/theme/app_colors_extension.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/network/api_result.dart';
import '../../../dashboard/data/notifications_api.dart';
import '../../../dashboard/presentation/providers/dashboard_provider.dart';
import '../../../sub_merchants/data/sub_merchants_api.dart';

class NotificationsScreen extends ConsumerStatefulWidget {
  const NotificationsScreen({super.key});

  @override
  ConsumerState<NotificationsScreen> createState() =>
      _NotificationsScreenState();
}

class _NotificationsScreenState extends ConsumerState<NotificationsScreen> {
  List<Map<String, dynamic>> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final result = await ref.read(notificationsApiProvider).list();
    if (!mounted) return;
    setState(() {
      _loading = false;
      _items = switch (result) {
        Success(:final data) => List.from(data),
        Failure() => const [],
      };
    });
  }

  Future<void> _markAllRead() async {
    await ref.read(notificationsApiProvider).readAll();
    if (!mounted) return;
    setState(() {
      _items = _items
          .map((e) => Map<String, dynamic>.from(e)
            ..['readAt'] = DateTime.now().toIso8601String())
          .toList();
    });
    // The dashboard header badge caches the count; drop it so the bell clears.
    ref.invalidate(unreadCountProvider);
    ref.invalidate(dashboardProvider);
  }

  Future<void> _markRead(Map<String, dynamic> item) async {
    if (item['readAt'] != null) return;
    final id = item['id'] as String?;
    if (id == null) return;
    await ref.read(notificationsApiProvider).markRead(id);
    if (!mounted) return;
    setState(() {
      item['readAt'] = DateTime.now().toIso8601String();
      _items = List<Map<String, dynamic>>.from(_items);
    });
    ref.invalidate(unreadCountProvider);
    ref.invalidate(dashboardProvider);
  }

  Future<void> _respondInvite(Map<String, dynamic> item, {required bool accept}) async {
    final data = (item['data'] as Map?)?.cast<String, dynamic>() ?? const <String, dynamic>{};
    final inviteId = data['subMerchantId'] as String?;
    if (inviteId == null || inviteId.isEmpty) return;
    final api = ref.read(subMerchantsApiProvider);
    final res = accept ? await api.acceptInvite(inviteId) : await api.declineInvite(inviteId);
    if (!mounted) return;
    switch (res) {
      case Success():
        await _markRead(item);
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(accept ? 'Invitation accepted.' : 'Invitation declined.')));
      case Failure(:final error):
        final msg = (error.message ?? '').trim();
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg.isNotEmpty ? msg : 'Action failed. Please try again.')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = context.colors;

    return Scaffold(
      backgroundColor: colors.background,
      appBar: AppBar(
        title: Text(l10n.notificationsTitle),
        actions: [
          if (_items.isNotEmpty && _items.any((e) => e['readAt'] == null))
            TextButton(
              onPressed: _loading ? null : _markAllRead,
              child: Text(l10n.markAllRead),
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _items.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.notifications_none_rounded,
                          size: 64, color: colors.textDisabled),
                      const SizedBox(height: AppSpacing.lg),
                      Text(l10n.noNotificationsTitle,
                          style: AppTypography.headingSmall.copyWith(
                            color: colors.textPrimary,
                          )),
                      const SizedBox(height: AppSpacing.sm),
                      Text(l10n.noNotificationsBody,
                          style: AppTypography.bodyMedium.copyWith(
                            color: colors.textSecondary,
                          )),
                    ],
                  ),
                )
              : ListView.separated(
                  padding: AppSpacing.screen,
                  itemCount: _items.length,
                  separatorBuilder: (_, __) => const Divider(height: 1),
                  itemBuilder: (context, index) {
                    final item = _items[index];
                    final unread = item['readAt'] == null;
                    final type = item['type']?.toString();
                    final isInvite = type == 'SUB_MERCHANT_INVITED' && unread;
                    return ListTile(
                      title: Text(item['title'] ?? '',
                          style: AppTypography.bodyMedium.copyWith(
                            color: colors.textPrimary,
                            fontWeight:
                                unread ? FontWeight.bold : FontWeight.normal,
                          )),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const SizedBox(height: 4),
                          Text(item['body'] ?? '',
                              style: AppTypography.bodySmall.copyWith(
                                color: colors.textSecondary,
                              )),
                          if (isInvite) ...[
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                TextButton(
                                  onPressed: () => _respondInvite(item, accept: true),
                                  child: const Text('Accept'),
                                ),
                                TextButton(
                                  onPressed: () => _respondInvite(item, accept: false),
                                  child: const Text('Decline'),
                                ),
                              ],
                            ),
                          ],
                          const SizedBox(height: 4),
                          Text(item['createdAt'] ?? '',
                              style: AppTypography.labelSmall.copyWith(
                                color: colors.textDisabled,
                              )),
                        ],
                      ),
                      leading: Icon(
                        unread ? Icons.circle : Icons.check_circle,
                        size: 12,
                        color:
                            unread ? colors.primaryAction : colors.textDisabled,
                      ),
                      trailing: unread && !isInvite
                          ? Icon(Icons.mark_email_read_outlined,
                              size: 20, color: colors.textSecondary)
                          : null,
                      onTap: unread && !isInvite ? () => _markRead(item) : null,
                    );
                  },
                ),
    );
  }
}
