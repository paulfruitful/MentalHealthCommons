package com.mentalhealthcommons

import android.content.Context
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Native Kotlin local-first storage vault for participant mental health profiles and consent.
 * Stores data strictly on-device in app-private SharedPreferences so nothing leaves the phone
 * unless the participant explicitly opts in.
 */
class LocalVaultModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val PREFS_NAME = "mental_health_commons_vault"
        private const val KEY_PROFILE = "participant_profile_json"
        private const val KEY_CONSENT = "participant_consent_json"
        private const val KEY_GAME_STATE = "participant_game_state_json"
        private const val KEY_GEMINI_API_KEY = "participant_gemini_api_key"
        private const val KEY_UPDATED_AT = "vault_updated_at_iso"
    }

    override fun getName(): String = "LocalVault"

    private fun prefs() =
        reactApplicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    private fun nowIso(): String {
        val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US)
        sdf.timeZone = TimeZone.getTimeZone("UTC")
        return sdf.format(Date())
    }

    @ReactMethod
    fun saveProfile(profileJson: String, promise: Promise) {
        try {
            val timestamp = nowIso()
            val committed = prefs().edit()
                .putString(KEY_PROFILE, profileJson)
                .putString(KEY_UPDATED_AT, timestamp)
                .commit()
            if (committed) {
                promise.resolve(timestamp)
            } else {
                promise.reject("VAULT_WRITE_FAILED", "Unable to write profile to local vault.")
            }
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun loadProfile(promise: Promise) {
        try {
            promise.resolve(prefs().getString(KEY_PROFILE, null))
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun saveConsent(consentJson: String, promise: Promise) {
        try {
            val timestamp = nowIso()
            val committed = prefs().edit()
                .putString(KEY_CONSENT, consentJson)
                .putString(KEY_UPDATED_AT, timestamp)
                .commit()
            if (committed) {
                promise.resolve(timestamp)
            } else {
                promise.reject("VAULT_WRITE_FAILED", "Unable to save consent preferences.")
            }
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun loadConsent(promise: Promise) {
        try {
            promise.resolve(prefs().getString(KEY_CONSENT, null))
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun saveGameState(gameStateJson: String, promise: Promise) {
        try {
            val timestamp = nowIso()
            val committed = prefs().edit()
                .putString(KEY_GAME_STATE, gameStateJson)
                .putString(KEY_UPDATED_AT, timestamp)
                .commit()
            if (committed) {
                promise.resolve(timestamp)
            } else {
                promise.reject("VAULT_WRITE_FAILED", "Unable to save progress.")
            }
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun loadGameState(promise: Promise) {
        try {
            promise.resolve(prefs().getString(KEY_GAME_STATE, null))
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun saveGeminiApiKey(apiKey: String, promise: Promise) {
        try {
            val trimmed = apiKey.trim()
            val committed = if (trimmed.isEmpty()) {
                prefs().edit().remove(KEY_GEMINI_API_KEY).commit()
            } else {
                prefs().edit().putString(KEY_GEMINI_API_KEY, trimmed).commit()
            }
            if (committed) {
                promise.resolve(true)
            } else {
                promise.reject("VAULT_WRITE_FAILED", "Unable to store API key.")
            }
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun loadGeminiApiKey(promise: Promise) {
        try {
            promise.resolve(prefs().getString(KEY_GEMINI_API_KEY, null))
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun deleteAllData(promise: Promise) {
        try {
            val committed = prefs().edit().clear().commit()
            if (committed) {
                promise.resolve(true)
            } else {
                promise.reject("VAULT_DELETE_FAILED", "Unable to clear local vault.")
            }
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun getStorageInfo(promise: Promise) {
        try {
            val p = prefs()
            val map = Arguments.createMap().apply {
                putBoolean("hasStoredProfile", p.contains(KEY_PROFILE))
                putString("lastUpdatedIso", p.getString(KEY_UPDATED_AT, null))
                putString("storageEngine", "Android SharedPreferences (Kotlin)")
            }
            promise.resolve(map)
        } catch (e: Exception) {
            promise.reject("VAULT_ERROR", e.message, e)
        }
    }
}
