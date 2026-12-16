package com.yeneverify.yene_verify

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * User-enabled floating receipt assistant.
 *
 * The bubble is a real SYSTEM_ALERT_WINDOW owned by this foreground service, so
 * it keeps working after the Flutter activity is gone. Tapping it opens a small
 * Scan / Upload panel; both actions hand control back to MainActivity.
 */
class FloatingBubbleService : Service() {
    companion object {
        const val ACTION_START =
            "com.yeneverify.yene_verify.floating_assistant.START"
        const val ACTION_STOP =
            "com.yeneverify.yene_verify.floating_assistant.STOP"
        const val EXTRA_ACTION = "com.yeneverify.yene_verify.extra.ASSISTANT_ACTION"

        private const val CHANNEL_ID = "yene_verify_floating_assistant"
        private const val NOTIFICATION_ID = 4242

        fun start(context: Context) {
            if (!Settings.canDrawOverlays(context)) {
                FloatingAssistantStore.setEnabled(context, false)
                return
            }
            FloatingAssistantStore.setEnabled(context, true)
            val intent = Intent(context, FloatingBubbleService::class.java)
                .setAction(ACTION_START)
            ContextCompat.startForegroundService(context, intent)
        }

        fun stop(context: Context) {
            FloatingAssistantStore.setEnabled(context, false)
            context.stopService(Intent(context, FloatingBubbleService::class.java))
        }

        fun isEnabled(context: Context): Boolean =
            FloatingAssistantStore.isEnabled(context)
    }

