package com.mobilsmartai.engine

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import android.util.Log
import com.mobilsmartai.R

class GuidanceForegroundService : Service() {

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                startForeground(NOTIFICATION_ID, buildNotification())
                GuidanceEngine.instance?.stop()
                GuidanceEngine(
                    applicationContext,
                    intent.getStringExtra(EXTRA_SESSION_ID).orEmpty(),
                    intent.getStringExtra(EXTRA_SERVER_URL).orEmpty(),
                    intent.getStringExtra(EXTRA_GOAL).orEmpty(),
                    intent.getStringExtra(EXTRA_TARGET_PACKAGE).orEmpty(),
                    onFinished = {
                        stopForeground(STOP_FOREGROUND_REMOVE)
                        stopSelf()
                    },
                ).start()
            }
            ACTION_STOP -> {
                GuidanceEngine.instance?.stop()
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
            }
        }
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onDestroy() {
        GuidanceEngine.instance?.stop()
        super.onDestroy()
    }

    private fun buildNotification(): Notification {
        val stopIntent = Intent(this, GuidanceForegroundService::class.java).apply {
            action = ACTION_STOP
        }
        val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }
        val stopPending = PendingIntent.getService(this, 1, stopIntent, flags)

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(getString(R.string.notification_title))
            .setContentText(getString(R.string.notification_text))
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .addAction(R.drawable.ic_notification, getString(R.string.notification_stop), stopPending)
            .build()
    }

    companion object {
        const val ACTION_START = "com.mobilsmartai.action.START"
        const val ACTION_STOP = "com.mobilsmartai.action.STOP"
        const val EXTRA_SESSION_ID = "sessionId"
        const val EXTRA_SERVER_URL = "serverUrl"
        const val EXTRA_GOAL = "goal"
        const val EXTRA_TARGET_PACKAGE = "targetPackage"

        private const val CHANNEL_ID = "guidance_service"
        private const val NOTIFICATION_ID = 1001

        fun createNotificationChannel(context: Context) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
            val channel = NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.notification_channel_name),
                NotificationManager.IMPORTANCE_LOW,
            )
            val manager = context.getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
            Log.d("GuidanceService", "通知渠道已创建")
        }
    }
}

fun createNotificationChannel(context: Context) =
    GuidanceForegroundService.createNotificationChannel(context)
