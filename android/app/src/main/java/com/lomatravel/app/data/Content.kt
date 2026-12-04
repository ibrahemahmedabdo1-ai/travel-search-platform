package com.lomatravel.app.data

import androidx.annotation.StringRes
import com.lomatravel.app.R
import com.lomatravel.app.domain.Category

/** Editorial content bundled with the app. It contains no prices, ratings or availability. */
data class Destination(
    val id: String,
    val query: String, // English search term sent to the API
    @StringRes val name: Int,
    @StringRes val country: Int,
    @StringRes val blurb: Int,
    @StringRes val season: Int,
    @StringRes val highlights: Int,
    val c1: Long,
    val c2: Long,
    val imageUrl: String? = null, // set to a licensed photo URL to override the generated artwork
)

data class Experience(val id: String, @StringRes val title: Int, @StringRes val desc: Int, val destId: String)
data class Guide(val id: String, @StringRes val title: Int, @StringRes val body: Int, val c1: Long, val c2: Long, val imageUrl: String? = null)

object Content {
    val destinations = listOf(
        Destination("dubai", "Dubai", R.string.d_dubai_name, R.string.d_dubai_country, R.string.d_dubai_blurb, R.string.d_dubai_season, R.string.d_dubai_hl, 0xFF1D4ED8, 0xFFF97316, "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=85"),
        Destination("istanbul", "Istanbul", R.string.d_istanbul_name, R.string.d_istanbul_country, R.string.d_istanbul_blurb, R.string.d_istanbul_season, R.string.d_istanbul_hl, 0xFF7C2D12, 0xFFFFAD43, "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1200&q=85"),
        Destination("paris", "Paris", R.string.d_paris_name, R.string.d_paris_country, R.string.d_paris_blurb, R.string.d_paris_season, R.string.d_paris_hl, 0xFF312E81, 0xFFF472B6, "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=85"),
        Destination("rome", "Rome", R.string.d_rome_name, R.string.d_rome_country, R.string.d_rome_blurb, R.string.d_rome_season, R.string.d_rome_hl, 0xFF9A3412, 0xFFFCD34D, "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1200&q=85"),
        Destination("cairo", "Cairo", R.string.d_cairo_name, R.string.d_cairo_country, R.string.d_cairo_blurb, R.string.d_cairo_season, R.string.d_cairo_hl, 0xFFB45309, 0xFFFDE68A, "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=1200&q=85"),
        Destination("maldives", "Maldives", R.string.d_maldives_name, R.string.d_maldives_country, R.string.d_maldives_blurb, R.string.d_maldives_season, R.string.d_maldives_hl, 0xFF0E7490, 0xFF5EEAD4, "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200&q=85"),
        Destination("bali", "Bali", R.string.d_bali_name, R.string.d_bali_country, R.string.d_bali_blurb, R.string.d_bali_season, R.string.d_bali_hl, 0xFF166534, 0xFFA3E635, "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=85"),
        Destination("tokyo", "Tokyo", R.string.d_tokyo_name, R.string.d_tokyo_country, R.string.d_tokyo_blurb, R.string.d_tokyo_season, R.string.d_tokyo_hl, 0xFF831843, 0xFF60A5FA, "https://images.unsplash.com/photo-1540959733332-eab4dearlos?auto=format&fit=crop&w=1200&q=85"),
    )

    val experiences = listOf(
        Experience("safari", R.string.ex_safari_t, R.string.ex_safari_d, "dubai"),
        Experience("bosphorus", R.string.ex_bosphorus_t, R.string.ex_bosphorus_d, "istanbul"),
        Experience("rome", R.string.ex_rome_t, R.string.ex_rome_d, "rome"),
        Experience("giza", R.string.ex_giza_t, R.string.ex_giza_d, "cairo"),
    )

    val guides = listOf(
        Guide("g1", R.string.g1_t, R.string.g1_b, 0xFF10264D, 0xFF38A4FF, "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1000&q=85"),
        Guide("g2", R.string.g2_t, R.string.g2_b, 0xFF7C2D12, 0xFFFFAD43, "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000&q=85"),
        Guide("g3", R.string.g3_t, R.string.g3_b, 0xFF1D4ED8, 0xFF93C5FD, "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&q=85"),
        Guide("g4", R.string.g4_t, R.string.g4_b, 0xFF0E7490, 0xFF5EEAD4, "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1000&q=85"),
    )

    fun destination(id: String?): Destination? = destinations.firstOrNull { it.id == id }
}
