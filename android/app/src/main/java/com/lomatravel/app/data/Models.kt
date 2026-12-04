package com.lomatravel.app.data

data class Partner(
    val name: String,
    val slug: String,
    val categories: List<String>,
    val hasLink: Boolean,
    val mobile: String,
)

data class Offer(
    val id: String,
    val title: String,
    val price: Double?,
    val currency: String?,
    val deeplink: String?,
    val updatedAt: String?,
)

data class SearchResult(val sessionId: String?, val offers: List<Offer>)

data class PartnersData(val partners: List<Partner>, val offline: Boolean)
