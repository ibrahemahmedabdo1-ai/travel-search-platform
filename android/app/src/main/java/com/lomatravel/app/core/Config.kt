package com.lomatravel.app.core

import com.lomatravel.app.BuildConfig

/** Environment/provider configuration, kept out of UI code. No secrets live in the app. */
object Config {
    /** Existing Loma Travel backend (Next.js on Vercel + Neon). Override with -PAPI_BASE_URL=... */
    val apiBaseUrl: String get() = BuildConfig.API_BASE_URL.trimEnd('/')
    val websiteUrl: String get() = apiBaseUrl

    /** Indicative rates per 1 USD for display only. Offer prices are always shown in their own currency first. */
    val indicativeRatesPerUsd: Map<String, Double> = mapOf(
        "USD" to 1.0, "EUR" to 0.92, "GBP" to 0.79, "SAR" to 3.75, "AED" to 3.67, "EGP" to 48.0,
    )
    val supportedCurrencies: List<String> = listOf("USD", "EUR", "GBP", "SAR", "AED", "EGP")
}
