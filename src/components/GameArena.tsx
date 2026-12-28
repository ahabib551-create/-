import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Brain,
  Calculator,
  Check,
  Compass,
  Equal,
  Eye,
  Heart,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Star,
  Type,
  X,
  Zap,
} from 'lucide-react';
import {
  playCorrect,
  playGameOver,
  playMemoryTile,
  playTap,
  playUrgentTick,
  playVictory,
  playWrong,
  triggerHaptic,
} from '../game/audio';
import { getEndlessLevelConfig, getRoundTimeLimit, MODE_DESCRIPTIONS, MODE_LABELS } from '../game/levels';
import { generatePuzzle } from '../game/puzzleGenerator';
import type {
  ArrowDirection,
  GameSettings,
  LevelDef,
  Puzzle,
  PuzzleKind,
  RoundState,
  RunSummary,
} from '../game/types';
import { ShapeIcon } from './ShapeIcon';

interface GameArenaProps {
  level: LevelDef;
  isEndless: boolean;
  previousBestScore: number;
  maxLevelId: number;
  settings: GameSettings;
  onFinishRun: (summary: RunSummary) => void;
  onNextLevel: () => void;
  onExit: () => void;
}

const PUZZLE_META: Record<PuzzleKind, { label: string; icon: typeof Calculator }> = {
  math: { label: 'حساب خاطف', icon: Calculator },
  stroop: { label: 'فخ الألوان', icon: Palette },
  memory: { label: 'ذاكرة النمط', icon: Brain },
  logic: { label: 'منطق وملاحظة', icon: Eye },
  compare: { label: 'المقارنة الخاطفة', icon: Scale },
  direction: { label: 'الأسهم الخاطفة', icon: Compass },
};

const DIR_ROTATION: Record<ArrowDirection, number> = {
  up: 0,
  right: 90,
  down: 180,
  left: 270,
};

const DIR_LABEL: Record<ArrowDirection, string> = {
  up: 'أعلى',
  right: 'يمين',
  left: 'يسار',
  down: 'أسفل',
};

