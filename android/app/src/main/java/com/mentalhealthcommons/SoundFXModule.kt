package com.mentalhealthcommons

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.util.concurrent.Executors
import kotlin.math.PI
import kotlin.math.sin

/**
 * Lightweight zero-asset native Kotlin sound synthesizer for tactile, playful UI feedback.
 */
class SoundFXModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val executor = Executors.newSingleThreadExecutor()
    @Volatile
    private var isMuted = false

    override fun getName(): String = "SoundFX"

    @ReactMethod
    fun setMuted(muted: Boolean) {
        isMuted = muted
    }

    @ReactMethod
    fun playTap() {
        if (isMuted) return
        playNotes(listOf(620.0 to 42), volume = 0.22)
    }

    @ReactMethod
    fun playOptionSelect() {
        if (isMuted) return
        playNotes(listOf(523.25 to 48, 659.25 to 64), volume = 0.25)
    }

    @ReactMethod
    fun playSuccess() {
        if (isMuted) return
        playNotes(
            listOf(523.25 to 75, 659.25 to 75, 783.99 to 130),
            volume = 0.30,
        )
    }

    @ReactMethod
    fun playReward() {
        if (isMuted) return
        playNotes(
            listOf(523.25 to 70, 659.25 to 70, 783.99 to 70, 1046.5 to 170),
            volume = 0.32,
        )
    }

    private fun playNotes(notes: List<Pair<Double, Int>>, volume: Double) {
        executor.execute {
            val sampleRate = 22050
            val totalSamples = notes.sumOf { (sampleRate * it.second) / 1000 }
            if (totalSamples <= 0) return@execute

            val pcm = ShortArray(totalSamples)
            var offset = 0

            for ((freq, durationMs) in notes) {
                val count = (sampleRate * durationMs) / 1000
                val attack = (count * 0.12).toInt().coerceAtLeast(1)
                val release = (count * 0.35).toInt().coerceAtLeast(1)

                for (i in 0 until count) {
                    val env = when {
                        i < attack -> i.toDouble() / attack
                        i > count - release -> (count - i).toDouble() / release
                        else -> 1.0
                    }
                    val sample = sin(2.0 * PI * freq * i / sampleRate) * env * volume
                    pcm[offset + i] = (sample * Short.MAX_VALUE).toInt()
                        .coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
                        .toShort()
                }
                offset += count
            }

            try {
                val track = AudioTrack.Builder()
                    .setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build(),
                    )
                    .setAudioFormat(
                        AudioFormat.Builder()
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setSampleRate(sampleRate)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build(),
                    )
                    .setBufferSizeInBytes(pcm.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()

                track.write(pcm, 0, pcm.size)
                track.play()
                val totalMs = notes.sumOf { it.second }.toLong() + 40L
                Thread.sleep(totalMs)
                track.stop()
                track.release()
            } catch (_: Exception) {
                // Ignore audio hardware contention on low-end devices
            }
        }
    }
}
