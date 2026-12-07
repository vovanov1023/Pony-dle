import { computed, ref } from 'vue'
import { fetchAllCharacters } from '@/services/ponyApi'
import {
  MAX_ATTEMPTS,
  type CharacterPoolMode,
  type DailySaveState,
  type GameMode,
  type GameStats,
  type GuessEvaluation,
  type ModeStreak,
  type StreakKey,
} from '@/types/game'
import type { NormalizedCharacter } from '@/types/ponyApi'
import { isMainCastCharacter, normalizeCharacter } from '@/utils/characterNormalizer'
import {
  evaluateGuess,
  formatShareGrid,
  getLocalDateKey,
  pickDailyCharacter,
} from '@/utils/guessEngine'

const STATS_KEY = 'ponydle:stats'
const DAILY_KEY_PREFIX = 'ponydle:daily:'

export const STREAK_META: ReadonlyArray<{ key: StreakKey; label: string }> = [
  { key: 'daily:main', label: 'Щоденний · Головні' },
  { key: 'daily:all', label: 'Щоденний · Усі' },
  { key: 'endless:main', label: 'Нескінченний · Головні' },
  { key: 'endless:all', label: 'Нескінченний · Усі' },
]

function createEmptyStreaks(): Record<StreakKey, ModeStreak> {
  return {
    'daily:main': { current: 0, best: 0 },
    'daily:all': { current: 0, best: 0 },
    'endless:main': { current: 0, best: 0 },
    'endless:all': { current: 0, best: 0 },
  }
}

function createEmptyStats(): GameStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    streaks: createEmptyStreaks(),
    guessDistribution: {},
  }
}

function loadStats(): GameStats {
  try {
    const raw = localStorage.getItem(STATS_KEY)
    if (!raw) return createEmptyStats()
    const parsed = JSON.parse(raw) as Partial<GameStats>
    const defaultStreaks = createEmptyStreaks()
    const loadedStreaks = parsed.streaks
    const streaks = createEmptyStreaks()

    for (const { key } of STREAK_META) {
      const candidate = loadedStreaks?.[key]
      streaks[key] = {
        current: typeof candidate?.current === 'number' ? candidate.current : defaultStreaks[key].current,
        best: typeof candidate?.best === 'number' ? candidate.best : defaultStreaks[key].best,
      }
    }

    return {
      gamesPlayed: typeof parsed.gamesPlayed === 'number' ? parsed.gamesPlayed : 0,
      gamesWon: typeof parsed.gamesWon === 'number' ? parsed.gamesWon : 0,
      streaks,
      guessDistribution: parsed.guessDistribution ?? {},
    }
  } catch {
    return createEmptyStats()
  }
}

function saveStats(statsToSave: GameStats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(statsToSave))
  } catch {
    // Ignore storage access errors
  }
}

const stats = ref<GameStats>(loadStats())
const gameMode = ref<GameMode>('daily')
const poolMode = ref<CharacterPoolMode>('main')

