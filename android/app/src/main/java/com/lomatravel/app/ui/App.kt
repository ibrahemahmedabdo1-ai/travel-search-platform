package com.lomatravel.app.ui

import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.core.tween
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.lomatravel.app.R
import com.lomatravel.app.domain.Category
import com.lomatravel.app.ui.screens.*

object Routes {
    const val SPLASH = "splash"
    const val ONBOARDING = "onboarding"
    const val HOME = "home"
    const val EXPLORE = "explore"
    const val TRIPS = "trips"
    const val FAVORITES = "favorites"
    const val PROFILE = "profile"
    const val SEARCH = "search/{cat}"
    const val RESULTS = "results"
    const val DESTINATION = "destination/{id}"
    const val PARTNER = "partner/{slug}"
    const val GUIDES = "guides"
    const val NOTIFICATIONS = "notifications"
    const val SETTINGS = "settings"
    const val LANGUAGE = "language"
    const val CURRENCY = "currency"
    const val ABOUT = "about"
    const val SUPPORT = "support"
    const val TERMS = "terms"
    const val PRIVACY = "privacy"
}

private data class Tab(val route: String, val label: Int, val icon: ImageVector)

private val tabs = listOf(
    Tab(Routes.HOME, R.string.nav_home, Icons.Rounded.Home),
    Tab(Routes.EXPLORE, R.string.nav_explore, Icons.Rounded.Explore),
    Tab(Routes.TRIPS, R.string.nav_trips, Icons.Rounded.CardTravel),
    Tab(Routes.FAVORITES, R.string.nav_favorites, Icons.Rounded.Favorite),
    Tab(Routes.PROFILE, R.string.nav_profile, Icons.Rounded.Person),
)

@Composable
fun LomaApp(vm: MainViewModel) {
    val nav = rememberNavController()
    val entry by nav.currentBackStackEntryAsState()
    val route = entry?.destination?.route
    val showBar = tabs.any { it.route == route }

    fun openSearch(cat: Category, dest: String) {
        if (dest.isNotBlank()) vm.updateDraft(vm.draft(cat).copy(destination = dest))
        nav.navigate("search/${cat.id}")
    }
    fun back() { nav.popBackStack() }

    Scaffold(
        contentWindowInsets = WindowInsets(0, 0, 0, 0),
        bottomBar = {
            if (showBar) {
                NavigationBar {
                    tabs.forEach { t ->
                        NavigationBarItem(
                            selected = route == t.route,
                            onClick = {
                                nav.navigate(t.route) {
                                    popUpTo(Routes.HOME) { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(t.icon, null) },
                            label = { Text(stringResource(t.label), maxLines = 1) },
                        )
                    }
                }
            }
        },
    ) { inner ->
        Box(
            Modifier.fillMaxSize()
                .padding(bottom = if (showBar) inner.calculateBottomPadding() else 0.dp)
                .statusBarsPadding()
                .then(if (showBar) Modifier else Modifier.navigationBarsPadding()),
        ) {
            NavHost(
                navController = nav,
                startDestination = Routes.SPLASH,
                enterTransition = { fadeIn(tween(220)) + slideInHorizontally(tween(260)) { it / 14 } },
                exitTransition = { fadeOut(tween(160)) },
                popEnterTransition = { fadeIn(tween(220)) },
                popExitTransition = { fadeOut(tween(160)) + slideOutHorizontally(tween(240)) { it / 14 } },
            ) {
                composable(Routes.SPLASH) {
                    SplashScreen(vm) { done ->
                        nav.navigate(if (done) Routes.HOME else Routes.ONBOARDING) { popUpTo(Routes.SPLASH) { inclusive = true } }
                    }
                }
                composable(Routes.ONBOARDING) {
                    OnboardingScreen {
                        vm.finishOnboarding()
                        nav.navigate(Routes.HOME) { popUpTo(Routes.ONBOARDING) { inclusive = true } }
                    }
                }
                composable(Routes.HOME) {
                    HomeScreen(
                        vm, ::openSearch,
                        onDestination = { nav.navigate("destination/$it") },
                        onGuides = { nav.navigate(Routes.GUIDES) },
                        onExplore = { nav.navigate(Routes.EXPLORE) { launchSingleTop = true } },
                        onPartner = { nav.navigate("partner/$it") },
                        onNotifications = { nav.navigate(Routes.NOTIFICATIONS) },
                        onProfile = { nav.navigate(Routes.PROFILE) { launchSingleTop = true } },
                    )
                }
                composable(Routes.EXPLORE) { ExploreScreen(vm, { nav.navigate("destination/$it") }, { nav.navigate(Routes.GUIDES) }) }
                composable(Routes.TRIPS) { TripsScreen(vm) { cat -> nav.navigate("search/${cat.id}") } }
                composable(Routes.FAVORITES) { FavoritesScreen(vm, { nav.navigate("destination/$it") }, { nav.navigate("partner/$it") }) }
                composable(Routes.PROFILE) {
                    ProfileScreen(
                        onSettings = { nav.navigate(Routes.SETTINGS) }, onLanguage = { nav.navigate(Routes.LANGUAGE) },
                        onCurrency = { nav.navigate(Routes.CURRENCY) }, onAbout = { nav.navigate(Routes.ABOUT) },
                        onSupport = { nav.navigate(Routes.SUPPORT) }, onTerms = { nav.navigate(Routes.TERMS) },
                        onPrivacy = { nav.navigate(Routes.PRIVACY) }, vm = vm,
                    )
                }
                composable(Routes.SEARCH, arguments = listOf(navArgument("cat") { type = NavType.StringType })) { e ->
                    SearchScreen(vm, Category.fromId(e.arguments?.getString("cat")), ::back) { nav.navigate(Routes.RESULTS) }
                }
                composable(Routes.RESULTS) { ResultsScreen(vm, ::back) { nav.navigate("partner/$it") } }
                composable(Routes.DESTINATION, arguments = listOf(navArgument("id") { type = NavType.StringType })) { e ->
                    DestinationDetailScreen(vm, e.arguments?.getString("id").orEmpty(), ::back, ::openSearch)
                }
                composable(Routes.PARTNER, arguments = listOf(navArgument("slug") { type = NavType.StringType })) { e ->
                    PartnerDetailScreen(vm, e.arguments?.getString("slug").orEmpty(), ::back)
                }
                composable(Routes.GUIDES) { GuidesScreen(::back) }
                composable(Routes.NOTIFICATIONS) { NotificationsScreen(::back) }
                composable(Routes.SETTINGS) { SettingsScreen(vm, ::back, { nav.navigate(Routes.LANGUAGE) }, { nav.navigate(Routes.CURRENCY) }) }
                composable(Routes.LANGUAGE) { LanguageScreen(::back) }
                composable(Routes.CURRENCY) { CurrencyScreen(vm, ::back) }
                composable(Routes.ABOUT) { InfoScreen(stringResource(R.string.about), stringResource(R.string.about_body), ::back) }
                composable(Routes.SUPPORT) { SupportScreen(::back) }
                composable(Routes.TERMS) { InfoScreen(stringResource(R.string.terms), stringResource(R.string.terms_body), ::back) }
                composable(Routes.PRIVACY) { InfoScreen(stringResource(R.string.privacy), stringResource(R.string.privacy_body), ::back) }
            }
        }
    }
}
