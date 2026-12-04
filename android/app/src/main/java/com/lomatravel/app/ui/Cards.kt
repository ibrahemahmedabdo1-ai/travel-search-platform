package com.lomatravel.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.lomatravel.app.R
import com.lomatravel.app.data.Destination
import com.lomatravel.app.data.Guide
import com.lomatravel.app.domain.Category

private val Scrim = Brush.verticalGradient(listOf(Color.Transparent, Color(0xCC0B1120)))

@Composable
fun DestinationCard(
    d: Destination,
    isFavorite: Boolean,
    onClick: () -> Unit,
    onFavorite: () -> Unit,
    modifier: Modifier = Modifier,
    width: Dp = 260.dp,
    height: Dp = 340.dp,
) {
    Box(
        modifier.width(width).height(height).clip(RoundedCornerShape(28.dp)).clickable(onClick = onClick),
    ) {
        DestinationArt(Color(d.c1), Color(d.c2), d.id.length)
        d.imageUrl?.let { AsyncImage(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
        Box(Modifier.fillMaxSize().background(Scrim))
        FavoriteButton(isFavorite, onFavorite, Modifier.align(Alignment.TopEnd).padding(8.dp), onDark = true)
        Column(Modifier.align(Alignment.BottomStart).padding(18.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(stringResource(d.country), color = Color.White.copy(alpha = 0.85f), style = MaterialTheme.typography.labelLarge)
            Text(stringResource(d.name), color = Color.White, style = MaterialTheme.typography.headlineSmall)
            Text(
                stringResource(d.blurb), color = Color.White.copy(alpha = 0.9f), style = MaterialTheme.typography.bodyMedium,
                maxLines = 2, overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(6.dp))
            Surface(shape = RoundedCornerShape(50), color = Color.White) {
                Text(
                    stringResource(R.string.explore_action), color = Color(0xFF10264D), fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp), style = MaterialTheme.typography.labelLarge,
                )
            }
        }
    }
}

@Composable
fun CategoryTile(c: Category, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 1.dp,
        shadowElevation = 1.dp,
        modifier = modifier,
    ) {
        Column(
            Modifier.padding(horizontal = 8.dp, vertical = 14.dp).fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Box(
                Modifier.size(46.dp).clip(RoundedCornerShape(16.dp)).background(MaterialTheme.colorScheme.primaryContainer),
                contentAlignment = Alignment.Center,
            ) { Icon(c.icon(), null, tint = MaterialTheme.colorScheme.primary) }
            Text(
                stringResource(c.label()), style = MaterialTheme.typography.labelLarge, maxLines = 2,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center, minLines = 2,
            )
        }
    }
}

@Composable
fun GuideCard(g: Guide, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Box(modifier.width(240.dp).height(150.dp).clip(RoundedCornerShape(24.dp)).clickable(onClick = onClick)) {
        DestinationArt(Color(g.c1), Color(g.c2), g.id.length + 1)
        g.imageUrl?.let { AsyncImage(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
        Box(Modifier.fillMaxSize().background(Scrim))
        Text(
            stringResource(g.title), color = Color.White, style = MaterialTheme.typography.titleLarge,
            modifier = Modifier.align(Alignment.BottomStart).padding(16.dp), maxLines = 2,
        )
    }
}

@Composable
fun RowCard(
    title: String,
    subtitle: String?,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    leading: @Composable () -> Unit,
    trailing: @Composable () -> Unit = {
        Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
    },
) {
    Surface(
        onClick = onClick, shape = RoundedCornerShape(20.dp), color = MaterialTheme.colorScheme.surface,
        tonalElevation = 1.dp, modifier = modifier.fillMaxWidth(),
    ) {
        Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            leading()
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)
                if (subtitle != null) Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2)
            }
            trailing()
        }
    }
}
