/// POST /sub-merchants/invite body.
class InviteRequest {
  const InviteRequest({
    required this.email,
    this.name,
    this.branchLabel,
  });

  /// The invitee's login email (trimmed, lowercased).
  final String email;
  final String? name;
  final String? branchLabel;

  Map<String, dynamic> toJson() => {
        'email': email,
        if (name != null && name!.trim().isNotEmpty) 'name': name!.trim(),
        if (branchLabel != null && branchLabel!.trim().isNotEmpty)
          'branchLabel': branchLabel!.trim(),
      };
}
