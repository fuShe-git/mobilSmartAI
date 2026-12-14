package com.mobilsmartai.scene

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import com.mobilsmartai.util.PermissionHelper

@Serializable
data class SceneKnowledge(
    val id: String = "",
    val name: String = "",
    val appPackage: String = "",
    val appLabel: String = "",
    val intentKeywords: List<String> = emptyList(),
)

/**
 * MVP 只读取 App 内置场景知识。
 * fetchRemote 已定义但不调用，二期可切换为"远程优先、本地兜底"。
 */
class SceneRepository(private val context: Context) {
    private val json = Json { ignoreUnknownKeys = true }
    private val scenes: List<SceneKnowledge> by lazy { loadLocal() }

    fun list(): List<SceneKnowledge> = scenes

    fun resolve(goal: String): SceneKnowledge? {
        val matched = scenes.maxByOrNull { scene ->
            scene.intentKeywords.count { keyword -> keyword.isNotEmpty() && keyword in goal }
        } ?: return null
        return if (matched.intentKeywords.any { it in goal }) matched else null
    }

    private fun loadLocal(): List<SceneKnowledge> = runCatching {
        context.assets.list("scenes")
            .orEmpty()
            .filter { it.endsWith(".json") }
            .mapNotNull { name ->
                runCatching {
                    json.decodeFromString<SceneKnowledge>(
                        context.assets.open("scenes/$name").bufferedReader().use { it.readText() }
                    )
                }.getOrNull()
            }
    }.getOrDefault(emptyList())

    fun fetchRemote(baseUrl: String, callback: (List<SceneKnowledge>?) -> Unit) {
        // 二期实现：GET {baseUrl}/api/v1/scenes，失败时回调 null 继续使用本地配置
        callback(null)
    }

    fun isTargetInstalled(): Boolean = PermissionHelper.isWechatInstalled(context)
}
