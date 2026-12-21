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

val LomaBlue = Color(0xFF245B59)
val LomaSky = Color(0xFF9EB9AE)
val LomaNavy = Color(0xFF183638)
val LomaInk = Color(0xFF183638)
val LomaOrange = Color(0xFFB86F50)
val LomaAmber = Color(0xFFE4CDAE)
val LomaMist = Color(0xFFF7F5F0)

private val LightScheme = lightColorScheme(
    primary = LomaBlue, onPrimary = Color.White,
    secondary = LomaOrange, onSecondary = Color.White,
    background = LomaMist, onBackground = LomaInk,
    surface = Color.White, onSurface = LomaInk,
    surfaceVariant = Color(0xFFEAE7DE), onSurfaceVariant = Color(0xFF68766F),
    outline = Color(0xFFDCD8CE),
    primaryContainer = Color(0xFFE4EAE0), onPrimaryContainer = LomaNavy,
    error = Color(0xFFB42318),
)

private val DarkScheme = darkColorScheme(
    primary = LomaSky, onPrimary = LomaInk,
    secondary = LomaAmber, onSecondary = LomaInk,
    background = Color(0xFF102B2E), onBackground = Color(0xFFF5F2EA),
    surface = Color(0xFF183638), onSurface = Color(0xFFF5F2EA),
    surfaceVariant = Color(0xFF244447), onSurfaceVariant = Color(0xFFC5D0C8),
    outline = Color(0xFF496466),
    primaryContainer = Color(0xFF294C4A), onPrimaryContainer = Color(0xFFE6E9DF),
    error = Color(0xFFFF8A80),
)

private val LomaTypography = Typography(
    displaySmall = TextStyle(fontWeight = FontWeight.ExtraBold, fontSize = 34.sp, lineHeight = 40.sp),
    headlineMedium = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 28.sp, lineHeight = 34.sp),
    headlineSmall = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 22.sp, lineHeight = 28.sp),
    titleLarge = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 20.sp, lineHeight = 26.sp),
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
