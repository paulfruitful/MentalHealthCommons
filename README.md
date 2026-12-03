# MentalHealthCommons

Community-governed, local-first mental health check-in and gamified wellness app built with **React Native (0.88.1, bare CLI)** and **Kotlin** — designed for low-bandwidth Android devices in partnership with the **Slum & Rural Health Initiative (SRHI)**.

## Key Features
- **Mantee Mascot & Live Gemini Agent**: Interactive **Talk to Mantee** chat powered by Gemini (`gemini-3.5-flash-lite`) using a **Bring Your Own Key (BYOK)** setup stored strictly on-device in Kotlin `SharedPreferences`.
- **Dynamic AI Quests + Offline Fallback**: Generates fresh, playful 20-second check-in questions tailored to your daily mood when a Gemini key is set, with instant built-in fallback when offline.
- **10-Second Daily Check-In & Streaks**: Two-tap daily mood & vibe check-in that awards **Seeds (`⭐`)** and tracks daily streaks (`🔥`) plus unlockable badges.
- **Native Kotlin Local-First Vault (`LocalVaultModule.kt`)**: Stores profiles, daily check-ins, rewards, consent preferences, and BYOK key strictly on-device, with instant withdrawal/deletion.
- **Native Kotlin UI Sound Synthesizer (`SoundFXModule.kt`)**: Zero-asset `AudioTrack` chimes with a mute/unmute toggle.
- **Community Data Governance**: Granular plain-language consent toggles and anonymized Commons JSON payload inspection.

## Development

```bash
npm install
npx tsc --noEmit
npm test
npx react-native run-android
```

## Disclaimer
Self-reflection and wellness check-in tool only — not a medical or clinical diagnosis.
