package com.lomatravel.app.domain

enum class Category(val id: String) {
    STAYS("stays"), FLIGHTS("flights"), TOURS("tours"), CARS("cars"), RAIL_BUS("rail_bus"),
    TRANSFERS("transfers"), INSURANCE("insurance"), ESIM("esim"), PACKAGES("packages");

    companion object {
        fun fromId(id: String?): Category = values().firstOrNull { it.id == id } ?: STAYS
    }
}

enum class DateMode { NONE, SINGLE, RANGE }

enum class ValidationError {
    DESTINATION_REQUIRED, ORIGIN_REQUIRED, START_DATE_REQUIRED, END_DATE_REQUIRED,
    END_BEFORE_START, START_IN_PAST, TRAVELLERS_RANGE, TEXT_TOO_LONG
}

/** Everything a person can enter in any search form. Dates are ISO yyyy-MM-dd strings. */
data class SearchInput(
    val category: Category,
    val origin: String = "",
    val destination: String = "",
    val startDate: String = "",
    val endDate: String = "",
    val adults: Int = 2,
    val children: Int = 0,
    val rooms: Int = 1,
    val roundTrip: Boolean = true,
    val cabin: String = "economy",
    val activity: String = "all",
    val busMode: Boolean = false,
) {
    val travellers: Int
        get() = if (category == Category.STAYS || category == Category.FLIGHTS) adults + children else adults
}

data class SearchPayload(
    val category: String,
    val origin: String?,
    val destination: String,
    val departureDate: String?,
    val returnDate: String?,
    val travellers: Int,
    val filters: Map<String, String>,
)

object SearchRules {
    const val MAX_TRAVELLERS = 20
    const val MAX_TEXT = 180

    fun needsOrigin(c: Category) = c == Category.FLIGHTS || c == Category.RAIL_BUS || c == Category.TRANSFERS

    fun dateMode(i: SearchInput): DateMode = when (i.category) {
        Category.STAYS, Category.CARS, Category.INSURANCE -> DateMode.RANGE
        Category.FLIGHTS -> if (i.roundTrip) DateMode.RANGE else DateMode.SINGLE
        Category.TOURS, Category.TRANSFERS, Category.RAIL_BUS, Category.PACKAGES -> DateMode.SINGLE
        Category.ESIM -> DateMode.NONE
    }

    /** Category ids understood by the existing /api/search endpoint. */
    fun apiCategory(i: SearchInput): String = when (i.category) {
        Category.STAYS -> "stays"
        Category.FLIGHTS -> "flights"
        Category.TOURS -> "activities"
        Category.CARS -> "cars"
        Category.RAIL_BUS -> if (i.busMode) "bus" else "rail"
        Category.TRANSFERS -> "transfers"
        Category.INSURANCE -> "insurance"
        Category.ESIM -> "esim"
        Category.PACKAGES -> "tours"
    }

    fun validate(i: SearchInput, today: String): Set<ValidationError> {
        val errors = linkedSetOf<ValidationError>()
        if (i.destination.isBlank()) errors += ValidationError.DESTINATION_REQUIRED
        if (needsOrigin(i.category) && i.origin.isBlank()) errors += ValidationError.ORIGIN_REQUIRED
        if (i.destination.length > MAX_TEXT || i.origin.length > MAX_TEXT) errors += ValidationError.TEXT_TOO_LONG
        val mode = dateMode(i)
        if (mode != DateMode.NONE) {
            if (i.startDate.isBlank()) errors += ValidationError.START_DATE_REQUIRED
            else if (i.startDate < today) errors += ValidationError.START_IN_PAST
        }
        if (mode == DateMode.RANGE) {
            if (i.endDate.isBlank()) errors += ValidationError.END_DATE_REQUIRED
            else if (i.startDate.isNotBlank()) {
                val bad = if (i.category == Category.STAYS) i.endDate <= i.startDate else i.endDate < i.startDate
                if (bad) errors += ValidationError.END_BEFORE_START
            }
        }
        if (i.travellers !in 1..MAX_TRAVELLERS) errors += ValidationError.TRAVELLERS_RANGE
        return errors
    }

    fun toPayload(i: SearchInput): SearchPayload {
        val mode = dateMode(i)
        val filters = linkedMapOf<String, String>()
        when (i.category) {
            Category.STAYS -> { filters["rooms"] = i.rooms.toString(); filters["children"] = i.children.toString() }
            Category.FLIGHTS -> { filters["cabin"] = i.cabin; filters["children"] = i.children.toString(); filters["tripType"] = if (i.roundTrip) "round" else "oneway" }
            Category.TOURS -> filters["activity"] = i.activity
            else -> Unit
        }
        return SearchPayload(
            category = apiCategory(i),
            origin = i.origin.trim().ifBlank { null },
            destination = i.destination.trim(),
            departureDate = i.startDate.ifBlank { null },
            returnDate = if (mode == DateMode.RANGE) i.endDate.ifBlank { null } else null,
            travellers = i.travellers,
            filters = filters,
        )
    }
}

object Slug {
    /** Same slug rule the website uses for /api/partners/{slug}/go. */
    fun of(name: String): String = name.lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')
}

object CurrencyConverter {
    fun convert(amount: Double, from: String, to: String, ratesPerUsd: Map<String, Double>): Double? {
        val f = ratesPerUsd[from.uppercase()] ?: return null
        val t = ratesPerUsd[to.uppercase()] ?: return null
        return amount / f * t
    }
}
