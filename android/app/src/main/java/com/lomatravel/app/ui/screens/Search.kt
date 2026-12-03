package com.lomatravel.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lomatravel.app.R
import com.lomatravel.app.domain.*
import com.lomatravel.app.ui.*

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SearchScreen(vm: MainViewModel, initial: Category, onBack: () -> Unit, onSubmit: () -> Unit) {
    var currentId by rememberSaveable { mutableStateOf(initial.id) }
    val cat = Category.fromId(currentId)
    val input = vm.draft(cat)
    val homeCity by vm.homeCity.collectAsStateWithLifecycle()
    val ctx = LocalContext.current
    val today = remember { todayIso() }
    var errors by remember(currentId) { mutableStateOf(emptySet<ValidationError>()) }

    LaunchedEffect(currentId, homeCity) {
        val d = vm.draft(cat)
        if ((cat == Category.FLIGHTS || cat == Category.RAIL_BUS) && d.origin.isBlank() && homeCity.isNotBlank()) {
            vm.updateDraft(d.copy(origin = homeCity))
        }
    }

    fun update(i: SearchInput) = vm.updateDraft(i)
    fun msg(e: ValidationError): String = ctx.getString(
        when (e) {
            ValidationError.DESTINATION_REQUIRED -> R.string.err_dest_required
            ValidationError.ORIGIN_REQUIRED -> R.string.err_origin_required
            ValidationError.START_DATE_REQUIRED, ValidationError.END_DATE_REQUIRED -> R.string.err_date_required
            ValidationError.END_BEFORE_START -> R.string.err_end_before
            ValidationError.START_IN_PAST -> R.string.err_past
            ValidationError.TRAVELLERS_RANGE -> R.string.err_pax
            ValidationError.TEXT_TOO_LONG -> R.string.err_too_long
        },
    )
    fun errFor(vararg list: ValidationError): String? = list.firstOrNull { it in errors }?.let { msg(it) }

    val mode = SearchRules.dateMode(input)
    val destLabel = when (cat) {
        Category.FLIGHTS, Category.RAIL_BUS, Category.TRANSFERS -> R.string.f_to
        Category.CARS -> R.string.f_pickup_loc
        else -> R.string.f_destination
    }
    val startLabel = when (cat) {
        Category.STAYS -> R.string.f_checkin
        Category.FLIGHTS, Category.PACKAGES -> R.string.f_depart
        Category.CARS -> R.string.f_pickup_date
        Category.INSURANCE -> R.string.f_start_date
        else -> R.string.f_date
    }
    val endLabel = when (cat) {
        Category.STAYS -> R.string.f_checkout
        Category.FLIGHTS -> R.string.f_return
        Category.CARS -> R.string.f_return_date
        else -> R.string.f_end_date
    }
    val paxLabel = when (cat) {
        Category.TOURS -> R.string.f_participants
        Category.TRANSFERS, Category.RAIL_BUS -> R.string.f_passengers
        Category.ESIM -> R.string.f_devices
        Category.INSURANCE, Category.PACKAGES -> R.string.f_travellers
        else -> R.string.f_adults
    }

    LomaScaffold(title = stringResource(cat.label()), onBack = onBack) { padding ->
        Column(Modifier.padding(padding).fillMaxSize()) {
            LazyRow(contentPadding = PaddingValues(horizontal = 16.dp, vertical = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(Category.values().toList(), key = { it.id }) { c ->
                    FilterChip(
                        selected = c == cat, onClick = { currentId = c.id },
                        label = { Text(stringResource(c.label())) },
                        leadingIcon = { Icon(c.icon(), null, Modifier.size(18.dp)) },
                    )
                }
            }
            Column(
                Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (cat == Category.FLIGHTS) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(!input.roundTrip, { update(input.copy(roundTrip = false)) }, { Text(stringResource(R.string.f_oneway)) })
                        FilterChip(input.roundTrip, { update(input.copy(roundTrip = true)) }, { Text(stringResource(R.string.f_roundtrip)) })
                    }
                }
                if (cat == Category.RAIL_BUS) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(!input.busMode, { update(input.copy(busMode = false)) }, { Text(stringResource(R.string.cat_rail_only)) }, leadingIcon = { Icon(Icons.Rounded.Train, null, Modifier.size(18.dp)) })
                        FilterChip(input.busMode, { update(input.copy(busMode = true)) }, { Text(stringResource(R.string.cat_bus)) }, leadingIcon = { Icon(Icons.Rounded.DirectionsBus, null, Modifier.size(18.dp)) })
                    }
                }

                if (SearchRules.needsOrigin(cat)) {
                    val originLabel = if (cat == Category.TRANSFERS) R.string.f_airport else R.string.f_from
                    LomaTextField(
                        input.origin, { update(input.copy(origin = it)) }, stringResource(originLabel),
                        if (cat == Category.TRANSFERS) Icons.Rounded.AirportShuttle else Icons.Rounded.TripOrigin,
                        error = errFor(ValidationError.ORIGIN_REQUIRED),
                    )
                    if (cat != Category.TRANSFERS) {
                        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                            IconButton(onClick = { update(input.copy(origin = input.destination, destination = input.origin)) }) {
                                Icon(Icons.Rounded.SwapVert, stringResource(R.string.swap))
                            }
                        }
                    }
                }
                LomaTextField(
                    input.destination, { update(input.copy(destination = it)) }, stringResource(destLabel), Icons.Rounded.Place,
                    error = errFor(ValidationError.DESTINATION_REQUIRED, ValidationError.TEXT_TOO_LONG),
                )
                if (cat == Category.CARS) {
                    LomaTextField(input.origin, { update(input.copy(origin = it)) }, stringResource(R.string.f_dropoff_loc), Icons.Rounded.Place)
                }

                if (mode != DateMode.NONE) {
                    DateField(
                        stringResource(startLabel), input.startDate, today,
                        onPick = { d -> update(input.copy(startDate = d, endDate = if (input.endDate.isNotBlank() && input.endDate < d) "" else input.endDate)) },
                        error = errFor(ValidationError.START_DATE_REQUIRED, ValidationError.START_IN_PAST),
                    )
                }
                if (mode == DateMode.RANGE) {
                    DateField(
                        stringResource(endLabel), input.endDate, input.startDate.ifBlank { today },
                        onPick = { d -> update(input.copy(endDate = d)) },
                        error = errFor(ValidationError.END_DATE_REQUIRED, ValidationError.END_BEFORE_START),
                    )
                }

                Stepper(stringResource(paxLabel), input.adults, 1, 9, { update(input.copy(adults = it)) })
                if (cat == Category.STAYS || cat == Category.FLIGHTS) {
                    Stepper(stringResource(R.string.f_children), input.children, 0, 9, { update(input.copy(children = it)) })
                }
                if (cat == Category.STAYS) {
                    Stepper(stringResource(R.string.f_rooms), input.rooms, 1, 5, { update(input.copy(rooms = it)) })
                }
                errFor(ValidationError.TRAVELLERS_RANGE)?.let {
                    Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodyMedium)
                }

                if (cat == Category.FLIGHTS) {
                    Text(stringResource(R.string.f_cabin), style = MaterialTheme.typography.titleMedium)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("economy" to R.string.cabin_economy, "premium" to R.string.cabin_premium, "business" to R.string.cabin_business, "first" to R.string.cabin_first)
                            .forEach { (id, res) -> FilterChip(input.cabin == id, { update(input.copy(cabin = id)) }, { Text(stringResource(res)) }) }
                    }
                }
                if (cat == Category.TOURS) {
                    Text(stringResource(R.string.f_activity), style = MaterialTheme.typography.titleMedium)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(
                            "all" to R.string.act_all, "sightseeing" to R.string.act_sightseeing, "adventure" to R.string.act_adventure,
                            "culture" to R.string.act_culture, "food" to R.string.act_food, "family" to R.string.act_family,
                        ).forEach { (id, res) -> FilterChip(input.activity == id, { update(input.copy(activity = id)) }, { Text(stringResource(res)) }) }
                    }
                }
            }
            Surface(shadowElevation = 8.dp, color = MaterialTheme.colorScheme.surface) {
                Button(
                    onClick = {
                        val found = SearchRules.validate(input, today)
                        errors = found
                        if (found.isEmpty()) { vm.runSearch(input); onSubmit() }
                    },
                    modifier = Modifier.fillMaxWidth().padding(16.dp).height(54.dp),
                    shape = RoundedCornerShape(18.dp),
                ) {
                    Icon(Icons.Rounded.Search, null)
                    Spacer(Modifier.width(8.dp))
                    Text(stringResource(R.string.search_btn), style = MaterialTheme.typography.titleMedium)
                }
            }
        }
    }
}