export function usePonyGame() {
  const allCharacters = ref<NormalizedCharacter[]>([])
  const isLoading = ref(true)
  const loadError = ref<string | null>(null)

  const target = ref<NormalizedCharacter | null>(null)
  const guesses = ref<GuessEvaluation[]>([])
  const won = ref(false)
  const lost = ref(false)
  const gaveUp = ref(false)

  const showRoleHint = ref(false)
  const showNameHint = ref(false)

  const playableAll = computed(() => allCharacters.value.filter((char) => char.isPlayable))
  const playableMain = computed(() => playableAll.value.filter(isMainCastCharacter))
  const activePool = computed(() =>
    poolMode.value === 'main' ? playableMain.value : playableAll.value,
  )

  const activeStreakKey = computed<StreakKey>(() => `${gameMode.value}:${poolMode.value}`)
  const activeStreak = computed<ModeStreak>(() => stats.value.streaks[activeStreakKey.value])
  const activeModeLabel = computed(() => {
    const modeLabel = gameMode.value === 'daily' ? 'Щоденний' : 'Нескінченний'
    const poolLabel = poolMode.value === 'main' ? 'Головні' : 'Усі'
    return `${modeLabel} · ${poolLabel}`
  })

  const guessedIds = computed(() => new Set(guesses.value.map((g) => g.character.id)))
  const availableOptions = computed(() =>
    activePool.value.filter((char) => !guessedIds.value.has(char.id)),
  )

  const attemptsCount = computed(() => guesses.value.length)
  const attemptsLeft = computed(() => Math.max(0, MAX_ATTEMPTS - attemptsCount.value))
  const isRoundOver = computed(() => won.value || lost.value || gaveUp.value)
  const canUnlockRoleHint = computed(() => attemptsCount.value >= 3 || isRoundOver.value)
  const canUnlockNameHint = computed(() => attemptsCount.value >= 5 || isRoundOver.value)

  function getDailyStorageKey(pool: CharacterPoolMode, dateKey: string): string {
    return `${DAILY_KEY_PREFIX}${dateKey}:${pool}`
  }

  function persistDailyState() {
    if (gameMode.value !== 'daily' || !target.value) return
    const dateKey = getLocalDateKey()
    const payload: DailySaveState = {
      dateKey,
      pool: poolMode.value,
      targetId: target.value.id,
      guessIds: guesses.value.map((g) => g.character.id),
      won: won.value,
      lost: lost.value || gaveUp.value,
    }
    try {
      localStorage.setItem(getDailyStorageKey(poolMode.value, dateKey), JSON.stringify(payload))
    } catch {
      // Ignore storage access errors
    }
  }

  function restoreDailyState(pool: NormalizedCharacter[]): boolean {
    const dateKey = getLocalDateKey()
    try {
      const raw = localStorage.getItem(getDailyStorageKey(poolMode.value, dateKey))
      if (!raw) return false
      const saved = JSON.parse(raw) as DailySaveState
      const savedTarget = pool.find((c) => c.id === saved.targetId)
      if (!savedTarget) return false

      target.value = savedTarget
      const byId = new Map(pool.map((c) => [c.id, c]))
      const restoredGuesses: GuessEvaluation[] = []
      for (const id of saved.guessIds) {
        const char = byId.get(id)
        if (char) {
          restoredGuesses.push(evaluateGuess(char, savedTarget))
        }
      }
      guesses.value = restoredGuesses
      won.value = Boolean(saved.won)
      lost.value = Boolean(saved.lost) || (!won.value && restoredGuesses.length >= MAX_ATTEMPTS)
      gaveUp.value = false
      return true
    } catch {
      return false
    }
  }

  function startRound(options?: { avoidTargetId?: number }) {
    const pool = activePool.value
    guesses.value = []
    won.value = false
    lost.value = false
    gaveUp.value = false
    showRoleHint.value = false
    showNameHint.value = false

    if (pool.length === 0) {
      target.value = null
      return
    }

    if (gameMode.value === 'daily') {
      if (restoreDailyState(pool)) return
      target.value = pickDailyCharacter(pool, getLocalDateKey(), `ponydle:${poolMode.value}`)
      return
    }

    const candidates =
      options?.avoidTargetId && pool.length > 1
        ? pool.filter((c) => c.id !== options.avoidTargetId)
        : pool
    const randomIndex = Math.floor(Math.random() * candidates.length)
    target.value = candidates[randomIndex] ?? null
  }

  async function initGame() {
    isLoading.value = true
    loadError.value = null
    try {
      const raw = await fetchAllCharacters()
      allCharacters.value = raw.map(normalizeCharacter)
      startRound()
    } catch (err) {
      loadError.value = err instanceof Error ? err.message : 'Не вдалося завантажити дані Pony API'
    } finally {
      isLoading.value = false
    }
  }

  function submitGuess(character: NormalizedCharacter) {
    if (!target.value || isRoundOver.value || guessedIds.value.has(character.id)) return

    const evaluation = evaluateGuess(character, target.value)
    // Prepend so newest guess appears at the top of the board
    guesses.value = [evaluation, ...guesses.value]

    if (evaluation.isCorrect) {
      won.value = true
      recordWin(guesses.value.length)
    } else if (guesses.value.length >= MAX_ATTEMPTS) {
      lost.value = true
      recordLoss()
    }

    persistDailyState()
  }

  function submitRandomGuess() {
    const options = availableOptions.value
    if (options.length === 0 || isRoundOver.value) return
    const pick = options[Math.floor(Math.random() * options.length)]
    if (pick) submitGuess(pick)
  }

  function giveUp() {
    if (!target.value || isRoundOver.value) return
    gaveUp.value = true
    recordLoss()
    persistDailyState()
  }

  function recordWin(attemptCount: number) {
    const key = activeStreakKey.value
    const currentModeStreak = stats.value.streaks[key]
    const nextStreak = currentModeStreak.current + 1
    const nextDist = { ...stats.value.guessDistribution }
    nextDist[attemptCount] = (nextDist[attemptCount] ?? 0) + 1

    stats.value = {
      gamesPlayed: stats.value.gamesPlayed + 1,
      gamesWon: stats.value.gamesWon + 1,
      streaks: {
        ...stats.value.streaks,
        [key]: {
          current: nextStreak,
          best: Math.max(currentModeStreak.best, nextStreak),
        },
      },
      guessDistribution: nextDist,
    }
    saveStats(stats.value)
  }

  function recordLoss() {
    const key = activeStreakKey.value
    const currentModeStreak = stats.value.streaks[key]

    stats.value = {
      ...stats.value,
      gamesPlayed: stats.value.gamesPlayed + 1,
      streaks: {
        ...stats.value.streaks,
        [key]: {
          ...currentModeStreak,
          current: 0,
        },
      },
    }
    saveStats(stats.value)
  }

  function setGameMode(mode: GameMode) {
    if (gameMode.value === mode) return
    gameMode.value = mode
    startRound()
  }

  function setPoolMode(pool: CharacterPoolMode) {
    if (poolMode.value === pool) return
    poolMode.value = pool
    startRound()
  }

  function resetStats() {
    stats.value = createEmptyStats()
    saveStats(stats.value)
  }

  function getShareText(): string {
    const modeTitle =
      gameMode.value === 'daily'
        ? `Щоденний ${getLocalDateKey()} · ${poolMode.value === 'main' ? 'Головні' : 'Усі'}`
        : `Нескінченний · ${poolMode.value === 'main' ? 'Головні' : 'Усі'}`
    return formatShareGrid(guesses.value, modeTitle, won.value)
  }

  return {
    isLoading,
    loadError,
    gameMode,
    poolMode,
    target,
    guesses,
    won,
    lost,
    gaveUp,
    isRoundOver,
    attemptsCount,
    attemptsLeft,
    maxAttempts: MAX_ATTEMPTS,
    activePool,
    availableOptions,
    playableMainCount: computed(() => playableMain.value.length),
    playableAllCount: computed(() => playableAll.value.length),
    activeStreak,
    activeStreakKey,
    activeModeLabel,
    showRoleHint,
    showNameHint,
    canUnlockRoleHint,
    canUnlockNameHint,
    stats,
    initGame,
    startRound,
    submitGuess,
    submitRandomGuess,
    giveUp,
    setGameMode,
    setPoolMode,
    resetStats,
    getShareText,
  }
}
