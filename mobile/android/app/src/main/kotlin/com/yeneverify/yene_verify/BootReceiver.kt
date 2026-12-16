package com.yeneverify.yene_verify

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Settings

/**
 * Restores the user-enabled overlay after a reboot. If overlay access was
 * revoked while the device was off, the toggle is cleared instead of leaving a
 * service that cannot draw anything.
 */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != Intent.ACTION_BOOT_COMPLETED) return
        if (!FloatingAssistantStore.isEnabled(context)) return

        if (!Settings.canDrawOverlays(context)) {
            FloatingAssistantStore.setEnabled(context, false)
            return
        }
        runCatching { FloatingBubbleService.start(context) }
    }
}
