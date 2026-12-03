package com.lomatravel.app.ui.screens

import android.net.Uri
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.OpenInNew
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lomatravel.app.R
import com.lomatravel.app.core.Config
import com.lomatravel.app.data.Offer
import com.lomatravel.app.data.Partner
import com.lomatravel.app.domain.CurrencyConverter
import com.lomatravel.app.domain.SearchRules
import com.lomatravel.app.ui.*
import java.text.NumberFormat
import java.util.Currency

fun goUrl(slug: String, destination: String, sessionId: String?): String =
    "${Config.apiBaseUrl}/api/partners/$slug/go?destination=${Uri.encode(destination)}" +
        (sessionId?.let { "&sessionId=$it" } ?: "")

fun formatMoney(amount: Double, code: String): String = try {
    NumberFormat.getCurrencyInstance().apply { currency = Currency.getInstance(code.uppercase()) }.format(amount)
} catch (_: Exception) {
    "%.2f %s".format(amount, code)
}

@Composable
fun ResultsScreen(vm: MainViewModel, onBack: () -> Unit, onPartner: (String) -> Unit) {
    val state = vm.search
    LomaScaffold(stringResource(R.string.results_title), onBack) { padding ->
        Box(Modifier.padding(padding).fillMaxSize()) {
            when (state) {
                SearchState.Idle, SearchState.Loading -> Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    SkeletonBlock(96); SkeletonBlock(120); SkeletonBlock(120); SkeletonBlock(120)
                }
                is SearchState.Failure -> ErrorState(
                    stringResource(if (state.network) R.string.err_network else R.string.err_server),
                    { vm.retrySearch() }, Modifier.align(Alignment.Center),
                )
                is SearchState.Success -> ResultsList(vm, state, onBack, onPartner)
            }
        }
    }
}

@Composable
private fun ResultsList(vm: MainViewModel, state: SearchState.Success, onEdit: () -> Unit, onPartner: (String) -> Unit) {
    val input = state.input
    val result = state.result
    val favs by vm.favorites.collectAsStateWithLifecycle()
    val currency by vm.currency.collectAsStateWithLifecycle()
    val uri = LocalUriHandler.current
    val context = androidx.compose.ui.platform.LocalContext.current
    var sort by rememberSaveable { mutableStateOf(0) }
    var linkOnly by rememberSaveable { mutableStateOf(false) }
    var menu by remember { mutableStateOf(false) }

    val offers = remember(result, sort, linkOnly) {
        val base = if (linkOnly) result.offers.filter { it.deeplink != null } else result.offers
        when (sort) {
            0 -> base.sortedWith(compareBy(nullsLast<Double>()) { o: Offer -> o.price })
            1 -> base.sortedWith(compareByDescending(nullsFirst<Double>()) { o: Offer -> o.price })
            else -> base.sortedByDescending { it.updatedAt.orEmpty() }
        }
    }
    val apiCat = SearchRules.apiCategory(input)
    val partnerState = vm.partners
    val partners: List<Partner> = (partnerState as? PartnersState.Ready)?.partners.orEmpty().filter { apiCat in it.categories }
    val sortLabels = listOf(R.string.sort_price_low, R.string.sort_price_high, R.string.sort_updated)

    LazyColumn(
        contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 32.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Surface(shape = RoundedCornerShape(24.dp), color = MaterialTheme.colorScheme.primaryContainer) {
                Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Icon(input.category.icon(), null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(32.dp))
                    Column(Modifier.weight(1f)) {
                        val title = if (input.origin.isNotBlank() && SearchRules.needsOrigin(input.category)) "${input.origin} \u2192 ${input.destination}" else input.destination
                        Text(title, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onPrimaryContainer)
                        val dates = listOf(input.startDate, input.endDate).filter { it.isNotBlank() }.joinToString(" \u2013 ") { prettyDate(it) }
                        val sub = listOf(stringResource(input.category.label()), dates, stringResource(R.string.summary_travellers, input.travellers))
                            .filter { it.isNotBlank() }.joinToString(" \u00B7 ")
                        Text(sub, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onPrimaryContainer)
                    }
                    TextButton(onClick = onEdit) { Text(stringResource(R.string.edit_search)) }
                }
            }
        }
        if (result.offers.isNotEmpty()) {
            item {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box {
                        AssistChip(onClick = { menu = true }, label = { Text(stringResource(sortLabels[sort])) }, leadingIcon = { Icon(Icons.Rounded.Sort, null, Modifier.size(18.dp)) })
                        DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                            sortLabels.forEachIndexed { i, res -> DropdownMenuItem(text = { Text(stringResource(res)) }, onClick = { sort = i; menu = false }) }
                        }
                    }
                    FilterChip(selected = linkOnly, onClick = { linkOnly = !linkOnly }, label = { Text(stringResource(R.string.filter_link)) }, leadingIcon = { Icon(Icons.Rounded.FilterList, null, Modifier.size(18.dp)) })
                }
            }
            item { Text(stringResource(R.string.verified_offers), style = MaterialTheme.typography.titleLarge) }
            items(offers, key = { it.id }) { o -> OfferCard(o, currency) { o.deeplink?.let { runCatching { uri.openUri(it) } } } }
        } else {
            item { EmptyState(Icons.Rounded.SearchOff, stringResource(R.string.no_offers_title), stringResource(R.string.no_offers_body)) }
        }
        item { Text(stringResource(R.string.partners_for_search), style = MaterialTheme.typography.titleLarge) }
        if (partnerState is PartnersState.Loading) {
            item { SkeletonBlock(120) }
        } else if (partners.isEmpty()) {
            item { Text(stringResource(R.string.no_partners), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant) }
        } else {
            items(partners, key = { it.slug }) { p ->
                PartnerResultCard(
                    p, favs.contains(partnerFav(p.slug)), { onPartner(p.slug) }, { vm.toggleFavorite(partnerFav(p.slug)) },
                    { runCatching { uri.openUri(goUrl(p.slug, input.destination, result.sessionId)) } },
                )
            }
        }
        item { Text(stringResource(R.string.affiliate_note), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant) }
    }
}

