package com.lomatravel.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lomatravel.app.R
import com.lomatravel.app.data.Content
import com.lomatravel.app.data.TripEntity
import com.lomatravel.app.domain.Category
import com.lomatravel.app.ui.*

@Composable
fun TripsScreen(vm: MainViewModel, onOpen: (Category) -> Unit) {
    val trips by vm.trips.collectAsStateWithLifecycle()
    LomaScaffold(stringResource(R.string.trips_title), actions = {
        if (trips.isNotEmpty()) IconButton(onClick = { vm.clearTrips() }) { Icon(Icons.Rounded.Delete, stringResource(R.string.clear_all)) }
    }) { padding ->
        if (trips.isEmpty()) {
            Box(Modifier.padding(padding).fillMaxSize(), contentAlignment = Alignment.Center) {
                EmptyState(Icons.Rounded.CardTravel, stringResource(R.string.trips_empty_title), stringResource(R.string.trips_empty_body))
            }
        } else {
            LazyColumn(Modifier.padding(padding).fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                items(trips, key = { it.id }) { t -> TripRow(t, { vm.reopen(t); onOpen(Category.fromId(t.category)) }, { vm.deleteTrip(t.id) }) }
            }
        }
    }
}

@Composable
private fun TripRow(t: TripEntity, onOpen: () -> Unit, onDelete: () -> Unit) {
    val cat = Category.fromId(t.category)
    val title = if (t.origin.isNotBlank() && (cat == Category.FLIGHTS || cat == Category.RAIL_BUS || cat == Category.TRANSFERS)) "${t.origin} \u2192 ${t.destination}" else t.destination
    val dates = listOf(t.startDate, t.endDate).filter { it.isNotBlank() }.joinToString(" \u2013 ") { prettyDate(it) }
    val sub = listOf(stringResource(cat.label()), dates, stringResource(R.string.summary_travellers, if (cat == Category.STAYS || cat == Category.FLIGHTS) t.adults + t.children else t.adults))
        .filter { it.isNotBlank() }.joinToString(" \u00B7 ")
    RowCard(title, sub, onOpen, leading = {
        Box(Modifier.size(48.dp).clip(RoundedCornerShape(16.dp)).background(MaterialTheme.colorScheme.primaryContainer), contentAlignment = Alignment.Center) {
            Icon(cat.icon(), null, tint = MaterialTheme.colorScheme.primary)
        }
    }, trailing = {
        IconButton(onClick = onDelete) { Icon(Icons.Rounded.Close, stringResource(R.string.delete)) }
    })
}

@Composable
fun FavoritesScreen(vm: MainViewModel, onDestination: (String) -> Unit, onPartner: (String) -> Unit) {
    val favs by vm.favorites.collectAsStateWithLifecycle()
    val partnersState = vm.partners
    val context = LocalContext.current
    val context = LocalContext.current
    LomaScaffold(stringResource(R.string.fav_title)) { padding ->
        if (favs.isEmpty()) {
            Box(Modifier.padding(padding).fillMaxSize(), contentAlignment = Alignment.Center) {
                EmptyState(Icons.Rounded.FavoriteBorder, stringResource(R.string.fav_empty_title), stringResource(R.string.fav_empty_body))
            }
        } else {
            LazyColumn(Modifier.padding(padding).fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                items(favs, key = { it }) { id ->
                    if (id.startsWith("dest:")) {
                        val d = Content.destination(id.removePrefix("dest:"))
                        if (d != null) RowCard(stringResource(d.name), stringResource(d.country), { onDestination(d.id) }, leading = {
                            Box(Modifier.size(56.dp).clip(RoundedCornerShape(16.dp))) { DestinationArt(Color(d.c1), Color(d.c2), d.id.length) }
                        }, trailing = { FavoriteButton(true, { vm.toggleFavorite(id) }) })
                    } else if (id.startsWith("partner:")) {
                        val slug = id.removePrefix("partner:")
                        val p = (partnersState as? PartnersState.Ready)?.partners?.firstOrNull { it.slug == slug }
                        val name = p?.name ?: slug
                        RowCard(name, p?.categories?.joinToString(" \u00B7 ") { stringResource(apiCategoryLabel(it)) }, { onPartner(slug) }, leading = { Monogram(name, 56) },
                            trailing = { FavoriteButton(true, { vm.toggleFavorite(id) }) })
                    }
                }
            }
        }
    }
}

@Composable
fun NotificationsScreen(onBack: () -> Unit) {
    LomaScaffold(stringResource(R.string.notif_title), onBack) { padding ->
        Box(Modifier.padding(padding).fillMaxSize(), contentAlignment = Alignment.Center) {
            EmptyState(Icons.Rounded.Notifications, stringResource(R.string.notif_empty_title), stringResource(R.string.notif_empty_body))
        }
    }
}
