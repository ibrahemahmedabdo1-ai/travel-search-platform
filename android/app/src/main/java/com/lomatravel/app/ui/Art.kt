package com.lomatravel.app.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path

/** Generated destination artwork (sky, sun and layered landscape). Used until licensed photos are added. */
@Composable
fun DestinationArt(c1: Color, c2: Color, seed: Int, modifier: Modifier = Modifier) {
    Canvas(modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        drawRect(Brush.verticalGradient(listOf(c1, c2)))
        val sun = Offset(w * (0.25f + 0.25f * (seed % 3)), h * 0.30f)
        drawCircle(Color.White.copy(alpha = 0.20f), radius = h * 0.30f, center = sun)
        drawCircle(Color.White.copy(alpha = 0.40f), radius = h * 0.12f, center = sun)
        val far = Path().apply {
            moveTo(0f, h); lineTo(0f, h * 0.72f)
            cubicTo(w * 0.22f, h * 0.52f, w * 0.42f, h * 0.84f, w * 0.68f, h * 0.62f)
            cubicTo(w * 0.84f, h * 0.50f, w * 0.94f, h * 0.68f, w, h * 0.60f)
            lineTo(w, h); close()
        }
        drawPath(far, Color.Black.copy(alpha = 0.16f))
        val near = Path().apply {
            moveTo(0f, h); lineTo(0f, h * 0.86f)
            cubicTo(w * 0.30f, h * 0.70f, w * 0.55f, h * 0.95f, w * 0.80f, h * 0.80f)
            cubicTo(w * 0.90f, h * 0.74f, w * 0.96f, h * 0.82f, w, h * 0.78f)
            lineTo(w, h); close()
        }
        drawPath(near, Color.Black.copy(alpha = 0.30f))
    }
}
