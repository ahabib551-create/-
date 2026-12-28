import { useState } from 'react';
import {
  Brain,
  Calculator,
  Check,
  Compass,
  Eye,
  Infinity as InfinityIcon,
  Lock,
  Palette,
  Play,
  Scale,
  Star,
  Zap,
} from 'lucide-react';
import { getLevelById, getPlayerRank, getRoundTimeLimit, LEVELS, MODE_LABELS, WORLDS } from '../game/levels';
import { getTotalStars } from '../game/storage';
import type { LevelDef, PlayerSave } from '../game/types';

interface LevelsViewProps {
  save: PlayerSave;
  onSelectLevel: (levelId: number) => void;
  onStartEndless: () => void;
}

const MODE_ICONS: Record<LevelDef['mode'], typeof Zap> = {
  math: Calculator,
  stroop: Palette,
  memory: Brain,
  logic: Eye,
  compare: Scale,
  direction: Compass,
  hybrid: Zap,
};

function DifficultyMeter({ tier, label, active }: { tier: number; label: string; active: boolean }) {
  const barColor =
    tier <= 1 ? '#38BDF8' : tier === 2 ? '#60A5FA' : tier === 3 ? '#F59E0B' : tier === 4 ? '#FB923C' : '#FB7185';
  return (
    <div className="flex items-center gap-1.5" aria-label={`الصعوبة: ${label}`}>
      <div className="flex items-end gap-[2px] h-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className="w-[3px] rounded-sm"
            style={{
              height: `${40 + i * 12}%`,
              backgroundColor: active && i <= tier ? barColor : 'rgba(255,255,255,0.14)',
            }}
          />
        ))}
      </div>
      <span className="text-[11px] font-medium text-[#94A3B8]">{label}</span>
    </div>
  );
}