export function GameArena({
  level,
  isEndless,
  previousBestScore,
  maxLevelId,
  settings,
  onFinishRun,
  onNextLevel,
  onExit,
}: GameArenaProps) {
  const [roundState, setRoundState] = useState<RoundState>('READY');
  const [roundIndex, setRoundIndex] = useState(0);
  const [lives, setLives] = useState(level.maxLives);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [totalTimeUsedMs, setTotalTimeUsedMs] = useState(0);

  const [activeConfig, setActiveConfig] = useState<LevelDef>(level);
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState(level.timePerRound * 1000);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    points: number;
    label: string;
    key: number;
  } | null>(null);
  const [summary, setSummary] = useState<RunSummary | null>(null);

  const lastKindRef = useRef<PuzzleKind | undefined>(undefined);
  const lastTickSecRef = useRef<number>(999);
  const timerRef = useRef<number | null>(null);
  const advanceRef = useRef<number | null>(null);
  const flashRef = useRef<number | null>(null);
  const roundStartRef = useRef<number>(0);
  const finishedReportedRef = useRef<boolean>(false);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (advanceRef.current !== null) {
      window.clearTimeout(advanceRef.current);
      advanceRef.current = null;
    }
    if (flashRef.current !== null) {
      window.clearTimeout(flashRef.current);
      flashRef.current = null;
    }
  }, []);

  const concludeRun = useCallback(
    (
      won: boolean,
      finalScore: number,
      finalCorrect: number,
      finalTotal: number,
      finalBestStreak: number,
      finalTimeUsedMs: number
    ) => {
      clearTimers();
      const accuracy = finalTotal > 0 ? Math.round((finalCorrect / finalTotal) * 100) : 0;
      const avgTimeSec = finalTotal > 0 ? Number((finalTimeUsedMs / finalTotal / 1000).toFixed(1)) : 0;
      let stars = 0;
      if (won && !isEndless) {
        stars = 1;
        if (finalScore >= level.starThresholds[0]) stars = 2;
        if (finalScore >= level.starThresholds[1]) stars = 3;
      }

      const runSummary: RunSummary = {
        levelId: isEndless ? 'endless' : level.id,
        title: isEndless ? 'التحدي اللانهائي' : `المرحلة ${level.id}: ${level.title}`,
        won,
        score: finalScore,
        stars,
        accuracy,
        correctCount: finalCorrect,
        totalCount: finalTotal,
        bestStreak: finalBestStreak,
        avgTimeSec,
        isNewBest: finalScore > previousBestScore && (won || isEndless),
        unlockedNextLevel: !isEndless && won && level.id < maxLevelId ? level.id + 1 : null,
      };

      setSummary(runSummary);
      setRoundState(won ? 'VICTORY' : 'GAME_OVER');

      if (!finishedReportedRef.current) {
        finishedReportedRef.current = true;
        onFinishRun(runSummary);
      }

      if (won) {
        playVictory(settings.soundEnabled);
        triggerHaptic([25, 45, 70], settings.hapticsEnabled);
      } else {
        playGameOver(settings.soundEnabled);
        triggerHaptic([60, 40, 60], settings.hapticsEnabled);
      }
    },
    [clearTimers, isEndless, level, maxLevelId, onFinishRun, previousBestScore, settings]
  );

  const launchRound = useCallback(
    (nextRoundIdx: number) => {
      clearTimers();
      const baseCfg = isEndless ? getEndlessLevelConfig(nextRoundIdx + 1) : level;
      const roundLimit = isEndless ? baseCfg.timePerRound : getRoundTimeLimit(level, nextRoundIdx);
      const cfg = { ...baseCfg, timePerRound: roundLimit };
      const nextPuzzle = generatePuzzle(cfg, lastKindRef.current);
      lastKindRef.current = nextPuzzle.kind;
      lastTickSecRef.current = 999;

      setActiveConfig(cfg);
      setPuzzle(nextPuzzle);
      setRoundIndex(nextRoundIdx);
      setSelectedIndices([]);
      setWrongIndex(null);
      setFeedback(null);
      setTimeLeftMs(roundLimit * 1000);

      if (nextPuzzle.kind === 'memory') {
        setRoundState('MEMORIZING');
        flashRef.current = window.setTimeout(() => {
          roundStartRef.current = performance.now();
          setRoundState('ANSWERING');
        }, nextPuzzle.flashMs);
      } else {
        roundStartRef.current = performance.now();
        setRoundState('ANSWERING');
      }
    },
    [clearTimers, isEndless, level]
  );

  const startFreshRun = useCallback(() => {
    clearTimers();
    finishedReportedRef.current = false;
    lastKindRef.current = undefined;
    setLives(level.maxLives);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setTotalAnswered(0);
    setTotalTimeUsedMs(0);
    setSummary(null);
    launchRound(0);
  }, [clearTimers, launchRound, level.maxLives]);

  // Countdown loop during ANSWERING
  useEffect(() => {
    if (roundState !== 'ANSWERING') {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    let lastFrame = performance.now();
    timerRef.current = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastFrame;
      lastFrame = now;

      setTimeLeftMs((prev) => {
        const next = Math.max(0, prev - delta);
        const sec = Math.ceil(next / 1000);
        if (sec <= 3 && sec >= 1 && sec !== lastTickSecRef.current) {
          lastTickSecRef.current = sec;
          playUrgentTick(settings.soundEnabled);
        }
        return next;
      });
    }, 50);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [roundState, settings.soundEnabled]);

  const handleRoundOutcome = useCallback(
    (isCorrect: boolean, reason?: 'timeout' | 'wrong') => {
      if (roundState !== 'ANSWERING') return;
      clearTimers();

      const elapsed = Math.min(activeConfig.timePerRound * 1000, performance.now() - roundStartRef.current);
      const timeRatio = Math.max(0, timeLeftMs / (activeConfig.timePerRound * 1000));

      const newTotal = totalAnswered + 1;
      const newTimeUsed = totalTimeUsedMs + elapsed;
      setTotalAnswered(newTotal);
      setTotalTimeUsedMs(newTimeUsed);

      if (isCorrect) {
        const nextStreak = streak + 1;
        const nextBestStreak = Math.max(bestStreak, nextStreak);
        const nextCorrect = correctCount + 1;
        const speedBonus = Math.round(timeRatio * 80);
        const comboBonus = Math.min(60, (nextStreak - 1) * 15);
        const points = 100 + speedBonus + comboBonus;
        const nextScore = score + points;

        setScore(nextScore);
        setStreak(nextStreak);
        setBestStreak(nextBestStreak);
        setCorrectCount(nextCorrect);
        setFeedback({
          correct: true,
          points,
          label: nextStreak >= 3 ? `ممتاز! سلسلة ×${nextStreak}` : 'صحيح!',
          key: Date.now(),
        });
        setRoundState('FEEDBACK');
        playCorrect(nextStreak, settings.soundEnabled);
        triggerHaptic(18, settings.hapticsEnabled);

        const finishedLevel = !isEndless && roundIndex + 1 >= level.targetRounds;
        advanceRef.current = window.setTimeout(() => {
          if (finishedLevel) {
            concludeRun(true, nextScore, nextCorrect, newTotal, nextBestStreak, newTimeUsed);
          } else {
            launchRound(roundIndex + 1);
          }
        }, 480);
      } else {
        const nextLives = lives - 1;
        setLives(nextLives);
        setStreak(0);
        setFeedback({
          correct: false,
          points: 0,
          label: reason === 'timeout' ? 'انتهى الوقت!' : 'إجابة خاطئة',
          key: Date.now(),
        });
        setRoundState('FEEDBACK');
        playWrong(settings.soundEnabled);
        triggerHaptic([45, 30, 45], settings.hapticsEnabled);

        const outOfLives = nextLives <= 0;
        const finishedLevel = !isEndless && roundIndex + 1 >= level.targetRounds;

        advanceRef.current = window.setTimeout(() => {
          if (outOfLives) {
            concludeRun(false, score, correctCount, newTotal, bestStreak, newTimeUsed);
          } else if (finishedLevel) {
            concludeRun(true, score, correctCount, newTotal, bestStreak, newTimeUsed);
          } else {
            launchRound(roundIndex + 1);
          }
        }, 680);
      }
    },
    [
      activeConfig.timePerRound,
      bestStreak,
      clearTimers,
      concludeRun,
      correctCount,
      isEndless,
      launchRound,
      level.targetRounds,
      lives,
      roundIndex,
      roundState,
      score,
      settings.hapticsEnabled,
      settings.soundEnabled,
      streak,
      timeLeftMs,
      totalAnswered,
      totalTimeUsedMs,
    ]
  );

  // Trigger timeout outcome cleanly
  useEffect(() => {
    if (roundState === 'ANSWERING' && timeLeftMs <= 0) {
      handleRoundOutcome(false, 'timeout');
    }
  }, [handleRoundOutcome, roundState, timeLeftMs]);

  // Cleanup on unmount
  useEffect(() => clearTimers, [clearTimers]);

  const handleChoice = useCallback(
    (choiceIndex: number) => {
      if (roundState !== 'ANSWERING' || !puzzle) return;
      if (puzzle.kind === 'memory') return;

      const isCorrect =
        puzzle.kind === 'logic' && puzzle.subType === 'odd'
          ? choiceIndex === puzzle.oddCorrectIndex
          : choiceIndex === puzzle.correctIndex;

      if (isCorrect) {
        setSelectedIndices([choiceIndex]);
      } else {
        setWrongIndex(choiceIndex);
      }
      handleRoundOutcome(isCorrect, 'wrong');
    },
    [handleRoundOutcome, puzzle, roundState]
  );

  const handleMemoryTileTap = useCallback(
    (cellIndex: number) => {
      if (roundState !== 'ANSWERING' || !puzzle || puzzle.kind !== 'memory') return;
      if (selectedIndices.includes(cellIndex)) return;

      if (!puzzle.patternIndices.includes(cellIndex)) {
        setWrongIndex(cellIndex);
        handleRoundOutcome(false, 'wrong');
        return;
      }

      const nextSelected = [...selectedIndices, cellIndex];
      setSelectedIndices(nextSelected);
      playMemoryTile(nextSelected.length - 1, settings.soundEnabled);
      triggerHaptic(12, settings.hapticsEnabled);

      if (nextSelected.length === puzzle.patternIndices.length) {
        handleRoundOutcome(true);
      }
    },
    [handleRoundOutcome, puzzle, roundState, selectedIndices, settings.hapticsEnabled, settings.soundEnabled]
  );

  // Keyboard shortcuts for desktop play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (roundState === 'ANSWERING') {
          setRoundState('PAUSED');
        } else if (roundState === 'PAUSED') {
          roundStartRef.current = performance.now() - (activeConfig.timePerRound * 1000 - timeLeftMs);
          setRoundState('ANSWERING');
        }
        return;
      }
      if (roundState !== 'ANSWERING' || !puzzle || puzzle.kind === 'memory') return;
      if (puzzle.kind === 'logic' && puzzle.subType === 'odd') return;
      if (puzzle.kind === 'direction') {
        const keyMap: Record<string, ArrowDirection> = {
          ArrowUp: 'up',
          ArrowRight: 'right',
          ArrowLeft: 'left',
          ArrowDown: 'down',
        };
        const dir = keyMap[e.key];
        if (dir) {
          e.preventDefault();
          const dirIdx = puzzle.options.indexOf(dir);
          if (dirIdx !== -1) {
            playTap(settings.soundEnabled);
            handleChoice(dirIdx);
          }
          return;
        }
      }
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1 && !(puzzle.kind === 'compare' && idx > 2)) {
        e.preventDefault();
        playTap(settings.soundEnabled);
        handleChoice(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeConfig.timePerRound, handleChoice, puzzle, roundState, settings.soundEnabled, timeLeftMs]);

  const timePercent = Math.max(0, Math.min(100, (timeLeftMs / (activeConfig.timePerRound * 1000)) * 100));
  const timerUrgent = timeLeftMs <= 3000 && roundState === 'ANSWERING';
  const currentMeta = puzzle ? PUZZLE_META[puzzle.kind] : null;
  const CurrentIcon = currentMeta?.icon ?? Zap;

  // Ready / Pre-level Briefing Screen
  if (roundState === 'READY') {
    const ModeIcon = level.mode === 'hybrid' ? Zap : PUZZLE_META[level.mode].icon;
    return (
      <div className="mx-auto flex min-h-[calc(100vh-112px)] w-full max-w-lg flex-col justify-center px-4 py-8">
        <div className="animate-pop-in rounded-3xl border border-white/10 bg-[#182235] p-6 sm:p-8 shadow-xl">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onExit}
              className="flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#94A3B8] hover:text-white cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>رجوع</span>
            </button>
            <div className="flex items-center gap-2 text-xs text-[#94A3B8] tabular-nums">
              <span>{isEndless ? 'وضع لا نهائي' : `المرحلة ${level.id}`}</span>
              <span aria-hidden="true">·</span>
              <span>{level.difficultyLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{MODE_LABELS[level.mode]}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]">
              <ModeIcon className="h-8 w-8" />
            </div>
            <h1 className="mt-5 font-display text-2xl sm:text-3xl font-extrabold text-white">
              {isEndless ? 'التحدي اللانهائي' : level.title}
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#94A3B8]">
              {MODE_DESCRIPTIONS[level.mode]}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-3 divide-x divide-x-reverse divide-white/8 border-y border-white/8 py-4 text-center">
            <div>
              <div className="font-mono text-lg font-bold text-white tabular-nums">
                {isEndless ? '∞' : level.targetRounds}
              </div>
              <div className="mt-0.5 text-xs text-[#94A3B8]">جولة</div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold text-[#38BDF8] tabular-nums">
                {isEndless
                  ? `${level.timePerRound} ث`
                  : `${level.timePerRound}←${getRoundTimeLimit(level, level.targetRounds - 1)}`}
              </div>
              <div className="mt-0.5 text-xs text-[#94A3B8]">الزمن (يتسارع)</div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold text-[#FB7185] tabular-nums">
                {level.maxLives}
              </div>
              <div className="mt-0.5 text-xs text-[#94A3B8]">محاولات</div>
            </div>
          </div>

          {!isEndless && (
            <div className="mt-4 flex items-center justify-between text-xs text-[#94A3B8] tabular-nums">
              <span>هدف النجمتين: {level.starThresholds[0]}</span>
              <span>هدف ٣ نجوم: {level.starThresholds[1]}</span>
            </div>
          )}

          <button
            type="button"
            onClick={startFreshRun}
            className="tile-press mt-7 flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#F59E0B] text-base font-extrabold text-[#0E1420] shadow-[0_4px_0_#B45309] hover:bg-[#FBBF24] cursor-pointer"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>ابدأ الآن</span>
          </button>
        </div>
      </div>
    );
  }

  // Victory / Game Over Screen
  if ((roundState === 'VICTORY' || roundState === 'GAME_OVER') && summary) {
    const isWin = summary.won;
    return (
      <div className="mx-auto flex min-h-[calc(100vh-112px)] w-full max-w-lg flex-col justify-center px-4 py-8">
        <div className="animate-pop-in rounded-3xl border border-white/10 bg-[#182235] p-6 sm:p-8 shadow-2xl text-center">
          <div className="text-xs font-medium text-[#94A3B8]">{summary.title}</div>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
            {isWin ? 'أداء رائع!' : 'انتهت المحاولات'}
          </h2>

          {!isEndless && isWin && (
            <div className="mt-5 flex items-center justify-center gap-3">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`h-10 w-10 transition-transform ${
                    idx <= summary.stars
                      ? 'fill-[#F59E0B] text-[#F59E0B] scale-110'
                      : 'fill-white/5 text-white/15'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="mt-6">
            <div className="font-mono text-5xl font-bold tracking-tight text-white tabular-nums">
              {summary.score}
            </div>
            <div className="mt-1.5 text-xs text-[#94A3B8]">
              {summary.isNewBest ? 'رقم قياسي جديد!' : `أفضل نتيجة: ${Math.max(previousBestScore, summary.score)}`}
            </div>

            {!isEndless && isWin && summary.stars < 3 && (() => {
              const target = summary.stars === 1 ? level.starThresholds[0] : level.starThresholds[1];
              const pct = Math.min(100, Math.round((summary.score / target) * 100));
              const remaining = Math.max(0, target - summary.score);
              return (
                <div className="mx-auto mt-4 max-w-xs text-right">
                  <div className="flex items-center justify-between text-[11px] text-[#94A3B8] tabular-nums">
                    <span>التقدّم للنجمة {summary.stars + 1}</span>
                    <span>متبقٍ {remaining} نقطة</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#F59E0B] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="mt-6 grid grid-cols-3 divide-x divide-x-reverse divide-white/8 border-y border-white/8 py-4">
            <div>
              <div className="font-mono text-lg font-bold text-[#34D399] tabular-nums">{summary.accuracy}%</div>
              <div className="mt-0.5 text-xs text-[#94A3B8]">الدقة</div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold text-[#F59E0B] tabular-nums">×{summary.bestStreak}</div>
              <div className="mt-0.5 text-xs text-[#94A3B8]">أطول سلسلة</div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold text-[#38BDF8] tabular-nums">{summary.avgTimeSec} ث</div>
              <div className="mt-0.5 text-xs text-[#94A3B8]">متوسط السرعة</div>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3">
            {summary.unlockedNextLevel && (
              <button
                type="button"
                onClick={onNextLevel}
                className="tile-press flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] text-base font-extrabold text-[#0E1420] shadow-[0_4px_0_#B45309] hover:bg-[#FBBF24] cursor-pointer"
              >
                <span>المرحلة التالية</span>
                <ArrowRight className="h-5 w-5 rotate-180" />
              </button>
            )}

            <button
              type="button"
              onClick={startFreshRun}
              className={`tile-press flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold cursor-pointer ${
                summary.unlockedNextLevel
                  ? 'border border-white/15 bg-[#0E1420]/60 text-white hover:bg-[#0E1420]'
                  : 'bg-[#F59E0B] text-[#0E1420] shadow-[0_4px_0_#B45309] hover:bg-[#FBBF24]'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة المحاولة</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className="min-h-[44px] w-full rounded-xl text-sm font-medium text-[#94A3B8] hover:text-white cursor-pointer"
            >
              العودة إلى المراحل
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active Playing View
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-52px-env(safe-area-inset-top,0px))] w-full max-w-2xl flex-col px-4 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] pt-3">
      {/* Compact Arena HUD */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (roundState === 'ANSWERING') {
              setRoundState('PAUSED');
            } else {
              onExit();
            }
          }}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#182235] text-[#CBD5E1] hover:text-white cursor-pointer shrink-0"
          aria-label="إيقاف مؤقت"
        >
          <Pause className="h-5 w-5" />
        </button>

        <div className="flex flex-1 items-center justify-center gap-3 text-sm">
          <span className="font-mono font-bold text-white tabular-nums">
            {isEndless ? `جولة ${roundIndex + 1}` : `${roundIndex + 1}/${level.targetRounds}`}
          </span>
          <span className="text-white/20" aria-hidden="true">·</span>
          <span className="font-mono font-bold text-[#F59E0B] tabular-nums">{score}</span>
          {streak >= 2 && (
            <>
              <span className="text-white/20" aria-hidden="true">·</span>
              <span className="font-mono font-bold text-[#34D399] tabular-nums">×{streak}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0" aria-label={`المحاولات المتبقية: ${lives}`}>
          {Array.from({ length: level.maxLives }).map((_, i) => (
            <Heart
              key={i}
              className={`h-5 w-5 transition-all ${
                i < lives ? 'fill-[#FB7185] text-[#FB7185]' : 'fill-transparent text-white/15'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Timer Bar */}
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full origin-right transition-colors duration-150 ${
            roundState === 'MEMORIZING'
              ? 'bg-[#F59E0B]'
              : timerUrgent
              ? 'bg-[#F43F5E]'
              : 'bg-[#38BDF8]'
          }`}
          style={{
            transform: `scaleX(${roundState === 'MEMORIZING' ? 1 : timePercent / 100})`,
            transitionProperty: 'transform, background-color',
            transitionDuration: '60ms, 150ms',
          }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-[#94A3B8]">
        <div className="flex items-center gap-1.5">
          <CurrentIcon className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>{currentMeta?.label}</span>
          <span className="text-white/20" aria-hidden="true">·</span>
          <span>{activeConfig.difficultyLabel}</span>
          {roundIndex > 0 && activeConfig.timePerRound < level.timePerRound && (
            <>
              <span className="text-white/20" aria-hidden="true">·</span>
              <span className="font-mono text-[#FDE68A] tabular-nums">حد {activeConfig.timePerRound} ث</span>
            </>
          )}
        </div>
        <span className={`font-mono font-semibold tabular-nums ${timerUrgent ? 'text-[#FB7185]' : 'text-[#CBD5E1]'}`}>
          {roundState === 'MEMORIZING' ? 'احفظ!' : `${(timeLeftMs / 1000).toFixed(1)} ث`}
        </span>
      </div>

      {/* Main Interactive Puzzle Stage */}
      <div className="relative mt-4 flex flex-1 flex-col justify-between">
        {/* Floating Feedback Toast */}
        {feedback && roundState === 'FEEDBACK' && (
          <div
            key={feedback.key}
            className={`animate-float-up pointer-events-none absolute top-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-xl px-4 py-1.5 text-sm font-extrabold shadow-lg whitespace-nowrap ${
              feedback.correct
                ? 'bg-[#10B981] text-[#042F2E]'
                : 'bg-[#F43F5E] text-white'
            }`}
          >
            {feedback.correct ? <Check className="h-4 w-4 stroke-[3]" /> : <X className="h-4 w-4 stroke-[3]" />}
            <span>{feedback.label}</span>
            {feedback.points > 0 && <span className="font-mono tabular-nums">+{feedback.points}</span>}
          </div>
        )}

        {puzzle && (
          <div
            key={roundIndex}
            className={`flex flex-1 flex-col justify-between gap-5 ${
              roundState === 'FEEDBACK' && feedback && !feedback.correct && !settings.reducedMotion
                ? 'animate-shake'
                : !settings.reducedMotion
                ? 'animate-pop-in'
                : ''
            }`}
          >
            {/* MATH PUZZLE */}
            {puzzle.kind === 'math' && (
              <>
                <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#182235] px-5 py-10 text-center">
                  <p className="text-sm font-medium text-[#94A3B8]">{puzzle.prompt}</p>
                  <div
                    dir="ltr"
                    className="mt-5 font-mono text-4xl sm:text-5xl font-bold tracking-tight text-white tabular-nums"
                  >
                    {puzzle.expression.replace('؟', '?')}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {puzzle.options.map((opt, idx) => {
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        className={`tile-press flex min-h-[76px] items-center justify-center gap-2 rounded-2xl border font-mono text-2xl sm:text-3xl font-bold tabular-nums cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-[#6EE7B7] shadow-[0_4px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-[#FDA4AF] shadow-[0_4px_0_#9F1239]'
                            : 'border-white/12 bg-[#1D2A42] text-white shadow-[0_4px_0_#090E18] hover:bg-[#243452]'
                        }`}
                      >
                        <span>{opt}</span>
                        {isCorrectReveal && <Check className="h-6 w-6 shrink-0" />}
                        {isPickedWrong && <X className="h-6 w-6 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* STROOP COLOR-SWITCHING PUZZLE */}
            {puzzle.kind === 'stroop' && (
              <>
                <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#182235] px-5 py-10 text-center">
                  <div
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
                      puzzle.rule === 'ink'
                        ? 'border-[#F59E0B]/40 bg-[#F59E0B]/12 text-[#FDE68A]'
                        : 'border-[#38BDF8]/40 bg-[#38BDF8]/12 text-[#BAE6FD]'
                    }`}
                  >
                    {puzzle.rule === 'ink' ? <Palette className="h-4 w-4" /> : <Type className="h-4 w-4" />}
                    <span>{puzzle.rule === 'ink' ? 'اختر لون الخط' : 'اختر معنى الكلمة'}</span>
                  </div>

                  <div
                    className="mt-7 font-display text-5xl sm:text-6xl font-extrabold tracking-tight"
                    style={{ color: puzzle.wordInkHex }}
                  >
                    {puzzle.wordText}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {puzzle.options.map((opt, idx) => {
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.correctIndex;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        className={`tile-press flex min-h-[74px] items-center justify-center gap-2.5 rounded-2xl border px-3 text-lg font-extrabold cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-white shadow-[0_4px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-white shadow-[0_4px_0_#9F1239]'
                            : 'border-white/12 bg-[#1D2A42] text-white shadow-[0_4px_0_#090E18] hover:bg-[#243452]'
                        }`}
                      >
                        <ShapeIcon shape={opt.shape} color={opt.hex} size={22} />
                        <span>{opt.name}</span>
                        {isCorrectReveal && <Check className="h-5 w-5 text-[#34D399]" />}
                        {isPickedWrong && <X className="h-5 w-5 text-[#FB7185]" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* MEMORY PATTERN GRID */}
            {puzzle.kind === 'memory' && (
              <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#182235] p-5 sm:p-8">
                <p className="text-sm font-bold text-[#CBD5E1]">
                  {roundState === 'MEMORIZING'
                    ? puzzle.prompt
                    : `اختر المربعات (${selectedIndices.length}/${puzzle.patternIndices.length})`}
                </p>

                <div
                  className="mt-6 grid w-full max-w-[320px] gap-3"
                  style={{ gridTemplateColumns: `repeat(${puzzle.gridSize}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: puzzle.gridSize * puzzle.gridSize }).map((_, idx) => {
                    const isTarget = puzzle.patternIndices.includes(idx);
                    const isLitPreview = roundState === 'MEMORIZING' && isTarget;
                    const isPicked = selectedIndices.includes(idx);
                    const isWrong = wrongIndex === idx;
                    const isMissedReveal = roundState === 'FEEDBACK' && isTarget && !isPicked;

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleMemoryTileTap(idx)}
                        aria-label={`مربع ${idx + 1}`}
                        className={`tile-press aspect-square rounded-2xl border flex items-center justify-center cursor-pointer ${
                          isLitPreview
                            ? 'border-[#FDE68A] bg-[#F59E0B] shadow-[0_4px_0_#B45309]'
                            : isPicked
                            ? 'border-[#34D399] bg-[#10B981] text-[#042F2E] shadow-[0_4px_0_#047857]'
                            : isWrong
                            ? 'border-[#FB7185] bg-[#F43F5E] text-white shadow-[0_4px_0_#9F1239]'
                            : isMissedReveal
                            ? 'border-[#F59E0B]/70 bg-[#F59E0B]/25 text-[#FDE68A]'
                            : 'border-white/10 bg-[#0E1420]/70 shadow-[0_3px_0_rgba(0,0,0,0.4)] hover:bg-[#1E2B42]'
                        }`}
                      >
                        {isPicked && <Check className="h-6 w-6 stroke-[3]" />}
                        {isWrong && <X className="h-6 w-6 stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* LOGIC — SEQUENCE PUZZLE */}
            {puzzle.kind === 'logic' && puzzle.subType === 'sequence' && puzzle.sequenceItems && puzzle.textOptions && (
              <>
                <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#182235] px-4 py-10 text-center">
                  <p className="text-sm font-medium text-[#94A3B8]">{puzzle.prompt}</p>
                  <div dir="ltr" className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    {puzzle.sequenceItems.map((item, i) => {
                      const isMissing = item === '؟';
                      return (
                        <div
                          key={i}
                          className={`flex h-14 min-w-[54px] items-center justify-center rounded-xl border px-3 font-mono text-2xl font-bold tabular-nums ${
                            isMissing
                              ? 'border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FDE68A]'
                              : 'border-white/10 bg-[#0E1420]/70 text-white'
                          }`}
                        >
                          {isMissing ? '?' : item}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {puzzle.textOptions.map((opt, idx) => {
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        className={`tile-press flex min-h-[74px] items-center justify-center gap-2 rounded-2xl border font-mono text-2xl sm:text-3xl font-bold tabular-nums cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-[#6EE7B7] shadow-[0_4px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-[#FDA4AF] shadow-[0_4px_0_#9F1239]'
                            : 'border-white/12 bg-[#1D2A42] text-white shadow-[0_4px_0_#090E18] hover:bg-[#243452]'
                        }`}
                      >
                        <span>{opt}</span>
                        {isCorrectReveal && <Check className="h-5 w-5" />}
                        {isPickedWrong && <X className="h-5 w-5" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* LOGIC — ODD ONE OUT GRID */}
            {puzzle.kind === 'logic' && puzzle.subType === 'odd' && puzzle.oddCells && puzzle.oddGridSize && (
              <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#182235] p-5 sm:p-7">
                <p className="text-sm font-bold text-[#CBD5E1]">{puzzle.prompt}</p>
                <div
                  className="mt-6 grid w-full max-w-[336px] gap-3"
                  style={{ gridTemplateColumns: `repeat(${puzzle.oddGridSize}, minmax(0, 1fr))` }}
                >
                  {puzzle.oddCells.map((cell, idx) => {
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.oddCorrectIndex;
                    return (
                      <button
                        key={cell.id}
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        aria-label={`شكل ${idx + 1}`}
                        className={`tile-press flex aspect-square items-center justify-center rounded-2xl border cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-[#34D399] shadow-[0_3px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-[#FB7185] shadow-[0_3px_0_#9F1239]'
                            : 'border-white/10 bg-[#0E1420]/70 text-[#38BDF8] shadow-[0_3px_0_rgba(0,0,0,0.4)] hover:bg-[#1E2B42]'
                        }`}
                      >
                        <ShapeIcon
                          shape={cell.shape}
                          rotation={cell.rotation}
                          hollow={cell.hollow}
                          size={puzzle.oddGridSize === 4 ? 30 : 38}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* COMPARE PUZZLE */}
            {puzzle.kind === 'compare' && (
              <>
                <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#182235] px-4 py-10 text-center">
                  <p className="text-sm font-bold text-[#CBD5E1]">{puzzle.prompt}</p>
                  <div className="mt-7 grid w-full max-w-md grid-cols-2 gap-3.5 sm:gap-4">
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#38BDF8]/30 bg-[#0E1420]/80 px-3 py-6">
                      <span className="text-[11px] font-medium text-[#38BDF8]">اليمين</span>
                      <span dir="ltr" className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                        {puzzle.rightExpr}
                      </span>
                    </div>
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#F59E0B]/30 bg-[#0E1420]/80 px-3 py-6">
                      <span className="text-[11px] font-medium text-[#F59E0B]">اليسار</span>
                      <span dir="ltr" className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                        {puzzle.leftExpr}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { idx: 0, label: 'اليمين أكبر', icon: ArrowRight },
                    { idx: 1, label: 'متساويان', icon: Equal },
                    { idx: 2, label: 'اليسار أكبر', icon: ArrowLeft },
                  ].map(({ idx, label, icon: BtnIcon }) => {
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        className={`tile-press flex min-h-[78px] flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 text-xs sm:text-sm font-extrabold cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-[#6EE7B7] shadow-[0_4px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-[#FDA4AF] shadow-[0_4px_0_#9F1239]'
                            : 'border-white/12 bg-[#1D2A42] text-white shadow-[0_4px_0_#090E18] hover:bg-[#243452]'
                        }`}
                      >
                        {isCorrectReveal ? (
                          <Check className="h-6 w-6" />
                        ) : isPickedWrong ? (
                          <X className="h-6 w-6" />
                        ) : (
                          <BtnIcon className="h-5 w-5 text-[#38BDF8]" />
                        )}
                        <span className="whitespace-nowrap">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* DIRECTION REFLEX PUZZLE */}
            {puzzle.kind === 'direction' && (
              <>
                <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#182235] px-5 py-8 text-center">
                  <div
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
                      puzzle.rule === 'same'
                        ? 'border-[#34D399]/40 bg-[#34D399]/12 text-[#6EE7B7]'
                        : 'border-[#FB7185]/40 bg-[#FB7185]/12 text-[#FDA4AF]'
                    }`}
                  >
                    <Compass className="h-4 w-4" />
                    <span>{puzzle.rule === 'same' ? 'نفس الاتجاه' : 'عكس الاتجاه'}</span>
                  </div>

                  <div className="mt-6 flex h-28 w-28 items-center justify-center rounded-3xl border border-white/10 bg-[#0E1420]/80 shadow-inner">
                    <ShapeIcon
                      shape="arrow"
                      rotation={DIR_ROTATION[puzzle.shownDirection]}
                      color={puzzle.accentHex}
                      size={68}
                    />
                  </div>
                </div>

                {/* Tactile 4-way D-Pad tailored for Android thumbs */}
                <div className="mx-auto grid w-full max-w-[280px] grid-cols-3 gap-2.5">
                  <div />
                  {(() => {
                    const idx = puzzle.options.indexOf('up');
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.correctIndex;
                    return (
                      <button
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        aria-label={DIR_LABEL.up}
                        className={`tile-press flex h-[64px] items-center justify-center rounded-2xl border cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-[#6EE7B7] shadow-[0_4px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-[#FDA4AF] shadow-[0_4px_0_#9F1239]'
                            : 'border-white/12 bg-[#1D2A42] text-white shadow-[0_4px_0_#090E18] hover:bg-[#243452]'
                        }`}
                      >
                        <ArrowUp className="h-7 w-7 stroke-[2.5]" />
                      </button>
                    );
                  })()}
                  <div />

                  {(() => {
                    const idx = puzzle.options.indexOf('right');
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.correctIndex;
                    return (
                      <button
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        aria-label={DIR_LABEL.right}
                        className={`tile-press flex h-[64px] items-center justify-center rounded-2xl border cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-[#6EE7B7] shadow-[0_4px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-[#FDA4AF] shadow-[0_4px_0_#9F1239]'
                            : 'border-white/12 bg-[#1D2A42] text-white shadow-[0_4px_0_#090E18] hover:bg-[#243452]'
                        }`}
                      >
                        <ArrowRight className="h-7 w-7 stroke-[2.5]" />
                      </button>
                    );
                  })()}
                  <div className="flex h-[64px] items-center justify-center rounded-2xl border border-white/5 bg-[#0E1420]/40">
                    <Compass className="h-5 w-5 text-white/20" />
                  </div>
                  {(() => {
                    const idx = puzzle.options.indexOf('left');
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.correctIndex;
                    return (
                      <button
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        aria-label={DIR_LABEL.left}
                        className={`tile-press flex h-[64px] items-center justify-center rounded-2xl border cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-[#6EE7B7] shadow-[0_4px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-[#FDA4AF] shadow-[0_4px_0_#9F1239]'
                            : 'border-white/12 bg-[#1D2A42] text-white shadow-[0_4px_0_#090E18] hover:bg-[#243452]'
                        }`}
                      >
                        <ArrowLeft className="h-7 w-7 stroke-[2.5]" />
                      </button>
                    );
                  })()}

                  <div />
                  {(() => {
                    const idx = puzzle.options.indexOf('down');
                    const isPickedWrong = wrongIndex === idx;
                    const isCorrectReveal = roundState === 'FEEDBACK' && idx === puzzle.correctIndex;
                    return (
                      <button
                        type="button"
                        disabled={roundState !== 'ANSWERING'}
                        onClick={() => handleChoice(idx)}
                        aria-label={DIR_LABEL.down}
                        className={`tile-press flex h-[64px] items-center justify-center rounded-2xl border cursor-pointer ${
                          isCorrectReveal
                            ? 'border-[#34D399] bg-[#10B981]/20 text-[#6EE7B7] shadow-[0_4px_0_#047857]'
                            : isPickedWrong
                            ? 'border-[#FB7185] bg-[#F43F5E]/20 text-[#FDA4AF] shadow-[0_4px_0_#9F1239]'
                            : 'border-white/12 bg-[#1D2A42] text-white shadow-[0_4px_0_#090E18] hover:bg-[#243452]'
                        }`}
                      >
                        <ArrowDown className="h-7 w-7 stroke-[2.5]" />
                      </button>
                    );
                  })()}
                  <div />
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Pause Overlay */}
      {roundState === 'PAUSED' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-pop-in w-full max-w-xs rounded-3xl border border-white/10 bg-[#182235] p-6 text-center shadow-2xl">
            <h3 className="font-display text-2xl font-extrabold text-white">إيقاف مؤقت</h3>
            <p className="mt-1 text-xs text-[#94A3B8]">
              {isEndless ? 'التحدي اللانهائي' : `المرحلة ${level.id}: ${level.title}`}
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  roundStartRef.current = performance.now() - (activeConfig.timePerRound * 1000 - timeLeftMs);
                  setRoundState('ANSWERING');
                }}
                className="tile-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] text-sm font-extrabold text-[#0E1420] hover:bg-[#FBBF24] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>متابعة اللعب</span>
              </button>
              <button
                type="button"
                onClick={startFreshRun}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#0E1420]/60 text-sm font-bold text-white hover:bg-[#0E1420] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>إعادة المرحلة</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[44px] w-full rounded-xl text-sm font-medium text-[#94A3B8] hover:text-white cursor-pointer"
              >
                خروج إلى القائمة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
