package com.yeneverify.yene_verify

import android.content.Intent
import android.net.Uri
import android.provider.Settings
import android.view.WindowManager
import io.flutter.embedding.android.FlutterFragmentActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

// FlutterFragmentActivity is required by local_auth for the BiometricPrompt.
class MainActivity : FlutterFragmentActivity() {
    private val securityChannelName = "yene_verify/security"
    private val assistantChannelName = "yene_verify/floating_assistant"
    private var assistantChannel: MethodChannel? = null

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, securityChannelName)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "setSecureFlag" -> {
                        val enabled = call.arguments as? Boolean ?: true
                        if (enabled) {
                            window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
                        } else {
                            window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
                        }
                        result.success(null)
                    }
                    else -> result.notImplemented()
                }
            }

        val channel = MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            assistantChannelName,
        )
        assistantChannel = channel
        channel.setMethodCallHandler { call, result ->
            when (call.method) {
                "isSupported" -> result.success(true)
                "hasOverlayPermission" -> result.success(Settings.canDrawOverlays(this))
                "requestOverlayPermission" -> {
                    requestOverlayPermission()
                    result.success(null)
                }
                "isEnabled" -> result.success(FloatingBubbleService.isEnabled(this))
                "setEnabled" -> {
                    val enabled = call.arguments as? Boolean ?: false
                    if (!enabled) {
                        FloatingBubbleService.stop(this)
                        result.success(true)
                        return@setMethodCallHandler
                    }
                    if (!Settings.canDrawOverlays(this)) {
                        result.success(false)
                        return@setMethodCallHandler
                    }
                    runCatching { FloatingBubbleService.start(this) }
                        .onSuccess { result.success(true) }
                        .onFailure {
                            FloatingAssistantStore.setEnabled(this, false)
                            result.success(false)
                        }
                }
                "consumePendingAction" -> result.success(
                    FloatingAssistantStore.consumePendingAction(this),
                )
                "clearPendingAction" -> {
                    FloatingAssistantStore.clearPendingAction(this)
                    result.success(null)
                }
                else -> result.notImplemented()
            }
        }

        forwardAssistantIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        forwardAssistantIntent(intent)
    }

    private fun requestOverlayPermission() {
        val intent = Intent(
            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            Uri.parse("package:$packageName"),
        ).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        runCatching { startActivity(intent) }
    }

    /**
     * A tap on the native bubble launches this activity with an action extra.
     * Persist it first so a cold start (where the Flutter handler is not ready
     * yet) can still drain the action once the session is unlocked.
     */
    private fun forwardAssistantIntent(intent: Intent?) {
        val action = intent?.getStringExtra(FloatingBubbleService.EXTRA_ACTION) ?: return
        intent.removeExtra(FloatingBubbleService.EXTRA_ACTION)
        FloatingAssistantStore.setPendingAction(this, action)
        assistantChannel?.invokeMethod("onAction", action)
    }
}
