package com.lomatravel.app.ui

import java.text.DateFormat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

private fun isoFormat(utc: Boolean) = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
    if (utc) timeZone = TimeZone.getTimeZone("UTC")
}

/** Today's date on the device, as ISO yyyy-MM-dd. */
fun todayIso(): String = isoFormat(false).format(Date())

fun isoToUtcMillis(iso: String): Long? = try { isoFormat(true).parse(iso)?.time } catch (_: Exception) { null }

fun utcMillisToIso(ms: Long): String = isoFormat(true).format(Date(ms))

fun prettyDate(iso: String): String {
    val ms = isoToUtcMillis(iso) ?: return iso
    val f = DateFormat.getDateInstance(DateFormat.MEDIUM, Locale.getDefault())
    f.timeZone = TimeZone.getTimeZone("UTC")
    return f.format(Date(ms))
}
