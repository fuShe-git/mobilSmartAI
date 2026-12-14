package com.mobilsmartai.core

import android.content.Context
import android.util.DisplayMetrics
import android.view.WindowManager
import com.mobilsmartai.accessibility.GuidanceAccessibilityService
import com.mobilsmartai.core.model.ScreenSnapshot
import com.mobilsmartai.core.model.UiNode

object ScreenReader {
    private const val MAX_DEPTH = 30
    private const val MAX_NODES = 150

    fun capture(context: Context): ScreenSnapshot? {
        val service = GuidanceAccessibilityService.instance ?: return null
        val root = service.rootInActiveWindow ?: return null
        val nodes = ArrayList<UiNode>(MAX_NODES)
        var counter = 0

        fun walk(node: android.view.accessibility.AccessibilityNodeInfo, depth: Int) {
            if (depth > MAX_DEPTH || nodes.size >= MAX_NODES) return
            counter++
            NodeCompressor.compress(node, "n$counter")?.let(nodes::add)
            val count = node.childCount
            for (index in 0 until count) {
                val child = node.getChild(index) ?: continue
                walk(child, depth + 1)
            }
        }

        walk(root, 0)

        val metrics = DisplayMetrics()
        val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as? WindowManager
        @Suppress("DEPRECATION")
        windowManager?.defaultDisplay?.getMetrics(metrics)

        return ScreenSnapshot(
            pkg = root.packageName?.toString().orEmpty(),
            activity = "",
            w = metrics.widthPixels,
            h = metrics.heightPixels,
            d = metrics.density,
            ts = System.currentTimeMillis(),
            nodes = nodes,
        )
    }
}
