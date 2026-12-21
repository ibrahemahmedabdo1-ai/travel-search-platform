package com.lomatravel.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Place
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import coil.compose.AsyncImage
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lomatravel.app.R
import com.lomatravel.app.data.Content
import com.lomatravel.app.domain.Category
import com.lomatravel.app.ui.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    vm: MainViewModel,
    onSearch: (Category, String) -> Unit,
    onDestination: (String) -> Unit,
    onGuides: () -> Unit,
    onExplore: () -> Unit,
    onPartner: (String) -> Unit,
    onNotifications: () -> Unit,
    onProfile: () -> Unit,
) {
    val favs by vm.favorites.collectAsStateWithLifecycle()
    val city by vm.homeCity.collectAsStateWithLifecycle()
    var showCity by remember { mutableStateOf(false) }
    var query by rememberSaveable { mutableStateOf("") }

    LazyColumn(
        Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(28.dp),
    ) {
        item {
            Column(Modifier.statusBarsPadding()) {
                Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 8.dp, top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.weight(1f)) { LomaLogo(onDark = false, markHeight = 34) }
                    IconButton(onClick = onNotifications) { Icon(Icons.Rounded.Notifications, stringResource(R.string.notif_title)) }
                    IconButton(onClick = onProfile) { Icon(Icons.Rounded.Person, stringResource(R.string.profile_title)) }
                }
                AssistChip(
                    onClick = { showCity = true },
                    label = { Text(city.ifBlank { stringResource(R.string.set_city) }) },
                    leadingIcon = { Icon(Icons.Rounded.Place, null, Modifier.size(18.dp)) },
                    modifier = Modifier.padding(horizontal = 20.dp),
                )
            }
        }
        item {
            Box(Modifier.padding(horizontal = 16.dp).fillMaxWidth().height(438.dp).clip(RoundedCornerShape(26.dp))) {
                DestinationArt(Color(0xFF245B59), Color(0xFFB86F50), 1)
                AsyncImage("https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1600&q=90", null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0x88203334), Color.Transparent, Color(0xCC102B2E)))))
                Column(Modifier.align(Alignment.TopStart).padding(24.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Surface(color = Color.White.copy(alpha = 0.16f), shape = RoundedCornerShape(50)) {
                        Text("LOMA JOURNAL  ·  CURATED TRAVEL", color = Color.White,
                            style = MaterialTheme.typography.labelSmall,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp))
                    }
                    Text(stringResource(R.string.greeting), color = Color.White.copy(alpha = 0.9f), style = MaterialTheme.typography.titleMedium)
                    Text(stringResource(R.string.tagline), color = Color.White, style = MaterialTheme.typography.displaySmall)
                }
                Surface(
                    Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(14.dp),
                    shape = RoundedCornerShape(20.dp), color = MaterialTheme.colorScheme.surface, shadowElevation = 10.dp,
                ) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(Category.STAYS, Category.FLIGHTS, Category.TOURS).forEach { category ->
                                Surface(
                                    onClick = { onSearch(category, query.trim()) },
                                    color = MaterialTheme.colorScheme.primaryContainer,
                                    shape = RoundedCornerShape(50),
                                ) {
                                    Row(Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Icon(category.icon(), null, modifier = Modifier.size(15.dp),
                                            tint = MaterialTheme.colorScheme.onPrimaryContainer)
                                        Text(stringResource(category.label()),
                                            style = MaterialTheme.typography.labelMedium,
                                            color = MaterialTheme.colorScheme.onPrimaryContainer)
                                    }
                                }
                            }
                        }
                        LomaTextField(query, { query = it }, stringResource(R.string.where_to), Icons.Rounded.Place)
                        Button(
                            onClick = { onSearch(Category.STAYS, query.trim()) },
                            modifier = Modifier.fillMaxWidth().height(52.dp),
                        ) {
                            Icon(Icons.Rounded.Search, null)
                            Spacer(Modifier.width(8.dp))
                            Text(stringResource(R.string.search))
                        }
                    }
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                SectionHeader(stringResource(R.string.sec_categories))
                Category.values().toList().chunked(3).forEach { row ->
                    Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        row.forEach { c -> CategoryTile(c, { onSearch(c, "") }, Modifier.weight(1f)) }
                    }
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                SectionHeader(stringResource(R.string.sec_featured), action = stringResource(R.string.see_all), onAction = onExplore)
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    items(Content.destinations, key = { it.id }) { d ->
                        DestinationCard(d, favs.contains(destFav(d.id)), { onDestination(d.id) }, { vm.toggleFavorite(destFav(d.id)) })
                    }
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                SectionHeader(stringResource(R.string.sec_experiences))
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    items(Content.experiences, key = { it.id }) { e ->
                        val d = Content.destination(e.destId)!!
                        Surface(
                            Modifier.width(280.dp), shape = RoundedCornerShape(20.dp),
                            color = MaterialTheme.colorScheme.surface, tonalElevation = 1.dp,
                        ) {
                            Column {
                                Box(Modifier.fillMaxWidth().height(120.dp)) { DestinationArt(Color(d.c1), Color(d.c2), e.id.length); d.imageUrl?.let { AsyncImage(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) } }
                                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(stringResource(e.title), style = MaterialTheme.typography.titleMedium)
                                    Text(stringResource(e.desc), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, minLines = 2, maxLines = 2)
                                    TextButton(onClick = { onSearch(Category.TOURS, d.query) }, contentPadding = PaddingValues(0.dp)) {
                                        Text(stringResource(R.string.find_activities_btn))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                SectionHeader(stringResource(R.string.sec_stays))
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(Content.destinations, key = { it.id }) { d ->
                        Box(Modifier.width(200.dp).height(120.dp).clip(RoundedCornerShape(20.dp)).clickable { onSearch(Category.STAYS, d.query) }) {
                            DestinationArt(Color(d.c1), Color(d.c2), d.id.length + 2)
                            d.imageUrl?.let { AsyncImage(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
                            Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xAA0B1120)))))
                            Text(
                                stringResource(R.string.find_in, stringResource(d.name)), color = Color.White,
                                style = MaterialTheme.typography.titleMedium, maxLines = 2,
                                modifier = Modifier.align(Alignment.BottomStart).padding(12.dp),
                            )
                        }
                    }
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                SectionHeader(stringResource(R.string.sec_inspiration), action = stringResource(R.string.see_all), onAction = onGuides)
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    items(Content.guides, key = { it.id }) { g -> GuideCard(g, onGuides) }
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                SectionHeader(stringResource(R.string.sec_partners))
                when (val s = vm.partners) {
                    PartnersState.Loading -> SkeletonBlock(72, Modifier.padding(horizontal = 20.dp))
                    is PartnersState.Ready -> {
                        LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            items(s.partners, key = { it.slug }) { p ->
                                Surface(
                                    onClick = { onPartner(p.slug) }, shape = RoundedCornerShape(18.dp),
                                    color = MaterialTheme.colorScheme.surface, tonalElevation = 1.dp,
                                ) {
                                    Row(Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                        Monogram(p.name, 36)
                                        Text(p.name, style = MaterialTheme.typography.labelLarge)
                                    }
                                }
                            }
                        }
                        if (s.offline) Text(stringResource(R.string.partners_offline), Modifier.padding(horizontal = 20.dp), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Text(stringResource(R.string.partners_note), Modifier.padding(horizontal = 20.dp), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }

    if (showCity) {
        var text by remember { mutableStateOf(city) }
        AlertDialog(
            onDismissRequest = { showCity = false },
            title = { Text(stringResource(R.string.home_city)) },
            text = { LomaTextField(text, { text = it }, stringResource(R.string.home_city_hint), Icons.Rounded.Place) },
            confirmButton = { TextButton(onClick = { vm.setHomeCity(text); showCity = false }) { Text(stringResource(R.string.save)) } },
            dismissButton = { TextButton(onClick = { showCity = false }) { Text(stringResource(R.string.cancel)) } },
        )
    }
}
