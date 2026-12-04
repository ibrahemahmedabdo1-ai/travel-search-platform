package com.lomatravel.app

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import org.junit.Rule
import org.junit.Test

/** Runs on an emulator (English locale): splash -> onboarding skip -> tabs -> search validation. */
class NavigationFlowTest {
    @get:Rule val rule = createAndroidComposeRule<MainActivity>()

    private fun waitFor(text: String) = rule.waitUntil(15_000) {
        rule.onAllNodesWithText(text, substring = true).fetchSemanticsNodes().isNotEmpty()
    }

    @Test fun primaryNavigationAndSearchValidation() {
        rule.waitUntil(15_000) {
            rule.onAllNodesWithText("Skip").fetchSemanticsNodes().isNotEmpty() ||
                rule.onAllNodesWithText("Home").fetchSemanticsNodes().isNotEmpty()
        }
        if (rule.onAllNodesWithText("Skip").fetchSemanticsNodes().isNotEmpty()) rule.onNodeWithText("Skip").performClick()
        waitFor("Home")
        rule.onNodeWithText("Explore").performClick()
        waitFor("Explore destinations")
        rule.onNodeWithText("My Trips").performClick()
        rule.onNodeWithText("Favorites").performClick()
        rule.onNodeWithText("Profile").performClick()
        rule.onNodeWithText("Home").performClick()
        rule.onAllNodesWithText("Hotels")[0].performClick()
        rule.onNodeWithText("Search").performClick()
        waitFor("Enter a destination.")
    }
}
