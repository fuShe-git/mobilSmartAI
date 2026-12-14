package com.mobilsmartai.core

import android.graphics.Rect
import android.view.accessibility.AccessibilityNodeInfo
import com.mobilsmartai.core.model.UiNode

object NodeCompressor {
    private const val MAX_TEXT = 40
    private const val MAX_DESC = 60
    private const val MAX_ID = 60

    fun compress(node: AccessibilityNodeInfo, id: String): UiNode? {
        val rawText = node.text?.toString()?.trim().orEmpty()
        val desc = node.contentDescription?.toString()?.trim().orEmpty()
        val viewId = node.viewIdResourceName?.substringAfterLast('/')?.trim().orEmpty()
        val clickable = node.isClickable
        val editable = node.isEditable

        if (rawText.isEmpty() && desc.isEmpty() && viewId.isEmpty() && !clickable && !editable) {
            return null
        }

        val rect = Rect()
        node.getBoundsInScreen(rect)

        // 密码类节点的文本与描述一律不上报
        val safeText = if (node.isPassword) "" else rawText.take(MAX_TEXT)
        val safeDesc = if (node.isPassword) "" else desc.take(MAX_DESC)

        return UiNode(
            i = id,
            t = safeText,
            ds = safeDesc,
            cls = node.className?.toString()?.substringAfterLast('.')?.take(MAX_TEXT).orEmpty(),
            vid = viewId.take(MAX_ID),
            b = listOf(rect.left, rect.top, rect.width(), rect.height()),
            clk = clickable,
            ed = editable,
        )
    }
}