@Composable
private fun OfferCard(o: Offer, preferred: String, onOpen: () -> Unit) {
    Surface(shape = RoundedCornerShape(22.dp), color = MaterialTheme.colorScheme.surface, tonalElevation = 1.dp) {
        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(o.title, style = MaterialTheme.typography.titleMedium)
            val host = o.deeplink?.let { runCatching { Uri.parse(it).host }.getOrNull() }
            if (host != null) Text(stringResource(R.string.provider, host), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            if (o.price != null && o.currency != null) {
                Text(stringResource(R.string.price_from, formatMoney(o.price, o.currency)), style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.ExtraBold)
                if (!o.currency.equals(preferred, true)) {
                    CurrencyConverter.convert(o.price, o.currency, preferred, Config.indicativeRatesPerUsd)?.let {
                        Text(stringResource(R.string.indicative, formatMoney(it, preferred)), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            if (o.deeplink != null) {
                Button(onClick = onOpen, modifier = Modifier.fillMaxWidth()) {
                    Text(stringResource(R.string.open_offer)); Spacer(Modifier.width(8.dp)); Icon(Icons.AutoMirrored.Rounded.OpenInNew, null, Modifier.size(18.dp))
                }
            }
        }
    }
}

@Composable
fun PartnerResultCard(p: Partner, fav: Boolean, onDetails: () -> Unit, onFav: () -> Unit, onOpen: () -> Unit) {
    val context = androidx.compose.ui.platform.LocalContext.current
    Surface(onClick = onDetails, shape = RoundedCornerShape(22.dp), color = MaterialTheme.colorScheme.surface, tonalElevation = 1.dp) {
        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Monogram(p.name)
                Column(Modifier.weight(1f)) {
                    Text(p.name, style = MaterialTheme.typography.titleMedium)
                    val cats = p.categories.joinToString(" \u00B7 ") { context.getString(apiCategoryLabel(it)) }
                    Text(cats, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                FavoriteButton(fav, onFav)
            }
            FilledTonalButton(onClick = onOpen, modifier = Modifier.fillMaxWidth()) {
                Text(stringResource(R.string.open_partner)); Spacer(Modifier.width(8.dp)); Icon(Icons.AutoMirrored.Rounded.OpenInNew, null, Modifier.size(18.dp))
            }
        }
    }
}
