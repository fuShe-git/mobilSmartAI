package com.mobilsmartai.capture

import android.content.Context

/** 自绘/WebView 界面的截屏兜底能力，MVP 为空实现，二期接 MediaProjection + OCR。 */
interface ScreenCaptureProvider {
    fun capture(context: Context, callback: (String?) -> Unit)
}

class NoopScreenCapture : ScreenCaptureProvider {
    override fun capture(context: Context, callback: (String?) -> Unit) = callback(null)
}
