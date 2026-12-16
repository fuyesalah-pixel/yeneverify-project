package com.yeneverify.yene_verify

import android.content.Context

/**
 * Persistence shared by the Flutter channel, the overlay service and the boot
 * receiver. The service is intentionally independent of the Flutter engine: it
 * must be able to restart after a reboot or a swipe-away.
 */
object FloatingAssistantStore {
    private const val PREFS = "yene_verify_floating_assistant"
    private const val KEY_ENABLED = "enabled"
    private const val KEY_PENDING_ACTION = "pending_action"

    const val ACTION_CAMERA = "camera"
    const val ACTION_GALLERY = "gallery"

    fun isEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_ENABLED, false)

    fun setEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_ENABLED, enabled).apply()
    }

    fun setPendingAction(context: Context, action: String) {
        prefs(context).edit().putString(KEY_PENDING_ACTION, action).apply()
    }

    /** Returns the queued action once, then clears it. */
    fun consumePendingAction(context: Context): String? {
        val prefs = prefs(context)
        val action = prefs.getString(KEY_PENDING_ACTION, null)
        if (action != null) {
            prefs.edit().remove(KEY_PENDING_ACTION).apply()
        }
        return action
    }

    fun clearPendingAction(context: Context) {
        prefs(context).edit().remove(KEY_PENDING_ACTION).apply()
    }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
}
