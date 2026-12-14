package com.mobilsmartai.bridge

import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.mobilsmartai.core.ApiClient
import com.mobilsmartai.core.model.HintPayload
import com.mobilsmartai.engine.GuidanceForegroundService
import com.mobilsmartai.util.PermissionHelper

class GuidanceModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    init {
        current = this
    }

    override fun getName(): String = NAME

    @ReactMethod
    fun checkPermissions(promise: Promise) {
        val context: Context = reactContext.applicationContext
        promise.resolve(Arguments.createMap().apply {
            putBoolean("accessibility", PermissionHelper.isAccessibilityEnabled(context))
            putBoolean("overlay", PermissionHelper.isOverlayEnabled(context))
            putBoolean("notification", PermissionHelper.isNotificationEnabled(context))
            putBoolean("wechatInstalled", PermissionHelper.isWechatInstalled(context))
            putArray("installedApps", Arguments.createArray().apply {
                PermissionHelper.getInstalledApps(context).forEach { app ->
                    pushMap(Arguments.createMap().apply {
                        putString("packageName", app.packageName)
                        putString("label", app.label)
                    })
                }
            })
        })
    }

    @ReactMethod
    fun openSettings(which: String) {
        PermissionHelper.openSettings(reactContext.applicationContext, which)
    }

    @ReactMethod
    fun openApp(packageName: String, promise: Promise) {
        val opened = PermissionHelper.openApp(reactContext.applicationContext, packageName)
        if (opened) {
            promise.resolve(true)
        } else {
            promise.reject("APP_OPEN_FAILED", "无法打开应用：$packageName")
        }
    }

    @ReactMethod
    fun startSession(
        goal: String,
        serverBaseUrl: String,
        sceneId: String,
        targetPackage: String,
        promise: Promise,
    ) {
        val context = reactContext.applicationContext
        if (!PermissionHelper.isAccessibilityEnabled(context) || !PermissionHelper.isOverlayEnabled(context)) {
            promise.reject("PERMISSION_DENIED", "请先开启无障碍服务和悬浮窗权限")
            return
        }

        ApiClient(serverBaseUrl).createSession(goal, sceneId, targetPackage) { sessionId, error ->
            if (sessionId.isNullOrBlank()) {
                promise.reject("SESSION_FAILED", error ?: "会话创建失败")
                return@createSession
            }
            val intent = Intent(context, GuidanceForegroundService::class.java).apply {
                action = GuidanceForegroundService.ACTION_START
                putExtra(GuidanceForegroundService.EXTRA_SESSION_ID, sessionId)
                putExtra(GuidanceForegroundService.EXTRA_SERVER_URL, serverBaseUrl)
                putExtra(GuidanceForegroundService.EXTRA_GOAL, goal)
                putExtra(GuidanceForegroundService.EXTRA_TARGET_PACKAGE, targetPackage)
            }
            ContextCompat.startForegroundService(context, intent)
            promise.resolve(Arguments.createMap().apply { putString("sessionId", sessionId) })
        }
    }

    @ReactMethod
    fun stopSession() {
        val context = reactContext.applicationContext
        val intent = Intent(context, GuidanceForegroundService::class.java).apply {
            action = GuidanceForegroundService.ACTION_STOP
        }
        context.startService(intent)
    }

    @ReactMethod
    fun addListener(@Suppress("UNUSED_PARAMETER") eventName: String) = Unit

    @ReactMethod
    fun removeListeners(@Suppress("UNUSED_PARAMETER") count: Int) = Unit

    private fun emit(name: String, body: WritableMap) {
        reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(name, body)
    }

    companion object {
        const val NAME = "GuidanceModule"

        @Volatile
        private var current: GuidanceModule? = null

        fun emitHint(hint: HintPayload) {
            current?.emit("GuidanceHint", hint.toWritableMap())
        }

        fun emitStatus(state: String, message: String? = null) {
            current?.emit("GuidanceStatus", Arguments.createMap().apply {
                putString("state", state)
                putString("message", message ?: "")
            })
        }

        private fun HintPayload.toWritableMap(): WritableMap = Arguments.createMap().apply {
            putString("status", status)
            putInt("stepIndex", stepIndex)
            putString("stepTitle", stepTitle)
            putString("tip", tip)
            putString("targetNodeId", targetNodeId)
            targetBounds?.let { bounds ->
                putArray("targetBounds", Arguments.createArray().apply { bounds.forEach(::pushInt) })
            }
            putMap("progress", Arguments.createMap().apply {
                putInt("current", progress.current)
                putInt("total", progress.total)
            })
            putArray("plan", Arguments.createArray().apply {
                plan.forEach { item ->
                    pushMap(Arguments.createMap().apply {
                        putString("id", item.id)
                        putString("title", item.title)
                        putBoolean("done", item.done)
                    })
                }
            })
            putString("reason", reason)
            putString("message", message)
        }
    }
}
