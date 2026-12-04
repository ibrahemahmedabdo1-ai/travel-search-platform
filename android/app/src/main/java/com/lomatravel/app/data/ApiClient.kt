package com.lomatravel.app.data

import com.lomatravel.app.domain.SearchPayload
import com.lomatravel.app.domain.Slug
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.util.concurrent.TimeUnit

class ApiException(val code: Int) : IOException("HTTP $code")

/** Talks to the existing Loma Travel backend. No API secrets are used or stored here. */
class ApiClient(
    private val baseUrl: String,
    private val http: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .build(),
) {
    suspend fun fetchPartners(): List<Partner> = withContext(Dispatchers.IO) {
        ApiParsers.partners(execute(Request.Builder().url("$baseUrl/api/partners").header("Accept", "application/json").build()))
    }

    suspend fun search(payload: SearchPayload): SearchResult = withContext(Dispatchers.IO) {
        val body = ApiParsers.searchBody(payload).toRequestBody("application/json".toMediaType())
        val req = Request.Builder().url("$baseUrl/api/search").header("Accept", "application/json").post(body).build()
        ApiParsers.searchResult(execute(req))
    }

    private fun execute(req: Request): String = http.newCall(req).execute().use { r ->
        val text = r.body?.string().orEmpty()
        if (!r.isSuccessful) throw ApiException(r.code)
        text
    }
}

object ApiParsers {
    private fun JSONObject.str(key: String): String? =
        if (isNull(key)) null else optString(key).trim().ifBlank { null }

    private fun JSONArray?.strings(): List<String> =
        if (this == null) emptyList() else (0 until length()).mapNotNull { optString(it).ifBlank { null } }

    fun partners(json: String): List<Partner> {
        val arr = JSONObject(json).optJSONArray("partners") ?: return emptyList()
        return (0 until arr.length()).mapNotNull { i ->
            val o = arr.optJSONObject(i) ?: return@mapNotNull null
            val name = o.str("name") ?: return@mapNotNull null
            Partner(name, Slug.of(name), o.optJSONArray("categories").strings(), o.optBoolean("hasAffiliateLink"), o.optString("mobile"))
        }
    }

    fun searchBody(p: SearchPayload): String {
        val o = JSONObject()
        o.put("category", p.category)
        p.origin?.let { o.put("origin", it) }
        o.put("destination", p.destination)
        p.departureDate?.let { o.put("departureDate", it) }
        p.returnDate?.let { o.put("returnDate", it) }
        o.put("travellers", p.travellers)
        val f = JSONObject()
        p.filters.forEach { (k, v) -> f.put(k, v) }
        o.put("filters", f)
        return o.toString()
    }

    fun searchResult(json: String): SearchResult {
        val root = JSONObject(json)
        val sid = root.optJSONObject("search")?.str("id")
        val arr = root.optJSONArray("offers")
        val offers = if (arr == null) emptyList() else (0 until arr.length()).mapNotNull { i ->
            val o = arr.optJSONObject(i) ?: return@mapNotNull null
            Offer(
                id = o.str("id") ?: "offer-$i",
                title = o.str("title") ?: return@mapNotNull null,
                price = o.str("price")?.toDoubleOrNull(),
                currency = o.str("currency"),
                deeplink = o.str("deeplink")?.takeIf { it.startsWith("https://") },
                updatedAt = o.str("fetched_at"),
            )
        }
        return SearchResult(sid, offers)
    }
}
