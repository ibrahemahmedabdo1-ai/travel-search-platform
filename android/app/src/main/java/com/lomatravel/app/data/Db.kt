package com.lomatravel.app.data

import android.content.Context
import androidx.room.*
import com.lomatravel.app.domain.Category
import com.lomatravel.app.domain.SearchInput
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "favorites")
data class FavoriteEntity(@PrimaryKey val id: String, val savedAt: Long)

@Entity(tableName = "trips")
data class TripEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val category: String,
    val origin: String,
    val destination: String,
    val startDate: String,
    val endDate: String,
    val adults: Int,
    val children: Int,
    val rooms: Int,
    val roundTrip: Boolean,
    val cabin: String,
    val activity: String,
    val busMode: Boolean,
    val createdAt: Long,
)

fun SearchInput.toTrip(now: Long) = TripEntity(
    category = category.id, origin = origin, destination = destination, startDate = startDate, endDate = endDate,
    adults = adults, children = children, rooms = rooms, roundTrip = roundTrip, cabin = cabin,
    activity = activity, busMode = busMode, createdAt = now,
)

fun TripEntity.toInput() = SearchInput(
    category = Category.fromId(category), origin = origin, destination = destination, startDate = startDate,
    endDate = endDate, adults = adults, children = children, rooms = rooms, roundTrip = roundTrip,
    cabin = cabin, activity = activity, busMode = busMode,
)

@Dao
interface FavoriteDao {
    @Query("SELECT * FROM favorites ORDER BY savedAt DESC") fun all(): Flow<List<FavoriteEntity>>
    @Insert(onConflict = OnConflictStrategy.REPLACE) suspend fun put(e: FavoriteEntity)
    @Query("DELETE FROM favorites WHERE id = :id") suspend fun remove(id: String)
    @Query("DELETE FROM favorites") suspend fun clear()
}

@Dao
interface TripDao {
    @Query("SELECT * FROM trips ORDER BY createdAt DESC") fun all(): Flow<List<TripEntity>>
    @Insert suspend fun insert(e: TripEntity)
    @Query("DELETE FROM trips WHERE id = :id") suspend fun delete(id: Long)
    @Query("DELETE FROM trips") suspend fun clear()
    @Query("DELETE FROM trips WHERE id NOT IN (SELECT id FROM trips ORDER BY createdAt DESC LIMIT 50)") suspend fun trim()
}

@Database(entities = [FavoriteEntity::class, TripEntity::class], version = 1, exportSchema = false)
abstract class AppDatabase : RoomDatabase() {
    abstract fun favorites(): FavoriteDao
    abstract fun trips(): TripDao

    companion object {
        fun build(context: Context): AppDatabase =
            Room.databaseBuilder(context.applicationContext, AppDatabase::class.java, "loma.db").build()
    }
}
