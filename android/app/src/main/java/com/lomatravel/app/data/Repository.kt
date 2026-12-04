package com.lomatravel.app.data

import android.content.Context
import com.lomatravel.app.core.Config
import com.lomatravel.app.domain.SearchPayload
import org.json.JSONException
import java.io.IOException

class TravelRepository(context: Context) {
    private val appContext = context.applicationContext
    val db: AppDatabase = AppDatabase.build(appContext)
    val prefs = Prefs(appContext)
    private val api = ApiClient(Config.apiBaseUrl)

    /** Live partner list; falls back to the list bundled from the website repository when offline. */
    suspend fun partners(): PartnersData {
        try {
            val live = api.fetchPartners().filter { it.hasLink }
            if (live.isNotEmpty()) return PartnersData(live, offline = false)
        } catch (_: IOException) {
        } catch (_: JSONException) {
        }
        return PartnersData(bundledPartners(), offline = true)
    }

    private fun bundledPartners(): List<Partner> = try {
        val text = appContext.assets.open("partners.json").bufferedReader().use { it.readText() }
        ApiParsers.partners(text).filter { it.hasLink }
    } catch (_: IOException) {
        emptyList()
    } catch (_: JSONException) {
        emptyList()
    }

    suspend fun search(payload: SearchPayload): SearchResult = api.search(payload)
}
