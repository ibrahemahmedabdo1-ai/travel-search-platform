package com.lomatravel.app.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Explore
import androidx.compose.material.icons.rounded.Public
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lomatravel.app.R
import com.lomatravel.app.ui.DestinationArt
import com.lomatravel.app.ui.MainViewModel
import com.lomatravel.app.ui.theme.LomaNavy
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun SplashScreen(vm: MainViewModel, onDone: (onboardingDone: Boolean) -> Unit) {
    val progress = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        progress.animateTo(1f, tween(1000, easing = FastOutSlowInEasing))
        delay(600)
        onDone(vm.onboardingDone())
    }
    val p = progress.value
    Box(
        Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(LomaNavy, Color(0xFF1D4ED8)))),
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Image(
                painterResource(R.drawable.ic_loma_mark_light), null,
                Modifier.height(96.dp).graphicsLayer { alpha = p; scaleX = 0.7f + 0.3f * p; scaleY = 0.7f + 0.3f * p },
            )
            Spacer(Modifier.height(16.dp))
            Text("loma", color = Color.White.copy(alpha = p), fontSize = 44.sp, fontWeight = FontWeight.Black)
            Text("TRAVEL", color = Color(0xFF9CCBFF).copy(alpha = p), fontSize = 16.sp, fontWeight = FontWeight.Bold, letterSpacing = 6.sp)
            Spacer(Modifier.height(28.dp))
            Text(stringResource(R.string.tagline), color = Color.White.copy(alpha = 0.8f * p), style = MaterialTheme.typography.bodyLarge, textAlign = TextAlign.Center)
        }
    }
}

private data class Page(val title: Int, val body: Int, val icon: ImageVector, val c1: Long, val c2: Long)

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun OnboardingScreen(onFinish: () -> Unit) {
    val pages = remember {
        listOf(
            Page(R.string.ob1_title, R.string.ob1_body, Icons.Rounded.Explore, 0xFF1D4ED8, 0xFFF97316),
            Page(R.string.ob2_title, R.string.ob2_body, Icons.Rounded.Public, 0xFF0E7490, 0xFF5EEAD4),
            Page(R.string.ob3_title, R.string.ob3_body, Icons.Rounded.Shield, 0xFF312E81, 0xFFF472B6),
        )
    }
    val pager = rememberPagerState(pageCount = { pages.size })
    val scope = rememberCoroutineScope()
    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background).statusBarsPadding()) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.End) {
            TextButton(onClick = onFinish) { Text(stringResource(R.string.skip)) }
        }
        HorizontalPager(pager, Modifier.weight(1f)) { i ->
            val pg = pages[i]
            Column(Modifier.fillMaxSize().padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.weight(1f).fillMaxWidth().clip(androidx.compose.foundation.shape.RoundedCornerShape(32.dp)), contentAlignment = Alignment.Center) {
                    DestinationArt(Color(pg.c1), Color(pg.c2), i)
                    Box(Modifier.size(96.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.9f)), contentAlignment = Alignment.Center) {
                        Icon(pg.icon, null, Modifier.size(48.dp), tint = Color(pg.c1))
                    }
                }
                Spacer(Modifier.height(24.dp))
                Text(stringResource(pg.title), style = MaterialTheme.typography.headlineMedium, textAlign = TextAlign.Center)
                Spacer(Modifier.height(8.dp))
                Text(stringResource(pg.body), style = MaterialTheme.typography.bodyLarge, textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Spacer(Modifier.height(12.dp))
            }
        }
        Row(Modifier.fillMaxWidth().padding(24.dp).navigationBarsPadding(), verticalAlignment = Alignment.CenterVertically) {
            Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                repeat(pages.size) { i ->
                    Box(
                        Modifier.height(8.dp).width(if (pager.currentPage == i) 24.dp else 8.dp).clip(CircleShape)
                            .background(if (pager.currentPage == i) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline),
                    )
                }
            }
            val last = pager.currentPage == pages.lastIndex
            Button(onClick = { if (last) onFinish() else scope.launch { pager.animateScrollToPage(pager.currentPage + 1) } }) {
                Text(stringResource(if (last) R.string.get_started else R.string.next))
            }
        }
    }
}
