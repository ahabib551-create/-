import type { GameSettings, PlayerSave, RunSummary } from './types';

const STORAGE_KEY = 'nabd_al_aql_save_v1';

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  reducedMotion: false,
};

export function createDefaultSave(): PlayerSave {
  return {
    unlockedLevel: 1,
    levels: {},
    endlessBestScore: 0,
    endlessBestStreak: 0,
    totalRoundsWon: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streakBest: 0,
    dailyStreak: 0,
    lastPlayedDate: null,
    settings: { ...DEFAULT_SETTINGS },
  };
}

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function isYesterday(dateStr: string | null): boolean {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  return dateStr === yStr;
}

export function loadSave(): PlayerSave {
  if (typeof window === 'undefined') return createDefaultSave();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<PlayerSave>;
    return {
      ...createDefaultSave(),
      ...parsed,
      levels: parsed.levels ?? {},
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: PlayerSave): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Storage full or disabled
  }
}

export function applyRunToSave(save: PlayerSave, summary: RunSummary, maxLevelId: number): PlayerSave {
  const today = getTodayIso();
  let dailyStreak = save.dailyStreak;
  if (save.lastPlayedDate !== today) {
    dailyStreak = isYesterday(save.lastPlayedDate) ? save.dailyStreak + 1 : 1;
  }

  const next: PlayerSave = {
    ...save,
    levels: { ...save.levels },
    totalCorrect: save.totalCorrect + summary.correctCount,
    totalAnswered: save.totalAnswered + summary.totalCount,
    streakBest: Math.max(save.streakBest, summary.bestStreak),
    dailyStreak,
    lastPlayedDate: today,
  };

  if (summary.levelId === 'endless') {
    next.endlessBestScore = Math.max(save.endlessBestScore, summary.score);
    next.endlessBestStreak = Math.max(save.endlessBestStreak, summary.bestStreak);
    next.totalRoundsWon = save.totalRoundsWon + summary.correctCount;
    return next;
  }

  if (summary.won) {
    const prev = save.levels[summary.levelId];
    next.levels[summary.levelId] = {
      completed: true,
      stars: Math.max(prev?.stars ?? 0, summary.stars),
      bestScore: Math.max(prev?.bestScore ?? 0, summary.score),
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, summary.accuracy),
    };
    next.totalRoundsWon = save.totalRoundsWon + summary.correctCount;
    if (summary.levelId < maxLevelId) {
      next.unlockedLevel = Math.max(save.unlockedLevel, summary.levelId + 1);
    }
  }

  return next;
}

export function getTotalStars(save: PlayerSave): number {
  return Object.values(save.levels).reduce((acc, lvl) => acc + (lvl.stars || 0), 0);
}