export function LevelsView({ save, onSelectLevel, onStartEndless }: LevelsViewProps) {
  const currentLevelDef = getLevelById(Math.min(save.unlockedLevel, LEVELS.length));
  // Default to the player's current active world so 100 levels stay super fast & uncluttered on Android
  const [worldFilter, setWorldFilter] = useState<number | 'all'>(currentLevelDef.worldId);

  const totalStars = getTotalStars(save);
  const maxStars = LEVELS.length * 3;
  const completedCount = Object.values(save.levels).filter((l) => l.completed).length;
  const overallPercent = Math.round((completedCount / LEVELS.length) * 100);
  const nextLevelId = Math.min(save.unlockedLevel, LEVELS.length);
  const nextLevel = getLevelById(nextLevelId);
  const rank = getPlayerRank(totalStars);
  const rankProgressPct = rank.nextStars
    ? Math.min(100, Math.round(((totalStars - rank.minStars) / (rank.nextStars - rank.minStars)) * 100))
    : 100;

  const visibleWorlds = worldFilter === 'all' ? WORLDS : WORLDS.filter((w) => w.id === worldFilter);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-5 sm:px-6 lg:pb-12 lg:pt-8">
      {/* Page Title & Endless Button */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">اختيار المراحل والتقدم</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            {LEVELS.length} مرحلة متدرجة عبر {WORLDS.length} عوالم · 6 أنماط ذكاء وسرعة.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartEndless}
          className="tile-press flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/12 px-5 text-sm font-bold text-[#BAE6FD] hover:bg-[#38BDF8]/20 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <InfinityIcon className="h-4 w-4" />
          <span>التحدي اللانهائي</span>
        </button>
      </div>

      {/* Overall Progression Summary Panel */}
      <div className="mt-6 grid grid-cols-1 gap-5 rounded-3xl border border-white/10 bg-[#182235] p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-xs text-[#94A3B8]">رتبتك الحالية</span>
              <h2 className="mt-0.5 font-display text-xl font-extrabold text-white">{rank.title}</h2>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#CBD5E1] tabular-nums">
              <span className="flex items-center gap-1 font-mono font-bold text-[#F59E0B]">
                <Star className="h-4 w-4 fill-[#F59E0B]" />
                {totalStars}/{maxStars}
              </span>
              <span className="text-white/20" aria-hidden="true">·</span>
              <span>
                مكتمل <strong className="font-mono text-white">{completedCount}/{LEVELS.length}</strong> ({overallPercent}%)
              </span>
            </div>
          </div>

          {/* Progress Bar toward Next Rank */}
          <div className="mt-4">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0E1420]">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#F59E0B] to-[#38BDF8] transition-all duration-300"
                style={{ width: `${Math.max(completedCount > 0 ? 3 : 0, rankProgressPct)}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-[#94A3B8] tabular-nums">
              {rank.nextTitle && rank.nextStars !== null ? (
                <span>
                  المتبقي لرتبة <strong className="text-[#FDE68A]">{rank.nextTitle}</strong>:{' '}
                  {rank.nextStars - totalStars} نجمة
                </span>
              ) : (
                <span className="text-[#34D399] font-medium">وصلت إلى أعلى رتبة في اللعبة!</span>
              )}
              <span className="font-mono">{rankProgressPct}%</span>
            </div>
          </div>
        </div>

        {/* Direct Continue Action */}
        <div className="flex flex-col gap-2 border-t border-white/8 pt-4 lg:col-span-4 lg:border-t-0 lg:border-r lg:pt-0 lg:pr-6">
          <div className="text-xs text-[#94A3B8]">
            {completedCount === LEVELS.length ? 'أنهيت جميع المراحل' : `المرحلة المفتوحة التالية · ${nextLevel.difficultyLabel}`}
          </div>
          <div className="font-display text-base font-bold text-white truncate">
            {nextLevel.id}. {nextLevel.title}
          </div>
          <button
            type="button"
            onClick={() => onSelectLevel(nextLevel.id)}
            className="tile-press mt-1 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 text-sm font-extrabold text-[#0E1420] shadow-[0_3px_0_#B45309] hover:bg-[#FBBF24] whitespace-nowrap cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current shrink-0" />
            <span>{completedCount === LEVELS.length ? 'إعادة المرحلة 100' : `العب المرحلة ${nextLevel.id}`}</span>
          </button>
        </div>
      </div>

      {/* Scrollable World Selector Tabs (10 Worlds + All) */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
        {WORLDS.map((w) => {
          const wDone = w.levelIds.filter((id) => save.levels[id]?.completed).length;
          const wUnlocked = w.levelIds[0] <= save.unlockedLevel;
          const active = worldFilter === w.id;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setWorldFilter(w.id)}
              className={`min-h-[44px] rounded-xl px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-[#F59E0B] text-[#0E1420]'
                  : wUnlocked
                  ? 'border border-white/12 bg-[#182235] text-white hover:bg-[#1E2B42]'
                  : 'border border-white/8 bg-[#121A29] text-[#64748B] hover:text-[#94A3B8]'
              }`}
            >
              {!wUnlocked && <Lock className="h-3 w-3 shrink-0" />}
              <span>{`${w.id}. ${w.title}`}</span>
              <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-[#0E1420]/80' : 'opacity-70'}`}>
                {wDone}/{w.levelIds.length}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setWorldFilter('all')}
          className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            worldFilter === 'all'
              ? 'bg-white text-[#0E1420]'
              : 'border border-white/12 bg-[#182235] text-[#CBD5E1] hover:text-white'
          }`}
        >
          عرض الكل ({LEVELS.length})
        </button>
      </div>

      {/* Progressive Worlds Grid */}
      <div className="mt-6 space-y-10">
        {visibleWorlds.map((world) => {
          const levels = world.levelIds.map((id) => getLevelById(id));
          const worldStars = levels.reduce((sum, lvl) => sum + (save.levels[lvl.id]?.stars ?? 0), 0);
          const worldMaxStars = levels.length * 3;
          const worldCompleted = levels.filter((lvl) => save.levels[lvl.id]?.completed).length;
          const worldPct = Math.round((worldCompleted / levels.length) * 100);
          const worldUnlocked = levels[0].id <= save.unlockedLevel;

          return (
            <section key={world.id}>
              {/* World Header with Inline Progress Bar */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-xs text-[#94A3B8]">
                    <span>{`العالم ${world.id} (المراحل ${levels[0].id}–${levels[levels.length - 1].id})`}</span>
                    <span aria-hidden="true">·</span>
                    <span style={{ color: worldUnlocked ? world.accent : '#64748B' }} className="font-bold">
                      {world.difficultyLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{worldCompleted}/{levels.length} مكتملة</span>
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold text-white">{world.title}</h2>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">{world.subtitle}</p>
                </div>

                <div className="flex items-center gap-3 sm:min-w-[180px] sm:flex-col sm:items-end sm:gap-1.5">
                  <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-[#F59E0B] tabular-nums shrink-0">
                    <Star className="h-4 w-4 fill-[#F59E0B]" />
                    <span>
                      {worldStars}/{worldMaxStars}
                    </span>
                  </div>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10 sm:w-full">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${worldPct}%`, backgroundColor: world.accent }}
                    />
                  </div>
                </div>
              </div>

              {/* 10 Level Cards per World (2 cols mobile, 5 cols desktop) */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {levels.map((lvl) => {
                  const unlocked = lvl.id <= save.unlockedLevel;
                  const progress = save.levels[lvl.id];
                  const stars = progress?.stars ?? 0;
                  const completed = !!progress?.completed;
                  const ModeIcon = MODE_ICONS[lvl.mode];
                  const isCurrent = unlocked && !completed && lvl.id === save.unlockedLevel;
                  const endTime = getRoundTimeLimit(lvl, lvl.targetRounds - 1);

                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onSelectLevel(lvl.id)}
                      className={`tile-press flex min-h-[164px] flex-col justify-between rounded-2xl border p-3.5 text-right transition-colors ${
                        !unlocked
                          ? 'border-white/5 bg-[#121A29] opacity-60 cursor-not-allowed'
                          : isCurrent
                          ? 'border-[#F59E0B] bg-[#182235] shadow-[0_4px_0_#78350F] hover:bg-[#1E2B42] cursor-pointer'
                          : completed
                          ? 'border-[#10B981]/30 bg-[#182235] shadow-[0_3px_0_rgba(0,0,0,0.35)] hover:border-[#10B981]/60 hover:bg-[#1E2B42] cursor-pointer'
                          : 'border-white/10 bg-[#182235] shadow-[0_3px_0_rgba(0,0,0,0.3)] hover:border-white/20 hover:bg-[#1E2B42] cursor-pointer'
                      }`}
                    >
                      {/* Top Row: Number + Status/Stars */}
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex items-center gap-1">
                          <span className="font-mono text-lg font-bold text-white tabular-nums">
                            {String(lvl.id).padStart(2, '0')}
                          </span>
                          {completed && <Check className="h-3.5 w-3.5 text-[#34D399] stroke-[3]" aria-label="مكتملة" />}
                        </div>

                        {unlocked ? (
                          <div className="flex items-center gap-0.5" aria-label={`${stars} من 3 نجوم`}>
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-3 w-3 ${
                                  s <= stars ? 'fill-[#F59E0B] text-[#F59E0B]' : 'fill-transparent text-white/20'
                                }`}
                              />
                            ))}
                          </div>
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-[#64748B]" aria-label="مقفلة" />
                        )}
                      </div>

                      {/* Middle Row: Title + Mode + Difficulty Meter */}
                      <div className="my-2.5">
                        <div className="font-display text-xs sm:text-sm font-bold text-white leading-snug">
                          {lvl.title}
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-[#94A3B8]">
                          <ModeIcon
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: unlocked ? world.accent : '#64748B' }}
                          />
                          <span className="truncate">{MODE_LABELS[lvl.mode]}</span>
                        </div>
                        <div className="mt-2">
                          <DifficultyMeter tier={lvl.tier} label={lvl.difficultyLabel} active={unlocked} />
                        </div>
                      </div>

                      {/* Bottom Row: Time Ramp & Record or Unlock Hint */}
                      <div className="flex items-center justify-between gap-1.5 border-t border-white/8 pt-2 text-[10px] sm:text-[11px] tabular-nums">
                        {unlocked ? (
                          <>
                            <span className="text-[#94A3B8]">
                              {lvl.timePerRound}←{endTime}ث
                            </span>
                            {progress?.bestScore ? (
                              <span className="font-mono font-bold text-[#FDE68A]">{progress.bestScore}</span>
                            ) : isCurrent ? (
                              <span className="font-bold text-[#F59E0B]">ابدأ</span>
                            ) : (
                              <span className="text-[#64748B]">{lvl.targetRounds}ج</span>
                            )}
                          </>
                        ) : (
                          <span className="text-[#64748B] truncate">أكمل {lvl.id - 1}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
