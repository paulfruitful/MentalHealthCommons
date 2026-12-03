# MentalHealthCommons

Community-governed, local-first mental health check-in and gamified wellness app built with **React Native (0.88.1, bare CLI)** and **Kotlin** — designed for low-bandwidth Android devices in partnership with the **Slum & Rural Health Initiative (SRHI)**.

## Key Features
- **Mantee Mascot & Sleek Green/Yellow/White UI**: Low-friction, uncluttered interface with an upcoming *Talk to Mantee* feature preview.
- **10-Second Daily Check-In & Streaks**: Two-tap daily mood & vibe check-in that awards **Seeds (`⭐`)** and tracks daily streaks (`🔥`).
- **5 Playful Mini-Quizzes**: *Energy Battery*, *Mind Weather*, *Sleep & Recharge*, *Circle & Support*, and *Calm Reset* — 20-second visual quests with unlockable badges.
- **Native Kotlin Local-First Vault (`LocalVaultModule.kt`)**: Stores profiles, daily check-ins, rewards, and consent preferences strictly on-device in app-private `SharedPreferences`, with instant withdrawal/deletion.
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
