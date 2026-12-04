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
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lomatravel.app.R
import com.lomatravel.app.data.Content
import com.lomatravel.app.ui.*

@Composable
fun ExploreScreen(vm: MainViewModel, onDestination: (String) -> Unit, onGuides: () -> Unit) {
    val favs by vm.favorites.collectAsStateWithLifecycle()
    var query by rememberSaveable { mutableStateOf("") }
    val ctx = androidx.compose.ui.platform.LocalContext.current
    val filtered = Content.destinations.filter {
        query.isBlank() || ctx.getString(it.name).contains(query, true) || ctx.getString(it.country).contains(query, true) || it.query.contains(query, true)
    }
    LomaScaffold(stringResource(R.string.explore_title)) { padding ->
        LazyColumn(
            Modifier.padding(padding).fillMaxSize(),
            contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            item { LomaTextField(query, { query = it }, stringResource(R.string.explore_search_hint), Icons.Rounded.Search) }
            item {
                RowCard(stringResource(R.string.guides_title), null, onGuides, leading = {
                    Box(Modifier.size(48.dp).clip(RoundedCornerShape(16.dp)).background(MaterialTheme.colorScheme.primaryContainer), contentAlignment = Alignment.Center) {
                        Icon(Icons.Rounded.AutoStories, null, tint = MaterialTheme.colorScheme.primary)
                    }
                })
            }
            if (filtered.isEmpty()) {
                item { EmptyState(Icons.Rounded.SearchOff, stringResource(R.string.no_results), "") }
            }
            items(filtered, key = { it.id }) { d ->
                DestinationCard(d, favs.contains(destFav(d.id)), { onDestination(d.id) }, { vm.toggleFavorite(destFav(d.id)) }, Modifier.fillMaxWidth(), width = androidx.compose.ui.unit.Dp.Unspecified, height = 230.dp)
            }
        }
    }
}

@Composable
fun GuidesScreen(onBack: () -> Unit) {
    LomaScaffold(stringResource(R.string.guides_title), onBack) { padding ->
        LazyColumn(
            Modifier.padding(padding).fillMaxSize(),
            contentPadding = PaddingValues(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            items(Content.guides, key = { it.id }) { g ->
                Surface(shape = RoundedCornerShape(24.dp), color = MaterialTheme.colorScheme.surface, tonalElevation = 1.dp) {
                    Column {
                        Box(Modifier.fillMaxWidth().height(110.dp)) { DestinationArt(Color(g.c1), Color(g.c2), g.id.length + 1) }
                        Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(stringResource(g.title), style = MaterialTheme.typography.titleLarge)
                            Text(stringResource(g.body), style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }
    }
}
