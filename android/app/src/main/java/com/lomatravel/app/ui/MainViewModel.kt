package com.lomatravel.app.ui

import android.app.Application
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.lomatravel.app.data.*
import com.lomatravel.app.domain.Category
import com.lomatravel.app.domain.SearchInput
import com.lomatravel.app.domain.SearchRules
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import org.json.JSONException
import java.io.IOException

sealed interface PartnersState {
    data object Loading : PartnersState
    data class Ready(val partners: List<Partner>, val offline: Boolean) : PartnersState
}

sealed interface SearchState {
    data object Idle : SearchState
    data object Loading : SearchState
    data class Success(val input: SearchInput, val result: SearchResult) : SearchState
    data class Failure(val input: SearchInput, val network: Boolean) : SearchState
}

class MainViewModel(app: Application) : AndroidViewModel(app) {
    private val repo = TravelRepository(app)

    val currency: StateFlow<String> = repo.prefs.currency.stateIn(viewModelScope, SharingStarted.Eagerly, "USD")
    val homeCity: StateFlow<String> = repo.prefs.homeCity.stateIn(viewModelScope, SharingStarted.Eagerly, "")
    val favorites: StateFlow<List<String>> = repo.db.favorites().all()
        .map { list -> list.map { it.id } }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())
    val trips: StateFlow<List<TripEntity>> = repo.db.trips().all()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    /** One draft per category so form state survives navigation and category switching. */
    private val drafts = mutableStateMapOf<Category, SearchInput>()
    fun draft(c: Category): SearchInput = drafts[c] ?: SearchInput(c)
    fun updateDraft(input: SearchInput) { drafts[input.category] = input }

    var partners by mutableStateOf<PartnersState>(PartnersState.Loading)
        private set
    var search by mutableStateOf<SearchState>(SearchState.Idle)
        private set

    init { loadPartners() }

    fun loadPartners() {
        partners = PartnersState.Loading
        viewModelScope.launch {
            val data = repo.partners()
            partners = PartnersState.Ready(data.partners, data.offline)
        }
    }

    suspend fun onboardingDone(): Boolean = repo.prefs.onboardingDone.first()
    fun finishOnboarding() { viewModelScope.launch { repo.prefs.setOnboardingDone() } }
    fun setCurrency(code: String) { viewModelScope.launch { repo.prefs.setCurrency(code) } }
    fun setHomeCity(city: String) { viewModelScope.launch { repo.prefs.setHomeCity(city) } }

    fun toggleFavorite(id: String) {
        viewModelScope.launch {
            if (favorites.value.contains(id)) repo.db.favorites().remove(id)
            else repo.db.favorites().put(FavoriteEntity(id, System.currentTimeMillis()))
        }
    }

    fun runSearch(input: SearchInput) {
        updateDraft(input)
        search = SearchState.Loading
        viewModelScope.launch {
            repo.db.trips().insert(input.toTrip(System.currentTimeMillis()))
            repo.db.trips().trim()
            search = try {
                SearchState.Success(input, repo.search(SearchRules.toPayload(input)))
            } catch (_: ApiException) {
                SearchState.Failure(input, network = false)
            } catch (_: IOException) {
                SearchState.Failure(input, network = true)
            } catch (_: JSONException) {
                SearchState.Failure(input, network = false)
            }
        }
    }

    fun retrySearch() {
        val s = search
        val input = when (s) {
            is SearchState.Failure -> s.input
            is SearchState.Success -> s.input
            else -> return
        }
        search = SearchState.Loading
        viewModelScope.launch {
            search = try {
                SearchState.Success(input, repo.search(SearchRules.toPayload(input)))
            } catch (_: ApiException) {
                SearchState.Failure(input, network = false)
            } catch (_: IOException) {
                SearchState.Failure(input, network = true)
            } catch (_: JSONException) {
                SearchState.Failure(input, network = false)
            }
        }
    }

    fun reopen(trip: TripEntity) = updateDraft(trip.toInput())
    fun clearTrips() { viewModelScope.launch { repo.db.trips().clear() } }
    fun deleteTrip(id: Long) { viewModelScope.launch { repo.db.trips().delete(id) } }

    fun clearAll() {
        viewModelScope.launch {
            repo.db.trips().clear()
            repo.db.favorites().clear()
        }
    }
}
