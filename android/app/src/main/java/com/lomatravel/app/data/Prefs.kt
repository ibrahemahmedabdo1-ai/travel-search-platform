package com.lomatravel.app.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "loma_prefs")

class Prefs(private val context: Context) {
    private val onboardingKey = booleanPreferencesKey("onboarding_done")
    private val currencyKey = stringPreferencesKey("currency")
    private val cityKey = stringPreferencesKey("home_city")

    val onboardingDone: Flow<Boolean> = context.dataStore.data.map { it[onboardingKey] ?: false }
    val currency: Flow<String> = context.dataStore.data.map { it[currencyKey] ?: "USD" }
    val homeCity: Flow<String> = context.dataStore.data.map { it[cityKey] ?: "" }

    suspend fun setOnboardingDone() = context.dataStore.edit { it[onboardingKey] = true }
    suspend fun setCurrency(code: String) = context.dataStore.edit { it[currencyKey] = code }
    suspend fun setHomeCity(city: String) = context.dataStore.edit { it[cityKey] = city.trim() }
}
