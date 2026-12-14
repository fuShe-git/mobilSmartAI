package com.mobilsmartai.overlay

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.util.TypedValue
import android.view.View

class HintOverlayView(context: Context) : View(context) {

    var tipText: String = ""

    private val density = resources.displayMetrics.density
    private val frameWidth = 3f * density
    private val cornerLength = 18f * density

    private val framePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = frameWidth
    }
    private val glowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 12f * density
    }
    private val bubblePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#F21A1A24")
    }
    private val bubbleBorderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 1.5f * density
        color = Color.parseColor("#6D5DF6")
    }
    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.WHITE
        textSize = 15f * density
    }

    private var current: FloatArray? = null
    private var target: FloatArray? = null
    private var moveAnimator: ValueAnimator? = null
    private var pulse: Float = 0f

    private val pulseAnimator = ValueAnimator.ofFloat(0f, 1f).apply {
        duration = 1400
        repeatCount = ValueAnimator.INFINITE
        addUpdateListener {
            pulse = it.animatedValue as Float
            invalidate()
        }
    }

    init {
        framePaint.shader = LinearGradient(
            0f, 0f, 300f, 0f,
            Color.parseColor("#22D3EE"), Color.parseColor("#8B5CF6"),
            Shader.TileMode.CLAMP,
        )
        glowPaint.color = Color.parseColor("#6D5DF6")
        pulseAnimator.start()
    }

    fun update(bounds: List<Int>?) {
        val next = bounds?.takeIf { it.size == 4 }?.let { box ->
            FloatArray(4) { index -> box[index].toFloat() }
        }
        if (next == null) {
            moveAnimator?.cancel()
            current = null
            target = null
            invalidate()
            return
        }

        val from = current?.copyOf()
        if (from == null) {
            current = next.copyOf()
            target = next.copyOf()
            invalidate()
            return
        }

        moveAnimator?.cancel()
        moveAnimator = ValueAnimator.ofFloat(0f, 1f).apply {
            duration = 260
            addUpdateListener { animator ->
                val fraction = animator.animatedValue as Float
                current = FloatArray(4) { index -> from[index] + (next[index] - from[index]) * fraction }
                invalidate()
            }
            start()
        }
        target = next.copyOf()
    }

    fun setTip(text: String) {
        if (tipText != text) {
            tipText = text
            invalidate()
        }
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val box = current ?: return
        val x = box[0]
        val y = box[1]
        val w = box[2]
        val h = box[3]
        if (w <= 0f || h <= 0f) return

        val radius = 12f * density
        val outer = RectF(x - 6f * density, y - 6f * density, x + w + 6f * density, y + h + 6f * density)
        glowPaint.alpha = (30 + pulse * 55).toInt()
        canvas.drawRoundRect(outer, radius + 6f * density, radius + 6f * density, glowPaint)

        val inner = RectF(x, y, x + w, y + h)
        canvas.drawRoundRect(inner, radius, radius, framePaint)
        drawCorners(canvas, inner)

        if (tipText.isBlank()) return
        drawBubble(canvas, inner)
    }

    private fun drawCorners(canvas: Canvas, box: RectF) {
        val len = cornerLength
        val paths = listOf(
            floatArrayOf(box.left, box.top + len, box.left, box.top, box.left + len, box.top),
            floatArrayOf(box.right - len, box.top, box.right, box.top, box.right, box.top + len),
            floatArrayOf(box.left, box.bottom - len, box.left, box.bottom, box.left + len, box.bottom),
            floatArrayOf(box.right - len, box.bottom, box.right, box.bottom, box.right, box.bottom - len),
        )
        val cornerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 4f * density
            color = Color.parseColor("#22D3EE")
        }
        paths.forEach { p ->
            canvas.drawLine(p[0], p[1], p[2], p[3], cornerPaint)
            canvas.drawLine(p[2], p[3], p[4], p[5], cornerPaint)
        }
    }

    private fun drawBubble(canvas: Canvas, box: RectF) {
        val textWidth = textPaint.measureText(tipText)
        val bubbleWidth = (textWidth + 34f * density).coerceAtMost(width.toFloat() - 32f * density)
        val bubbleHeight = 46f * density
        var left = (box.left + box.width() / 2f) - bubbleWidth / 2f
        left = left.coerceIn(16f * density, width - bubbleWidth - 16f * density)
        var top = box.top - bubbleHeight - 14f * density
        if (top < 8f * density) top = box.bottom + 14f * density
        if (top + bubbleHeight > height - 8f * density) top = height - bubbleHeight - 8f * density

        val rect = RectF(left, top, left + bubbleWidth, top + bubbleHeight)
        canvas.drawRoundRect(rect, 14f * density, 14f * density, bubblePaint)
        canvas.drawRoundRect(rect, 14f * density, 14f * density, bubbleBorderPaint)
        val baseline = top + bubbleHeight / 2f + textPaint.textSize / 3f
        canvas.drawText(tipText, left + 17f * density, baseline, textPaint)
    }

    override fun onDetachedFromWindow() {
        pulseAnimator.cancel()
        moveAnimator?.cancel()
        super.onDetachedFromWindow()
    }
}
