package com.lomatravel.app.ui

import androidx.annotation.StringRes
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.ui.graphics.vector.ImageVector
import com.lomatravel.app.R
import com.lomatravel.app.domain.Category

@StringRes
fun Category.label(): Int = when (this) {
    Category.STAYS -> R.string.cat_stays
    Category.FLIGHTS -> R.string.cat_flights
    Category.TOURS -> R.string.cat_tours
    Category.CARS -> R.string.cat_cars
    Category.RAIL_BUS -> R.string.cat_rail
    Category.TRANSFERS -> R.string.cat_transfers
    Category.INSURANCE -> R.string.cat_insurance
    Category.ESIM -> R.string.cat_esim
    Category.PACKAGES -> R.string.cat_packages
}

fun Category.icon(): ImageVector = when (this) {
    Category.STAYS -> Icons.Rounded.Hotel
    Category.FLIGHTS -> Icons.Rounded.Flight
    Category.TOURS -> Icons.Rounded.Landscape
    Category.CARS -> Icons.Rounded.DirectionsCar
    Category.RAIL_BUS -> Icons.Rounded.Train
    Category.TRANSFERS -> Icons.Rounded.AirportShuttle
    Category.INSURANCE -> Icons.Rounded.Shield
    Category.ESIM -> Icons.Rounded.SimCard
    Category.PACKAGES -> Icons.Rounded.Public
}

/** Maps backend category ids (from /api/partners) to a localized label. */
@StringRes
fun apiCategoryLabel(id: String): Int = when (id) {
    "stays" -> R.string.cat_stays
    "flights" -> R.string.cat_flights
    "activities" -> R.string.cat_tours
    "tours" -> R.string.cat_packages
    "transfers" -> R.string.cat_transfers
    "cars" -> R.string.cat_cars
    "esim" -> R.string.cat_esim
    "insurance" -> R.string.cat_insurance
    "storage" -> R.string.cat_storage
    "bikes" -> R.string.cat_bikes
    "bus" -> R.string.cat_bus
    "rail" -> R.string.cat_rail_only
    else -> R.string.cat_tours
}

fun destFav(id: String) = "dest:$id"
fun partnerFav(slug: String) = "partner:$slug"
