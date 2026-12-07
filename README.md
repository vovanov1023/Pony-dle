# Pony-dle & Equestria Codex

An interactive **Wordle / LoLdle-style** character guessing game and searchable **Equestria Codex** built with **Vue 3**, **TypeScript**, and **Vite**, powered by live data from [Pony API](https://ponyapi.net/).

## Features

- **Pony-dle Guessing Game**
  - **8-Attempt Limit**: Guess the mystery character within 8 tries (`Attempts: X / 8`).
  - **Daily & Endless Modes**: Deterministic daily challenge seeded by local date (`YYYY-MM-DD`) plus unlimited random rounds.
  - **Two Character Pools**: Play with **Main Cast** (iconic characters) or **All** characters with complete Wiki attributes.
  - **4 Independent Mode Streaks**: Tracks separate current and best win streaks for `Daily · Main Cast`, `Daily · All`, `Endless · Main Cast`, and `Endless · All`.
  - **Attribute Matching Engine**: Compares `Gender`, `Species` (`kind[]`), normalized `Regions`, `Roles`, `Wiki Forms` count, and alphabetical `Name` order (`A–Z`) with exact (`Green`), partial set/initial overlap (`Yellow`), miss (`Gray`), and `↑` / `↓` direction indicators.
  - **Autocomplete Search & Keyboard Navigation**: Filter by name or alias with arrow-key and Enter selection.
  - **Progressive Text Clues**: Role/alias clue unlocks after 3 guesses; residence and masked name pattern (`T_______   S______`) unlocks after 5 guesses.
  - **Local Persistence & Share**: Saves player statistics, per-mode streaks, guess distribution, and daily progress in `localStorage`, and copies an emoji grid (`🟩🟨⬛🔼🔽`) to the clipboard.
- **Equestria Codex**
  - Browse all **Characters** (with species/gender filters, pagination, and multi-form image gallery modal), **Episodes** (season 1–9 filters and song tags), and **Songs** (key signatures, composers, and YouTube links).
- **Celestia / Luna Theme Switcher**: Light & dark themes persisted in `localStorage`.

## Architecture

- `src/types/` — Strict TypeScript definitions for `ponyapi.net` payloads and game evaluation models (`MAX_ATTEMPTS`, `StreakKey`).
- `src/services/ponyApi.ts` — Cached REST client for `/v1/character/all`, `/v1/episode/all`, and `/v1/song/all`.
- `src/utils/characterNormalizer.ts` — Extracts canonical Equestria regions, role tags, and normalized gender from raw multi-line Wiki strings.
- `src/utils/guessEngine.ts` — Pure comparison functions (`evaluateSetMatch`, `evaluateNumberMatch`, `evaluateGuess`), `maskCharacterName`, deterministic daily seeding, and share-grid formatting.
- `src/composables/` — Reactive game state (`usePonyGame`), Codex loader (`useCodex`), and theme persistence (`useTheme`).
- `src/views/` & `src/components/` — Modular Vue 3 `<script setup lang="ts">` UI components and `vue-router` views.

## Tech Stack

- Vue 3.5 (`<script setup>`, Composition API)
- TypeScript 6 (with `noUncheckedIndexedAccess` enabled)
- Vue Router 5
- Vite 8
- Vitest (unit tests for normalizer & guess engine)

## Getting Started

```bash
npm install
npm run dev
```

### Verification Commands

```bash
npm run test        # Run Vitest unit tests
npm run type-check  # Run vue-tsc --build
npm run build       # Type-check and build production bundle
```

## License

This project is licensed under the [MIT License](LICENSE). Data is sourced from [Pony API](https://ponyapi.net/).
