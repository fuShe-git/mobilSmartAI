package com.mobilsmartai.accessibility

import android.view.accessibility.AccessibilityEvent
import android.accessibilityservice.AccessibilityService
import com.mobilsmartai.engine.GuidanceEngine

class GuidanceAccessibilityService : AccessibilityService() {

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent) {
        val pkg = event.packageName?.toString() ?: return
        // 忽略自身与输入法，否则悬浮窗重绘会自我触发
        if (pkg == packageName || pkg.contains("inputmethod", ignoreCase = true)) return
        GuidanceEngine.instance?.onScreenChanged()
    }

    override fun onInterrupt() = Unit

    override fun onDestroy() {
        instance = null
        super.onDestroy()
    }

    companion object {
        @Volatile
        var instance: GuidanceAccessibilityService? = null
    }
}
