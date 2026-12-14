package com.mobilsmartai.core.model

import kotlinx.serialization.Serializable

@Serializable
data class UiNode(
    val i: String,
    val t: String = "",
    val ds: String = "",
    val cls: String = "",
    val vid: String = "",
    val b: List<Int> = listOf(0, 0, 0, 0),
    val clk: Boolean = false,
    val ed: Boolean = false,
)

@Serializable
data class ScreenSnapshot(
    val pkg: String = "",
    val activity: String = "",
    val w: Int = 0,
    val h: Int = 0,
    val d: Float = 1f,
    val ts: Long = 0L,
    val nodes: List<UiNode> = emptyList(),
)
