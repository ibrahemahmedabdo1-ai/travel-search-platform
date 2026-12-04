package com.lomatravel.app.ui.screens

import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.core.os.LocaleListCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lomatravel.app.BuildConfig
import com.lomatravel.app.R
import com.lomatravel.app.core.Config
import com.lomatravel.app.ui.*

@Composable
private fun MenuRow(icon: ImageVector, title: String, subtitle: String? = null, onClick: () -> Unit) {
    RowCard(title, subtitle, onClick, leading = {
        Box(Modifier.size(44.dp).clip(RoundedCornerShape(14.dp)).background(MaterialTheme.colorScheme.primaryContainer), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = MaterialTheme.colorScheme.primary)
        }
    })
}

@Composable
private fun languageName(): String {
    val tags = AppCompatDelegate.getApplicationLocales().toLanguageTags()
    return stringResource(
        when {
            tags.startsWith("ar") -> R.string.lang_ar
            tags.startsWith("en") -> R.string.lang_en
            else -> R.string.lang_system
        },
    )
}

@Composable
fun ProfileScreen(
    onSettings: () -> Unit, onLanguage: () -> Unit, onCurrency: () -> Unit,
    onAbout: () -> Unit, onSupport: () -> Unit, onTerms: () -> Unit, onPrivacy: () -> Unit,
    vm: MainViewModel,
) {
    val currency by vm.currency.collectAsStateWithLifecycle()
    LomaScaffold(stringResource(R.string.profile_title)) { padding ->
        Column(Modifier.padding(padding).fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Surface(shape = RoundedCornerShape(28.dp), color = MaterialTheme.colorScheme.primaryContainer) {
                Row(Modifier.fillMaxWidth().padding(20.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Box(Modifier.size(64.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primary), contentAlignment = Alignment.Center) {
                        Icon(Icons.Rounded.Person, null, Modifier.size(34.dp), tint = MaterialTheme.colorScheme.onPrimary)
                    }
                    Column {
                        Text(stringResource(R.string.profile_guest), style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.onPrimaryContainer)
                        Text(stringResource(R.string.profile_guest_body), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onPrimaryContainer)
                    }
                }
            }
            MenuRow(Icons.Rounded.Settings, stringResource(R.string.settings), onClick = onSettings)
            MenuRow(Icons.Rounded.Language, stringResource(R.string.language), languageName(), onLanguage)
            MenuRow(Icons.Rounded.Payments, stringResource(R.string.currency), currency, onCurrency)
            MenuRow(Icons.Rounded.Info, stringResource(R.string.about), onClick = onAbout)
            MenuRow(Icons.Rounded.SupportAgent, stringResource(R.string.support), onClick = onSupport)
            MenuRow(Icons.Rounded.Description, stringResource(R.string.terms), onClick = onTerms)
            MenuRow(Icons.Rounded.PrivacyTip, stringResource(R.string.privacy), onClick = onPrivacy)
            Text(stringResource(R.string.version, BuildConfig.VERSION_NAME), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
fun SettingsScreen(vm: MainViewModel, onBack: () -> Unit, onLanguage: () -> Unit, onCurrency: () -> Unit) {
    val currency by vm.currency.collectAsStateWithLifecycle()
    val city by vm.homeCity.collectAsStateWithLifecycle()
    var cityDialog by remember { mutableStateOf(false) }
    var clearDialog by remember { mutableStateOf(false) }
    LomaScaffold(stringResource(R.string.settings), onBack) { padding ->
        Column(Modifier.padding(padding).fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MenuRow(Icons.Rounded.Language, stringResource(R.string.language), languageName(), onLanguage)
            MenuRow(Icons.Rounded.Payments, stringResource(R.string.currency), currency, onCurrency)
            MenuRow(Icons.Rounded.Place, stringResource(R.string.home_city), city.ifBlank { stringResource(R.string.set_city) }) { cityDialog = true }
            MenuRow(Icons.Rounded.DeleteSweep, stringResource(R.string.clear_data)) { clearDialog = true }
            Text(stringResource(R.string.version, BuildConfig.VERSION_NAME), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
    if (cityDialog) {
        var text by remember { mutableStateOf(city) }
        AlertDialog(
            onDismissRequest = { cityDialog = false },
            title = { Text(stringResource(R.string.home_city)) },
            text = { LomaTextField(text, { text = it }, stringResource(R.string.home_city_hint), Icons.Rounded.Place) },
            confirmButton = { TextButton(onClick = { vm.setHomeCity(text); cityDialog = false }) { Text(stringResource(R.string.save)) } },
            dismissButton = { TextButton(onClick = { cityDialog = false }) { Text(stringResource(R.string.cancel)) } },
        )
    }
    if (clearDialog) {
        AlertDialog(
            onDismissRequest = { clearDialog = false },
            title = { Text(stringResource(R.string.clear_data)) },
            text = { Text(stringResource(R.string.clear_confirm)) },
            confirmButton = { TextButton(onClick = { vm.clearAll(); clearDialog = false }) { Text(stringResource(R.string.delete)) } },
            dismissButton = { TextButton(onClick = { clearDialog = false }) { Text(stringResource(R.string.cancel)) } },
        )
    }
}

@Composable
private fun RadioRow(label: String, selected: Boolean, onClick: () -> Unit) {
    Surface(shape = RoundedCornerShape(18.dp), color = MaterialTheme.colorScheme.surface, tonalElevation = 1.dp) {
        Row(
            Modifier.fillMaxWidth().selectable(selected, onClick = onClick, role = Role.RadioButton).padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(label, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
            RadioButton(selected = selected, onClick = null)
        }
    }
}

@Composable
fun LanguageScreen(onBack: () -> Unit) {
    val tags = AppCompatDelegate.getApplicationLocales().toLanguageTags()
    fun apply(tag: String) = AppCompatDelegate.setApplicationLocales(
        if (tag.isEmpty()) LocaleListCompat.getEmptyLocaleList() else LocaleListCompat.forLanguageTags(tag),
    )
    LomaScaffold(stringResource(R.string.language), onBack) { padding ->
        Column(Modifier.padding(padding).padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            RadioRow(stringResource(R.string.lang_system), tags.isEmpty()) { apply("") }
            RadioRow(stringResource(R.string.lang_en), tags.startsWith("en")) { apply("en") }
            RadioRow(stringResource(R.string.lang_ar), tags.startsWith("ar")) { apply("ar") }
        }
    }
}

@Composable
private fun currencyName(code: String): String = stringResource(
    when (code) {
        "EUR" -> R.string.cur_eur
        "GBP" -> R.string.cur_gbp
        "SAR" -> R.string.cur_sar
        "AED" -> R.string.cur_aed
        "EGP" -> R.string.cur_egp
        else -> R.string.cur_usd
    },
)

@Composable
fun CurrencyScreen(vm: MainViewModel, onBack: () -> Unit) {
    val current by vm.currency.collectAsStateWithLifecycle()
    LomaScaffold(stringResource(R.string.currency), onBack) { padding ->
        Column(Modifier.padding(padding).padding(20.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Config.supportedCurrencies.forEach { code -> RadioRow(currencyName(code), current == code) { vm.setCurrency(code) } }
            Text(stringResource(R.string.currency_note), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
fun InfoScreen(title: String, body: String, onBack: () -> Unit, actionLabel: String? = null, onAction: (() -> Unit)? = null) {
    LomaScaffold(title, onBack) { padding ->
        Column(Modifier.padding(padding).fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text(body, style = MaterialTheme.typography.bodyLarge)
            if (actionLabel != null && onAction != null) Button(onClick = onAction, modifier = Modifier.fillMaxWidth().height(52.dp)) { Text(actionLabel) }
        }
    }
}

@Composable
fun SupportScreen(onBack: () -> Unit) {
    val uri = LocalUriHandler.current
    InfoScreen(stringResource(R.string.support), stringResource(R.string.support_body), onBack, stringResource(R.string.open_website)) {
        runCatching { uri.openUri(Config.websiteUrl) }
    }
}
