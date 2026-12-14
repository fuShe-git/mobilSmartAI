package com.mobilsmartai.util

import android.Manifest
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import android.accessibilityservice.AccessibilityServiceInfo
import androidx.core.content.ContextCompat
import com.mobilsmartai.accessibility.GuidanceAccessibilityService

data class InstalledAppInfo(val packageName: String, val label: String)

object PermissionHelper {
    private const val WECHAT_PACKAGE = "com.tencent.mm"

    fun isAccessibilityEnabled(context: Context): Boolean {
        val component = ComponentName(context, GuidanceAccessibilityService::class.java)
        val flat = runCatching {
            Settings.Secure.getString(context.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES)
        }.getOrNull().orEmpty()
        val inSettings = flat.split(':').any {
            it.equals(component.flattenToString(), true) || it.contains(component.className, true)
        }
        val manager = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
        val running = manager?.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_GENERIC)
            ?.any { it.id?.contains(component.className, true) == true } == true
        return inSettings || running
    }

    fun isOverlayEnabled(context: Context): Boolean = Settings.canDrawOverlays(context)

    fun isNotificationEnabled(context: Context): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.POST_NOTIFICATIONS,
        ) == PackageManager.PERMISSION_GRANTED
    }

    fun getInstalledApps(context: Context): List<InstalledAppInfo> {
        val pm = context.packageManager
        return pm.getInstalledPackages(0).map { info ->
            val label = runCatching { info.applicationInfo?.loadLabel(pm)?.toString() }
                .getOrNull()
                ?.takeIf { it.isNotBlank() }
                ?: info.packageName
            InstalledAppInfo(info.packageName, label)
        }.sortedBy { it.label }
    }

    fun isAppInstalled(context: Context, packageName: String): Boolean = try {
        @Suppress("DEPRECATION")
        context.packageManager.getPackageInfo(packageName, 0) != null
    } catch (_: PackageManager.NameNotFoundException) {
        false
    }

    fun isWechatInstalled(context: Context): Boolean = isAppInstalled(context, WECHAT_PACKAGE)

    fun openApp(context: Context, packageName: String): Boolean {
        val intent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return false
        return try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    fun openSettings(context: Context, which: String) {
        val intent = when (which) {
            "accessibility" -> Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            "overlay" -> Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${context.packageName}"),
            )
            "notification" -> Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
            }
            else -> Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.parse("package:${context.packageName}")
            }
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
    }
}
