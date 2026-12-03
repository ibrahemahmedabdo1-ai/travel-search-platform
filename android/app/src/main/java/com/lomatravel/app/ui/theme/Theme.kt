package com.lomatravel.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

val LomaBlue = Color(0xFF1D4ED8)
val LomaSky = Color(0xFF38A4FF)
val LomaNavy = Color(0xFF10264D)
val LomaInk = Color(0xFF0B1120)
val LomaOrange = Color(0xFFF97316)
val LomaAmber = Color(0xFFFFAD43)
val LomaMist = Color(0xFFF2F5FA)

private val LightScheme = lightColorScheme(
    primary = LomaBlue, onPrimary = Color.White,
    secondary = LomaOrange, onSecondary = Color.White,
    background = LomaMist, onBackground = LomaInk,
    surface = Color.White, onSurface = LomaInk,
    surfaceVariant = Color(0xFFE6ECF6), onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFFCBD5E1),
    primaryContainer = Color(0xFFDCE7FF), onPrimaryContainer = LomaNavy,
    error = Color(0xFFB42318),
)

private val DarkScheme = darkColorScheme(
    primary = LomaSky, onPrimary = LomaInk,
    secondary = LomaAmber, onSecondary = LomaInk,
    background = LomaInk, onBackground = Color(0xFFE8EEF9),
    surface = Color(0xFF14213A), onSurface = Color(0xFFE8EEF9),
    surfaceVariant = Color(0xFF1B2B4A), onSurfaceVariant = Color(0xFFB4C0D6),
    outline = Color(0xFF3A4C70),
    primaryContainer = Color(0xFF17306B), onPrimaryContainer = Color(0xFFDCE7FF),
    error = Color(0xFFFF8A80),
)

private val LomaTypography = Typography(
    displaySmall = TextStyle(fontWeight = FontWeight.ExtraBold, fontSize = 34.sp, lineHeight = 40.sp),
    headlineMedium = TextStyle(fontWeight = FontWeight.ExtraBold, fontSize = 28.sp, lineHeight = 34.sp),
    headlineSmall = TextStyle(fontWeight = FontWeight.Bold, fontSize = 22.sp, lineHeight = 28.sp),
    titleLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 20.sp, lineHeight = 26.sp),
    titleMedium = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 16.sp, lineHeight = 22.sp),
    bodyLarge = TextStyle(fontSize = 16.sp, lineHeight = 24.sp),
    bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 21.sp),
    labelLarge = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 14.sp),
)

private val LomaShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(32.dp),
)

@Composable
fun LomaTheme(dark: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (dark) DarkScheme else LightScheme,
        typography = LomaTypography,
        shapes = LomaShapes,
        content = content,
    )
}
