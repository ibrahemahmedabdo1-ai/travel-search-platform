package com.lomatravel.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.OpenInNew
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lomatravel.app.R
import com.lomatravel.app.data.Content
import com.lomatravel.app.domain.Category
import com.lomatravel.app.ui.*

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun DestinationDetailScreen(vm: MainViewModel, id: String, onBack: () -> Unit, onSearch: (Category, String) -> Unit) {
    val d = Content.destination(id)
    if (d == null) { LomaScaffold("", onBack) { EmptyState(Icons.Rounded.SearchOff, stringResource(R.string.no_results), "", Modifier.padding(it)) }; return }
    val favs by vm.favorites.collectAsStateWithLifecycle()
    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background).verticalScroll(rememberScrollState())) {
        Box(Modifier.fillMaxWidth().height(300.dp)) {
            DestinationArt(Color(d.c1), Color(d.c2), d.id.length)
            Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0x660B1120), Color.Transparent, Color(0xAA0B1120)))))
            Row(Modifier.fillMaxWidth().statusBarsPadding().padding(8.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                IconButton(onClick = onBack, modifier = Modifier.clip(CircleShape).background(Color.Black.copy(alpha = 0.28f))) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, stringResource(R.string.back), tint = Color.White)
                }
                FavoriteButton(favs.contains(destFav(d.id)), { vm.toggleFavorite(destFav(d.id)) }, onDark = true)
            }
            Column(Modifier.align(Alignment.BottomStart).padding(20.dp)) {
                Text(stringResource(d.country), color = Color.White.copy(alpha = 0.85f), style = MaterialTheme.typography.labelLarge)
                Text(stringResource(d.name), color = Color.White, style = MaterialTheme.typography.displaySmall)
            }
        }
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
            Text(stringResource(d.blurb), style = MaterialTheme.typography.bodyLarge)
            Surface(shape = RoundedCornerShape(20.dp), color = MaterialTheme.colorScheme.primaryContainer) {
                Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Icon(Icons.Rounded.WbSunny, null, tint = MaterialTheme.colorScheme.primary)
                    Column {
                        Text(stringResource(R.string.best_season), style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onPrimaryContainer)
                        Text(stringResource(d.season), style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onPrimaryContainer)
                    }
                }
            }
            Text(stringResource(R.string.highlights), style = MaterialTheme.typography.titleLarge)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                stringResource(d.highlights).split("|").forEach { AssistChip(onClick = {}, label = { Text(it.trim()) }) }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(onClick = { onSearch(Category.STAYS, d.query) }, Modifier.weight(1f)) { Text(stringResource(R.string.find_stays)) }
                Button(onClick = { onSearch(Category.FLIGHTS, d.query) }, Modifier.weight(1f)) { Text(stringResource(R.string.find_flights)) }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                FilledTonalButton(onClick = { onSearch(Category.TOURS, d.query) }, Modifier.weight(1f)) { Text(stringResource(R.string.find_activities)) }
                FilledTonalButton(onClick = { onSearch(Category.TRANSFERS, d.query) }, Modifier.weight(1f)) { Text(stringResource(R.string.find_transfers)) }
            }
        }
        Spacer(Modifier.navigationBarsPadding())
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PartnerDetailScreen(vm: MainViewModel, slug: String, onBack: () -> Unit) {
    val favs by vm.favorites.collectAsStateWithLifecycle()
    val uri = LocalUriHandler.current
    val partner = (vm.partners as? PartnersState.Ready)?.partners?.firstOrNull { it.slug == slug }
    LomaScaffold(partner?.name.orEmpty(), onBack, actions = {
        if (partner != null) FavoriteButton(favs.contains(partnerFav(slug)), { vm.toggleFavorite(partnerFav(slug)) })
    }) { padding ->
        if (partner == null) {
            Box(Modifier.padding(padding).fillMaxSize()) {
                if (vm.partners is PartnersState.Loading) SkeletonBlock(160, Modifier.padding(20.dp))
                else EmptyState(Icons.Rounded.SearchOff, stringResource(R.string.no_results), "", Modifier.align(Alignment.Center))
            }
        } else {
            Column(Modifier.padding(padding).fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Monogram(partner.name, 72)
                    Column {
                        Text(partner.name, style = MaterialTheme.typography.headlineSmall)
                        Text(
                            stringResource(if (partner.mobile == "web-and-app") R.string.mobile_both else R.string.mobile_web),
                            style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                Text(stringResource(R.string.partner_categories), style = MaterialTheme.typography.titleMedium)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    partner.categories.forEach { AssistChip(onClick = {}, label = { Text(stringResource(apiCategoryLabel(it))) }) }
                }
                Text(stringResource(R.string.partner_about), style = MaterialTheme.typography.titleMedium)
                Text(stringResource(R.string.partner_body), style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(stringResource(R.string.affiliate_note), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Button(
                    onClick = { runCatching { uri.openUri(goUrl(slug, "", null)) } },
                    enabled = partner.hasLink,
                    modifier = Modifier.fillMaxWidth().height(54.dp),
                ) {
                    Text(stringResource(if (partner.hasLink) R.string.open_partner else R.string.link_pending))
                    Spacer(Modifier.width(8.dp)); Icon(Icons.AutoMirrored.Rounded.OpenInNew, null, Modifier.size(18.dp))
                }
            }
        }
    }
}
