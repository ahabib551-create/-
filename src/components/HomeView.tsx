import { Brain, Calculator, Eye, Flame, Infinity as InfinityIcon, Palette, Play, Star } from 'lucide-react';
import { getLevelById, getPlayerRank, LEVELS, MODE_LABELS, WORLDS } from '../game/levels';
import { getTotalStars } from '../game/storage';
import type { PlayerSave } from '../game/types';

interface HomeViewProps {
  save: PlayerSave;
  onStartLevel: (levelId: number) => void;
  onStartEndless: () => void;
  onOpenLevels: () => void;
}

const SKILLS = [
  { icon: Calculator, title: 'حساب خاطف', desc: 'عمليات رقمية وأرقام مفقودة تحت ضغط الوقت' },
  { icon: Palette, title: 'فخ الألوان', desc: 'تبديل ذهني فوري بين لون الخط ومعنى الكلمة' },
  { icon: Brain, title: 'ذاكرة النمط', desc: 'التقاط مواقع المربعات المضيئة وإعادة تشكيلها' },
  { icon: Eye, title: 'منطق وملاحظة', desc: 'متواليات عددية واكتشاف الشكل المختلف بسرعة' },
];

export function HomeView({ save, onStartLevel, onStartEndless, onOpenLevels }: HomeViewProps) {
  const nextLevelId = Math.min(save.unlockedLevel, LEVELS.length);
  const nextLevel = getLevelById(nextLevelId);
  const totalStars = getTotalStars(save);
  const maxStars = LEVELS.length * 3;
  const rank = getPlayerRank(totalStars);
  const accuracy = save.totalAnswered > 0 ? Math.round((save.totalCorrect / save.totalAnswered) * 100) : 0;
  const hasPlayed = save.totalAnswered > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:pb-12 lg:pt-8">
      {/* Asymmetric 2-Column Hero Split on Desktop, Vertical Stack on Mobile */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#182235] p-6 sm:p-8 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#94A3B8]">
              <span>{LEVELS.length} مرحلة متدرجة</span>
              <span aria-hidden="true">·</span>
              <span>{WORLDS.length} عوالم</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FDE68A]">{rank.title}</span>
            </div>

            <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.2] text-white [text-wrap:balance]">
              اختبر ذكاءك وسرعة بديهتك في كل نبضة
            </h1>

            <p className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              مراحل مصممة للهاتف تمزج بين الحساب السريع، فخ الألوان، ذاكرة النمط، والملاحظة الدقيقة. كل قرار أسرع يرفع نقاطك ويضاعف سلسلتك.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => onStartLevel(nextLevelId)}
              className="tile-press flex min-h-[54px] flex-1 items-center justify-center gap-2.5 rounded-2xl bg-[#F59E0B] px-6 text-base font-extrabold text-[#0E1420] shadow-[0_4px_0_#B45309] hover:bg-[#FBBF24] whitespace-nowrap cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current shrink-0" />
              <span>{hasPlayed ? `تابع المرحلة ${nextLevelId}` : 'ابدأ المرحلة 1'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLevels}
              className="tile-press flex min-h-[54px] items-center justify-center rounded-2xl border border-white/15 bg-[#0E1420]/60 px-6 text-sm font-bold text-white hover:bg-[#0E1420] whitespace-nowrap cursor-pointer"
            >
              جميع المراحل
            </button>
          </div>

          <div className="mt-4 text-xs text-[#94A3B8]">
            المرحلة القادمة: <span className="font-bold text-[#FDE68A]">{nextLevel.title}</span>
            <span className="mx-2 text-white/20" aria-hidden="true">·</span>
            <span>{MODE_LABELS[nextLevel.mode]}</span>
          </div>
        </div>

        {/* Hero Visual Artwork */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0E1420] lg:col-span-6 min-h-[220px] sm:min-h-[280px]">
          <img
            src="/src/assets/images/hero_mind_arena_1798453293748.jpg"
            alt="منحوتة هندسية تمثل ألغاز الذكاء والسرعة في لعبة نبض العقل"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1420]/90 via-[#0E1420]/20 to-transparent" />
          <div className="absolute bottom-0 right-0 left-0 flex items-end justify-between p-5 sm:p-6">
            <div>
              <div className="text-xs font-medium text-[#FDE68A]">التحدي اللانهائي</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">صمود وسرعة بلا سقف</div>
            </div>
            <button
              type="button"
              onClick={onStartEndless}
              className="tile-press flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 bg-[#0E1420]/80 px-4 text-xs font-bold text-white backdrop-blur-md hover:bg-[#182235] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <InfinityIcon className="h-4 w-4 text-[#38BDF8]" />
              <span>العب الآن</span>
            </button>
          </div>
        </div>
      </div>

      {/* Clean Full-Width Stats Row */}
      <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-white/8 bg-[#182235]/60 p-5 sm:grid-cols-4">
        <div className="flex flex-col">
          <span className="text-xs text-[#94A3B8]">النجوم المكتسبة</span>
          <div className="mt-1.5 flex items-center gap-1.5 font-mono text-2xl font-bold text-white tabular-nums">
            <Star className="h-5 w-5 fill-[#F59E0B] text-[#F59E0B]" />
            <span>
              {totalStars}/{maxStars}
            </span>
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-[#94A3B8]">المراحل المفتوحة</span>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[#38BDF8] tabular-nums">
            {save.unlockedLevel}/{LEVELS.length}
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-[#94A3B8]">نسبة الدقة</span>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[#34D399] tabular-nums">
            {hasPlayed ? `${accuracy}%` : '—'}
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-[#94A3B8]">أطول سلسلة صحيحة</span>
          <div className="mt-1.5 flex items-center gap-1.5 font-mono text-2xl font-bold text-[#F59E0B] tabular-nums">
            <Flame className="h-5 w-5 text-[#F59E0B]" />
            <span>×{save.streakBest}</span>
          </div>
        </div>
      </div>

      {/* Four Cognitive Modes Section */}
      <div className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-white">أربعة أنماط داخل كل عالم</h2>
          <span className="text-xs text-[#94A3B8]">تتدرج من السهل إلى الخاطف</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map((skill) => {
            const Icon = skill.icon;
            return (
              <div
                key={skill.title}
                className="flex flex-col rounded-2xl border border-white/8 bg-[#182235] p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E1420] text-[#38BDF8]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-white">{skill.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">{skill.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
