package com.mobilsmartai.core.model

import kotlinx.serialization.Serializable

@Serializable
data class Progress(
    val current: Int = 0,
    val total: Int = 0,
)

@Serializable
data class PlanItem(
    val id: String = "",
    val title: String = "",
    val done: Boolean = false,
)

@Serializable
data class HintPayload(
    val status: String = "guiding",
    val stepIndex: Int = 0,
    val stepTitle: String = "",
    val tip: String = "",
    val targetNodeId: String? = null,
    val targetBounds: List<Int>? = null,
    val progress: Progress = Progress(),
    val plan: List<PlanItem> = emptyList(),
    val reason: String = "",
    val message: String = "",
)

@Serializable
data class SessionResponse(
    val sessionId: String = "",
    val sceneId: String = "",
    val status: String = "",
    val summary: String = "",
)
