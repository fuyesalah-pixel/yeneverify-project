/// POST /sub-merchants/invite body.
class InviteRequest {
  const InviteRequest({
    this.email,
    this.phone,
    this.name,
    this.branchLabel,
  });

  /// The invitee's login email (trimmed, lowercased).
  final String? email;
  /// Optional phone number (E.164 / local supported by backend normalization).
  final String? phone;
  final String? name;
  final String? branchLabel;

  Map<String, dynamic> toJson() => {
        if (email != null && email!.trim().isNotEmpty) 'email': email!.trim(),
        if (phone != null && phone!.trim().isNotEmpty) 'phone': phone!.trim(),
        if (name != null && name!.trim().isNotEmpty) 'name': name!.trim(),
        if (branchLabel != null && branchLabel!.trim().isNotEmpty)
          'branchLabel': branchLabel!.trim(),
      };
}
