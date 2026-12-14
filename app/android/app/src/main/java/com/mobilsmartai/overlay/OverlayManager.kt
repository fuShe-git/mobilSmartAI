package com.mobilsmartai.overlay

import android.content.Context
import android.graphics.PixelFormat
import android.os.Build
import android.view.WindowManager
import com.mobilsmartai.core.model.HintPayload
import com.mobilsmartai.util.PermissionHelper

class OverlayManager(private val context: Context) {
    private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private var view: HintOverlayView? = null
    private var attached = false

    private val params = WindowManager.LayoutParams(
        WindowManager.LayoutParams.MATCH_PARENT,
        WindowManager.LayoutParams.MATCH_PARENT,
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        },
        WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
            or WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
            or WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
            or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
        PixelFormat.TRANSLUCENT,
    )

    fun show(hint: HintPayload) {
        if (!PermissionHelper.isOverlayEnabled(context)) return
        val overlay = view ?: HintOverlayView(context).also { view = it }
        overlay.setTip(hint.tip)
        overlay.update(hint.targetBounds)
        if (!attached) {
            runCatching {
                windowManager.addView(overlay, params)
                attached = true
            }
        }
    }

    fun hide() {
        if (!attached) return
        view?.let { runCatching { windowManager.removeView(it) } }
        attached = false
        view = null
    }
}
