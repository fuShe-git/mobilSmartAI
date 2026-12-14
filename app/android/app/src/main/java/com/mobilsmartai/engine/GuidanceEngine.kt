package com.mobilsmartai.engine

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import com.mobilsmartai.bridge.GuidanceModule
import com.mobilsmartai.core.ApiClient
import com.mobilsmartai.core.ScreenReader
import com.mobilsmartai.overlay.OverlayManager
import com.mobilsmartai.util.PermissionHelper

class GuidanceEngine(
    private val context: Context,
    private val sessionId: String,
    serverBaseUrl: String,
    private val goal: String,
    @Suppress("UNUSED_PARAMETER") private val targetPackage: String,
    private val onFinished: () -> Unit = {},
) {
    private val handler = Handler(Looper.getMainLooper())
    private val api = ApiClient(serverBaseUrl)
    private val overlay = OverlayManager(context)
    private var generation = 0
    private var inFlight = false
    private var stopped = false
    private var foregroundRetryCount = 0

    private val debounceRunnable = Runnable {
        generation++
        requestObserve(generation)
    }

    init {
        instance = this
    }

    fun start() {
        Log.d(TAG, "引擎启动 session=$sessionId goal=$goal")
        GuidanceModule.emitStatus("running", "正在读取当前界面")
        foregroundRetryCount = 0
        generation++
        requestObserve(generation)
    }

    /** 无障碍事件回调：600ms 防抖，避免窗口内容频繁变化造成请求风暴。 */
    fun onScreenChanged() {
        if (stopped) return
        foregroundRetryCount = 0
        handler.removeCallbacks(debounceRunnable)
        handler.postDelayed(debounceRunnable, DEBOUNCE_MS)
    }

    private fun requestObserve(gen: Int) {
        if (stopped || inFlight || gen != generation) return
        if (!PermissionHelper.isAccessibilityEnabled(context) || !PermissionHelper.isOverlayEnabled(context)) {
            stopWithError("权限已关闭，请在设置中重新开启无障碍或悬浮窗权限")
            return
        }
        val snapshot = ScreenReader.capture(context)
        if (snapshot == null || snapshot.pkg == context.packageName) {
            if (foregroundRetryCount < MAX_FOREGROUND_RETRIES) {
                foregroundRetryCount++
                handler.postDelayed({ requestObserve(gen) }, FOREGROUND_RETRY_MS)
            } else {
                GuidanceModule.emitStatus("running", "请切换到目标应用界面")
            }
            return
        }
        foregroundRetryCount = 0

        inFlight = true
        api.observe(sessionId, snapshot) { hint, error ->
            handler.post {
                inFlight = false
                if (stopped || gen != generation) return@post
                if (hint == null) {
                    GuidanceModule.emitStatus("error", error ?: "指引服务暂时不可用")
                    return@post
                }
                overlay.show(hint)
                GuidanceModule.emitHint(hint)
                when (hint.status) {
                    "done" -> {
                        GuidanceModule.emitStatus("done", "操作已完成")
                        stopInternal(notify = false)
                    }
                    "blocked" -> GuidanceModule.emitStatus("error", hint.tip)
                    else -> GuidanceModule.emitStatus("running", hint.tip)
                }
            }
        }
    }

    fun stop() = stopInternal(notify = true)

    private fun stopWithError(message: String) {
        GuidanceModule.emitStatus("error", message)
        stopInternal(notify = false)
    }

    private fun stopInternal(notify: Boolean) {
        if (stopped) return
        stopped = true
        handler.removeCallbacks(debounceRunnable)
        overlay.hide()
        api.endSession(sessionId)
        if (notify) GuidanceModule.emitStatus("idle")
        if (instance === this) instance = null
        onFinished()
        Log.d(TAG, "引擎已停止 session=$sessionId")
    }

    companion object {
        private const val TAG = "GuidanceEngine"
        private const val DEBOUNCE_MS = 600L
        private const val FOREGROUND_RETRY_MS = 300L
        private const val MAX_FOREGROUND_RETRIES = 10

        @Volatile
        var instance: GuidanceEngine? = null
    }
}
