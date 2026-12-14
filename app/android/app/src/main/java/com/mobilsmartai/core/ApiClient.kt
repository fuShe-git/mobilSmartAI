package com.mobilsmartai.core

import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import okhttp3.Call
import okhttp3.Callback
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import java.io.IOException
import java.util.concurrent.TimeUnit
import com.mobilsmartai.core.model.HintPayload
import com.mobilsmartai.core.model.ScreenSnapshot
import com.mobilsmartai.core.model.SessionResponse

@Serializable
private data class CreateSessionBody(
    val goal: String,
    val sceneId: String? = null,
    val appPackage: String? = null,
)

class ApiClient(private val baseUrl: String) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    private val http = OkHttpClient.Builder()
        .connectTimeout(5, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .writeTimeout(10, TimeUnit.SECONDS)
        .build()

    fun createSession(
        goal: String,
        sceneId: String?,
        appPackage: String?,
        callback: (String?, String?) -> Unit,
    ) {
        val body = json.encodeToString(CreateSessionBody(goal, sceneId, appPackage))
            .toRequestBody(JSON_MEDIA.toMediaType())
        val request = Request.Builder()
            .url(endpoint("/api/v1/sessions"))
            .post(body)
            .build()

        http.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                callback(null, "无法连接服务端：${e.message}")
            }

            override fun onResponse(call: Call, response: Response) {
                response.use {
                    val text = it.body?.string().orEmpty()
                    if (!it.isSuccessful) {
                        callback(null, "服务端返回 ${it.code}：$text")
                        return
                    }
                    runCatching { json.decodeFromString<SessionResponse>(text) }
                        .onSuccess { callback(it.sessionId, null) }
                        .onFailure { callback(null, "解析会话响应失败：${it.message}") }
                }
            }
        })
    }

    fun observe(
        sessionId: String,
        snapshot: ScreenSnapshot,
        callback: (HintPayload?, String?) -> Unit,
    ) {
        val body = json.encodeToString(snapshot).toRequestBody(JSON_MEDIA.toMediaType())
        val request = Request.Builder()
            .url(endpoint("/api/v1/sessions/$sessionId/observe"))
            .post(body)
            .build()

        http.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                callback(null, "指引请求失败：${e.message}")
            }

            override fun onResponse(call: Call, response: Response) {
                response.use {
                    val text = it.body?.string().orEmpty()
                    if (!it.isSuccessful) {
                        callback(null, "服务端返回 ${it.code}：$text")
                        return
                    }
                    runCatching { json.decodeFromString<HintPayload>(text) }
                        .onSuccess { callback(it, null) }
                        .onFailure { callback(null, "解析指引响应失败：${it.message}") }
                }
            }
        })
    }

    fun endSession(sessionId: String) {
        val request = Request.Builder()
            .url(endpoint("/api/v1/sessions/$sessionId/end"))
            .post("{}".toRequestBody(JSON_MEDIA.toMediaType()))
            .build()
        http.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) = Unit
            override fun onResponse(call: Call, response: Response) {
                response.close()
            }
        })
    }

    private fun endpoint(path: String): String = baseUrl.trim().trimEnd('/') + path

    companion object {
        private const val JSON_MEDIA = "application/json"
    }
}
