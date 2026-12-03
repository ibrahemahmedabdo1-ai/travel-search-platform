package com.lomatravel.app

import com.lomatravel.app.data.ApiParsers
import com.lomatravel.app.domain.*
import org.junit.Assert.*
import org.junit.Test

class SearchRulesTest {
    private val today = "2026-12-04"

    @Test fun stays_requires_destination_and_dates() {
        val e = SearchRules.validate(SearchInput(Category.STAYS), today)
        assertTrue(ValidationError.DESTINATION_REQUIRED in e)
        assertTrue(ValidationError.START_DATE_REQUIRED in e)
        assertTrue(ValidationError.END_DATE_REQUIRED in e)
    }

    @Test fun valid_stay_has_no_errors() {
        val i = SearchInput(Category.STAYS, destination = "Dubai", startDate = "2026-12-10", endDate = "2026-12-12")
        assertTrue(SearchRules.validate(i, today).isEmpty())
    }

    @Test fun checkout_must_be_after_checkin() {
        val i = SearchInput(Category.STAYS, destination = "Dubai", startDate = "2026-12-10", endDate = "2026-12-10")
        assertTrue(ValidationError.END_BEFORE_START in SearchRules.validate(i, today))
    }

    @Test fun car_return_same_day_is_allowed() {
        val i = SearchInput(Category.CARS, destination = "Dubai", startDate = "2026-12-10", endDate = "2026-12-10")
        assertTrue(SearchRules.validate(i, today).isEmpty())
    }

    @Test fun past_dates_rejected() {
        val i = SearchInput(Category.TOURS, destination = "Rome", startDate = "2026-12-01")
        assertTrue(ValidationError.START_IN_PAST in SearchRules.validate(i, today))
    }

    @Test fun flights_need_origin_and_one_way_needs_no_return() {
        val i = SearchInput(Category.FLIGHTS, destination = "Paris", startDate = "2026-12-20", roundTrip = false)
        val e = SearchRules.validate(i, today)
        assertEquals(setOf(ValidationError.ORIGIN_REQUIRED), e)
    }

    @Test fun esim_needs_no_dates() {
        assertTrue(SearchRules.validate(SearchInput(Category.ESIM, destination = "Japan", adults = 1), today).isEmpty())
    }

    @Test fun traveller_limit() {
        val i = SearchInput(Category.STAYS, destination = "X", startDate = "2026-12-10", endDate = "2026-12-11", adults = 9, children = 12)
        assertTrue(ValidationError.TRAVELLERS_RANGE in SearchRules.validate(i, today))
    }

    @Test fun api_category_mapping() {
        assertEquals("activities", SearchRules.apiCategory(SearchInput(Category.TOURS)))
        assertEquals("bus", SearchRules.apiCategory(SearchInput(Category.RAIL_BUS, busMode = true)))
        assertEquals("rail", SearchRules.apiCategory(SearchInput(Category.RAIL_BUS)))
        assertEquals("tours", SearchRules.apiCategory(SearchInput(Category.PACKAGES)))
    }

    @Test fun payload_drops_return_for_single_date() {
        val p = SearchRules.toPayload(SearchInput(Category.TOURS, destination = " Rome ", startDate = "2026-12-10", endDate = "2026-12-12"))
        assertEquals("Rome", p.destination)
        assertNull(p.returnDate)
    }

    @Test fun slug_matches_website_rule() {
        assertEquals("intui-travel", Slug.of("intui.travel"))
        assertEquals("go-city", Slug.of("Go City"))
    }

    @Test fun currency_conversion() {
        val rates = mapOf("USD" to 1.0, "EUR" to 0.5)
        assertEquals(50.0, CurrencyConverter.convert(100.0, "USD", "EUR", rates)!!, 0.001)
        assertNull(CurrencyConverter.convert(1.0, "USD", "XXX", rates))
    }

    @Test fun parses_partners_and_search_response() {
        val partners = ApiParsers.partners("""{"partners":[{"name":"Go City","categories":["activities"],"mobile":"web-only","hasAffiliateLink":true}]}""")
        assertEquals("go-city", partners.single().slug)
        val r = ApiParsers.searchResult("""{"search":{"id":"abc"},"offers":[{"id":"1","title":"Tour","price":"12.50","currency":"EUR","deeplink":"https://x.test/a"},{"id":"2","title":"No link","price":null,"currency":null,"deeplink":"javascript:alert(1)"}]}""")
        assertEquals("abc", r.sessionId)
        assertEquals(12.5, r.offers[0].price!!, 0.0)
        assertNull(r.offers[1].deeplink)
    }
}