    private lateinit var windowManager: WindowManager
    private var bubbleView: View? = null
    private var bubbleParams: WindowManager.LayoutParams? = null
    private var panelView: View? = null
    private var dismissView: View? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP ||
            !FloatingAssistantStore.isEnabled(this)
        ) {
            // A sticky restart must not resurrect the bubble after the user
            // turned the assistant off.
            FloatingAssistantStore.setEnabled(this, false)
            stopSelf()
            return START_NOT_STICKY
        }

        startInForeground()
        if (!Settings.canDrawOverlays(this)) {
            FloatingAssistantStore.setEnabled(this, false)
            stopSelf()
            return START_NOT_STICKY
        }
        if (bubbleView == null) addBubble()
        return START_STICKY
    }

    override fun onDestroy() {
        hidePanel()
        bubbleView?.let { view ->
            runCatching { windowManager.removeView(view) }
        }
        bubbleView = null
        bubbleParams = null
        super.onDestroy()
    }

    // ── Foreground notification ────────────────────────────────────────────

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager =
            getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Floating assistant",
            NotificationManager.IMPORTANCE_LOW,
        ).apply {
            description = "Keeps the Yene Verify receipt assistant available."
            setShowBadge(false)
        }
        manager.createNotificationChannel(channel)
    }

    private fun startInForeground() {
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val openPending = PendingIntent.getActivity(
            this,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val stopIntent = Intent(this, FloatingBubbleService::class.java)
            .setAction(ACTION_STOP)
        val stopPending = PendingIntent.getService(
            this,
            1,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val notification: Notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_floating_assistant)
            .setContentTitle("Yene Verify assistant")
            .setContentText("Tap the bubble to scan or upload a receipt.")
            .setContentIntent(openPending)
            .setOngoing(true)
            .setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .addAction(0, "Turn off", stopPending)
            .build()

        startForeground(NOTIFICATION_ID, notification)
    }

    // ── Bubble ─────────────────────────────────────────────────────────────

    private fun addBubble() {
        val size = dp(58)
        val margin = dp(14)
        val metrics = resources.displayMetrics
        val defaultX = metrics.widthPixels - size - margin
        val defaultY = (metrics.heightPixels * 0.42f).toInt()

        val view = FrameLayout(this).apply {
            contentDescription = "Yene Verify assistant"
            elevation = dp(8).toFloat()
            background = GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                intArrayOf(Color.parseColor("#22C55E"), Color.parseColor("#15803D")),
            ).apply {
                shape = GradientDrawable.OVAL
                setStroke(dp(2), Color.parseColor("#80FFFFFF"))
            }
        }

        val icon = ImageView(this).apply {
            setImageResource(R.drawable.ic_floating_assistant)
            setPadding(dp(15), dp(15), dp(15), dp(15))
            contentDescription = "Open receipt assistant"
        }
        view.addView(
            icon,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT,
            ),
        )

        val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            size,
            size,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
            PixelFormat.TRANSLUCENT,
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = defaultX
            y = defaultY
        }

        attachDragHandler(view, params)

        runCatching {
            windowManager.addView(view, params)
            bubbleView = view
            bubbleParams = params
        }.onFailure {
            FloatingAssistantStore.setEnabled(this, false)
            stopSelf()
        }
    }

    private fun attachDragHandler(view: View, params: WindowManager.LayoutParams) {
        val touchSlop = dp(6)
        var downX = 0
        var downY = 0
        var startX = 0
        var startY = 0
        var dragging = false

        view.setOnTouchListener { _, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    downX = event.rawX.toInt()
                    downY = event.rawY.toInt()
                    startX = params.x
                    startY = params.y
                    dragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = event.rawX.toInt() - downX
                    val dy = event.rawY.toInt() - downY
                    if (!dragging && (abs(dx) > touchSlop || abs(dy) > touchSlop)) {
                        dragging = true
                    }
                    if (dragging) {
                        params.x = startX + dx
                        params.y = startY + dy
                        runCatching { windowManager.updateViewLayout(view, params) }
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (dragging) {
                        snapToEdge(params, view)
                    } else {
                        togglePanel()
                    }
                    true
                }
                else -> false
            }
        }
    }

    private fun snapToEdge(params: WindowManager.LayoutParams, view: View) {
        val metrics = resources.displayMetrics
        val margin = dp(14)
        val maxY = max(margin, metrics.heightPixels - view.height - dp(90))
        params.y = params.y.coerceIn(margin, maxY)
        params.x = if (params.x + view.width / 2 < metrics.widthPixels / 2) {
            margin
        } else {
            metrics.widthPixels - view.width - margin
        }
        runCatching { windowManager.updateViewLayout(view, params) }
    }

    // ── Scan / Upload panel ────────────────────────────────────────────────

    private fun togglePanel() {
        if (panelView != null) {
            hidePanel()
        } else {
            showPanel()
        }
    }

    private fun showPanel() {
        val params = bubbleParams ?: return
        val panelWidth = dp(228)
        val panelHeight = WindowManager.LayoutParams.WRAP_CONTENT
        val margin = dp(12)
        val metrics = resources.displayMetrics
        val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val dismiss = View(this).apply {
            setBackgroundColor(Color.TRANSPARENT)
            isClickable = true
            setOnClickListener { hidePanel() }
        }
        val dismissParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT,
        )

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(10), dp(10), dp(10), dp(8))
            background = roundedRect(
                Color.parseColor("#F2111827"),
                1.5f,
                Color.parseColor("#33475569"),
            )
            elevation = dp(10).toFloat()
        }

        card.addView(panelTitle())

        card.addView(
            actionRow(
                icon = R.drawable.ic_assistant_camera,
                label = "Scan receipt",
                onClick = { launchAction(FloatingAssistantStore.ACTION_CAMERA) },
            ),
        )
        card.addView(
            actionRow(
                icon = R.drawable.ic_assistant_gallery,
                label = "Upload image",
                onClick = { launchAction(FloatingAssistantStore.ACTION_GALLERY) },
            ),
        )
        card.addView(divider())
        card.addView(
            actionRow(
                icon = R.drawable.ic_assistant_power,
                label = "Turn off assistant",
                tint = Color.parseColor("#F87171"),
                onClick = {
                    hidePanel()
                    FloatingAssistantStore.setEnabled(this, false)
                    stopSelf()
                },
            ),
        )

        val isBubbleOnRight = params.x + dp(58) / 2 >= metrics.widthPixels / 2
        val panelX = if (isBubbleOnRight) {
            max(margin, params.x - panelWidth - margin)
        } else {
            min(params.x + dp(58) + margin, metrics.widthPixels - panelWidth - margin)
        }
        val panelY = params.y.coerceIn(margin, max(margin, metrics.heightPixels - dp(260)))

        val panelParams = WindowManager.LayoutParams(
            panelWidth,
            panelHeight,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT,
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = panelX
            y = panelY
        }

        runCatching {
            windowManager.addView(dismiss, dismissParams)
            windowManager.addView(card, panelParams)
            dismissView = dismiss
            panelView = card
        }.onFailure {
            runCatching { windowManager.removeView(dismiss) }
            runCatching { windowManager.removeView(card) }
            dismissView = null
            panelView = null
        }
    }

    private fun hidePanel() {
        panelView?.let { runCatching { windowManager.removeView(it) } }
        dismissView?.let { runCatching { windowManager.removeView(it) } }
        panelView = null
        dismissView = null
    }

    private fun panelTitle(): View {
        return TextView(this).apply {
            text = "Yene Verify"
            setTextColor(Color.parseColor("#8FA3B8"))
            textSize = 12f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            letterSpacing = 0.08f
            setPadding(dp(10), dp(4), dp(10), dp(6))
        }
    }

    private fun actionRow(
        icon: Int,
        label: String,
        onClick: () -> Unit,
        tint: Int = Color.WHITE,
    ): View {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(10), dp(11), dp(10), dp(11))
            isClickable = true
            isFocusable = true
            background = selectableBackground()
            setOnClickListener { onClick() }
            contentDescription = label
        }
        val image = ImageView(this).apply {
            setImageResource(icon)
            setColorFilter(tint)
        }
        row.addView(image, LinearLayout.LayoutParams(dp(20), dp(20)))
        row.addView(
            TextView(this).apply {
                text = label
                setTextColor(tint)
                textSize = 15f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                setPadding(dp(12), 0, 0, 0)
            },
            LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f),
        )
        return row
    }

    private fun divider(): View {
        return View(this).apply {
            setBackgroundColor(Color.parseColor("#1F2A3746"))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(1),
            ).apply { setMargins(dp(10), dp(4), dp(10), dp(4)) }
        }
    }

    private fun launchAction(action: String) {
        hidePanel()
        FloatingAssistantStore.setPendingAction(this, action)

        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(EXTRA_ACTION, action)
        }
        startActivity(intent)
    }

    // ── Small helpers ──────────────────────────────────────────────────────

    private fun roundedRect(color: Int, radiusDp: Float, strokeColor: Int): GradientDrawable {
        return GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = dp(radiusDp.toInt()).toFloat()
            setColor(color)
            setStroke(dp(1), strokeColor)
        }
    }

    private fun selectableBackground(): GradientDrawable {
        return GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = dp(10).toFloat()
            setColor(Color.TRANSPARENT)
        }
    }

    private fun dp(value: Int): Int {
        return (value * resources.displayMetrics.density).toInt()
    }
}
