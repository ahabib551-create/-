export type AppScreen = 'HOME' | 'LEVELS' | 'PLAYING' | 'STATS' | 'SETTINGS';

export type RoundState = 'READY' | 'MEMORIZING' | 'ANSWERING' | 'FEEDBACK' | 'PAUSED' | 'VICTORY' | 'GAME_OVER';

export type PuzzleKind = 'math' | 'stroop' | 'memory' | 'logic' | 'compare' | 'direction';

export type LevelMode = PuzzleKind | 'hybrid';

export type DifficultyLabel = 'سهل' | 'متوسط' | 'متقدم' | 'صعب' | 'خاطف';

export type ArrowDirection = 'up' | 'down' | 'left' | 'right';

export interface WorldDef {
  id: number;
  title: string;
  subtitle: string;
  accent: string;
  difficultyLabel: DifficultyLabel;
  levelIds: number[];
}

export interface LevelDef {
  id: number;
  worldId: number;
  title: string;
  subtitle: string;
  mode: LevelMode;
  targetRounds: number;
  /** Starting seconds allowed per puzzle round */
  timePerRound: number;
  /** Progressive time reduction applied after each round (in seconds) */
  timeStepDown: number;
  /** Minimum floor for time per round (in seconds) */
  minTimePerRound: number;
  /** Maximum mistakes allowed before Game Over */
  maxLives: number;
  /** Difficulty tier 1-5 */
  tier: number;
  /** Readable Arabic difficulty label */
  difficultyLabel: DifficultyLabel;
  /** Score thresholds for 2 and 3 stars (1 star is awarded on completion) */
  starThresholds: [number, number];
  /** Memory grid size when applicable */
  memoryGridSize?: 3 | 4;
  /** Active pattern cell count */
  memoryCount?: number;
  /** Seconds to show memory pattern */
  memoryFlashSec?: number;
  /** Logic sub-mode */
  logicMix?: 'sequence' | 'odd' | 'both';
}

export interface MathPuzzle {
  kind: 'math';
  prompt: string;
  expression: string;
  options: string[];
  correctIndex: number;
}

export interface StroopColorItem {
  id: string;
  name: string;
  hex: string;
  shape: 'circle' | 'square' | 'diamond' | 'triangle';
}

export interface StroopPuzzle {
  kind: 'stroop';
  /** 'ink' = choose the ink color of the displayed word; 'word' = choose the meaning of the word */
  rule: 'ink' | 'word';
  wordText: string;
  wordInkHex: string;
  wordInkName: string;
  options: StroopColorItem[];
  correctIndex: number;
}

export interface MemoryPuzzle {
  kind: 'memory';
  gridSize: 3 | 4;
  patternIndices: number[];
  flashMs: number;
  prompt: string;
}

export interface LogicOption {
  label: string;
  symbol?: 'triangle' | 'square' | 'diamond' | 'hex' | 'circle' | 'star' | 'arrow';
  rotation?: number;
}

export interface LogicPuzzle {
  kind: 'logic';
  subType: 'sequence' | 'odd';
  prompt: string;
  /** For sequence puzzles */
  sequenceItems?: string[];
  textOptions?: string[];
  correctIndex: number;
  /** For odd-one-out grid puzzles */
  oddGridSize?: 3 | 4;
  oddCells?: {
    id: number;
    shape: 'triangle' | 'arrow' | 'hex' | 'diamond' | 'cross' | 'bar';
    rotation: number;
    hollow: boolean;
    count: number;
  }[];
  oddCorrectIndex?: number;
}

export interface ComparePuzzle {
  kind: 'compare';
  prompt: string;
  rightExpr: string;
  leftExpr: string;
  /** 0 = right is larger, 1 = equal, 2 = left is larger */
  correctIndex: 0 | 1 | 2;
}

export interface DirectionPuzzle {
  kind: 'direction';
  rule: 'same' | 'opposite';
  shownDirection: ArrowDirection;
  targetDirection: ArrowDirection;
  /** Index order inside [up, right, left, down] */
  options: ArrowDirection[];
  correctIndex: number;
  accentHex: string;
}

export type Puzzle =
  | MathPuzzle
  | StroopPuzzle
  | MemoryPuzzle
  | LogicPuzzle
  | ComparePuzzle
  | DirectionPuzzle;

export interface LevelProgress {
  stars: number;
  bestScore: number;
  bestAccuracy: number;
  completed: boolean;
}

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
}

export interface PlayerSave {
  unlockedLevel: number;
  levels: Record<number, LevelProgress>;
  endlessBestScore: number;
  endlessBestStreak: number;
  totalRoundsWon: number;
  totalCorrect: number;
  totalAnswered: number;
  streakBest: number;
  dailyStreak: number;
  lastPlayedDate: string | null;
  settings: GameSettings;
}

export interface RunSummary {
  levelId: number | 'endless';
  title: string;
  won: boolean;
  score: number;
  stars: number;
  accuracy: number;
  correctCount: number;
  totalCount: number;
  bestStreak: number;
  avgTimeSec: number;
  isNewBest: boolean;
  unlockedNextLevel: number | null;
}

export interface PlayerRank {
  title: string;
  minStars: number;
  nextStars: number | null;
  nextTitle: string | null;
}
