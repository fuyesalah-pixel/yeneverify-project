// A one-shot request from the floating assistant to open Verify with a
// specific input already selected.
//
// The assistant runs outside Flutter, so the binder sets this when the user
// taps "Scan receipt" or "Upload image"; the Verify screen consumes it and
// clears it back to null.
import 'package:flutter_riverpod/flutter_riverpod.dart';

enum VerifyLaunchAction { scan, upload }

final verifyLaunchActionProvider =
    StateProvider<VerifyLaunchAction?>((ref) => null);
