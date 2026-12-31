# BerriBop — Production Release & Readiness Guide

## 1. Application Overview

**BerriBop** is an offline-first English-learning Android application for children aged 4–12. It combines a storybook visual identity (sunshine yellow, mint green, orange, green, sky blue, warm off-white surfaces, and dark brown text) with local educational modules, an adaptive difficulty/revision engine, and a local gamification system.

## 2. Technology Stack

- **Framework**: React Native (`0.88.2`) + Expo SDK (`~58.1.5`)
- **Language**: TypeScript (`~6.0.3`, `strict: true`)
- **Navigation**: Expo Router (`~58.1.2`, file-based routing)
- **Local Storage**: Expo SQLite (`~58.0.20`), Expo SecureStore (`~58.0.4`)
- **Audio**: Expo Audio (`~58.0.12`) with bundled `.wav` files
- **Educational Content**: Bundled local JSON files in `content/` and constants in `src/constants/`

## 3. Offline Architecture

- All educational content (categories, topics, lessons, exercises, questions, passages, vocabulary items) is bundled locally in the application binary.
- All user progress, child profile data, adaptive learning metrics, gamification stats, and settings are stored locally in SQLite (`berribop.db`).
- No backend server, cloud database, remote API, AI/LLM service, analytics SDK, or advertising SDK is used.
- Speaking practice uses local audio playback and a manual listen-and-repeat fallback without transmitting voice data.

## 4. Database Overview (`berribop.db`)

Managed centrally in `src/services/database.ts` and `src/database/migrations.ts` (`PRAGMA foreign_keys = ON`, `PRAGMA journal_mode = WAL`, `PRAGMA user_version = 2`):

- `onboarding_profile`: Selected age, learning interests, initial assessment score/level, completion status.
- `child_profiles`: Unique profile ID, editable nickname, age, interests, timestamps, active status.
- `vocabulary_mastery`: Introduced flag, attempts, correct/incorrect counts, mastery status, revision flag.
- `module_progress`: Completion status, best score, and attempt counts across grammar, reading, writing, listening, and speaking.
- `exercise_attempts`: Per-exercise completion history.
- `topic_performance` & `recommendation_history`: Adaptive accuracy, learner difficulty, and next revision dates.
- `gamification_stats`, `reward_transactions`, `unlocked_badges`: Total XP, coins, level, daily streak, daily goal progress, idempotent reward transactions, and unlocked badges.
- `app_settings`: Sound effects toggle, local reminder preference, and theme mode.

## 5. Permissions

- `app.json` configures `android.permissions: []` and `android.blockedPermissions: ["android.permission.RECORD_AUDIO"]` to prevent `expo-audio` from requesting microphone access.
- No camera, location, contacts, storage, or microphone permissions are required.

## 6. Data Practices & Privacy Policy Inputs

- **Stored locally**: Child nickname (default `"Little Explorer"`), age (4–12), selected learning interests, assessment results, lesson/exercise progress, XP/coins/badges/streaks, and app settings.
- **Not collected**: Full legal name, email, phone number, address, date of birth, location, device identifiers, or voice recordings.
- **Sharing & transmission**: None. All data stays on the device.
- **Deletion**: Users can reset learning progress or delete all local application data from **Profile → App Settings**.
- **Developer action required**: Publish a hosted Privacy Policy URL containing developer/organization contact details before Google Play Console submission.

## 7. Build Instructions

```bash
npm run validate:content
npm run typecheck
npx expo config --type public
eas build --platform android --profile production
```

`eas.json` is configured with a `production` profile generating an Android App Bundle (`.aab`) with `autoIncrement: true`.

## 8. Verification Results (This Environment)

- `npm run validate:content`: Passed (`7` categories, `7` topics, `7` lessons, `7` exercises, `18` questions, `0` errors).
- `npm run typecheck`: Passed (`0` TypeScript errors).
- `npm audit --omit=dev`: `0` critical or high vulnerabilities (`3` moderate transitive `minimatch` advisories in `expo` CLI tooling).
- `npx expo start --offline --port 8081`: Metro Bundler started and returned `packager-status:running` (HTTP `200`).

## 9. Known Limitations

- Physical Android device and Android emulator runtime testing (UI layout, SQLite persistence across app restarts, audio playback, keyboard handling) were not executed in this environment.
- EAS production `.aab` build was not executed because `eas` CLI credentials/project ID are not configured in this environment.
- Store listing graphics (feature graphic, screenshots) and legal/compliance declarations require manual completion.

## 10. Google Play Release Checklist

### Technical
- Production build succeeds (`eas build --platform android --profile production`): **Pending** (requires EAS login & Android keystore)
- No critical application errors (`typecheck` & `validate:content` pass): **Completed**
- Database schema & migrations implemented: **Completed** (on-device runtime verification **Pending**)
- Offline-first architecture & bundled assets verified: **Completed**
- Android configuration (`com.berribop.app`, `versionCode: 1`, `#FFD84D` splash, `RECORD_AUDIO` blocked): **Completed**

### Privacy & Compliance
- Privacy policy hosted at public URL: **Requires developer action**
- Data safety declaration in Play Console: **Requires developer action**
- Target audience & age group (4–12) declared: **Requires developer action**
- Content rating questionnaire completed: **Requires developer action**
- Google Play Families Policy review: **Requires developer action**
- Permissions justified (no `RECORD_AUDIO`, no ads/analytics SDKs): **Completed**
- Third-party SDK suitability check (Expo SDK 58 core + SQLite + Audio only): **Completed**

### Store Listing
- High-resolution app icon (`assets/icon.png` is `1024x1024`; export `512x512` PNG if needed): **Completed**
- Feature graphic (`1024x500`): **Requires developer action**
- Phone screenshots (minimum 2): **Requires developer action**
- Short description & full description: **Requires developer action**
- Category (Education) & developer contact info: **Requires developer action**

### Release
- Signed AAB generated: **Pending**
- Version code verified (`1`): **Completed**
- Physical Android device release testing: **Pending**
- Google Play Console submission: **Requires developer action**
