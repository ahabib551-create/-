import {
  ArrowLeft,
  Brain,
  Calculator,
  Eye,
  Flame,
  Infinity as InfinityIcon,
  Palette,
  Play,
  ShieldCheck,
  Smartphone,
  Star,
} from 'lucide-react';
import appEmblemImg from '../assets/images/app_icon_emblem_1798453293128.jpg';
import heroArenaImg from '../assets/images/hero_mind_arena_1798453293748.jpg';
import { getLevelById, getPlayerRank, LEVELS, MODE_LABELS, WORLDS } from '../game/levels';
import { getTotalStars } from '../game/storage';
import type { PlayerSave } from '../game/types';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { usePWAInstall } from '../pwa/usePWAInstall';

interface HomeViewProps {
  save: PlayerSave;
  onStartLevel: (levelId: number) => void;
  onStartEndless: () => void;
  onOpenLevels: () => void;
}

const SKILLS = [
  {
    icon: Calculator,
    title: 'حساب خاطف',
    desc: 'عمليات رقمية وأرقام مفقودة تحت ضغط الوقت',
    accent: '#38BDF8',
    surface: 'rgba(56,189,248,0.12)',
    sampleLevelId: 1,
  },
  {
    icon: Palette,
    title: 'فخ الألوان',
    desc: 'تبديل ذهني فوري بين لون الخط ومعنى الكلمة',
    accent: '#FB7185',
    surface: 'rgba(251,113,133,0.12)',
    sampleLevelId: 2,
  },
  {
    icon: Brain,
    title: 'ذاكرة النمط',
    desc: 'التقاط مواقع المربعات المضيئة وإعادة تشكيلها',
    accent: '#F59E0B',
    surface: 'rgba(245,158,11,0.12)',
    sampleLevelId: 3,
  },
  {
    icon: Eye,
    title: 'منطق وملاحظة',
    desc: 'متواليات عددية واكتشاف الشكل المختلف بسرعة',
    accent: '#34D399',
    surface: 'rgba(52,211,153,0.12)',
    sampleLevelId: 4,
  },
];

export function HomeView({ save, onStartLevel, onStartEndless, onOpenLevels }: HomeViewProps) {
  const { isInstalled } = usePWAInstall();
  const nextLevelId = Math.min(save.unlockedLevel, LEVELS.length);
  const nextLevel = getLevelById(nextLevelId);
  const totalStars = getTotalStars(save);
  const maxStars = LEVELS.length * 3;
  const completedCount = Object.values(save.levels).filter((l) => l.completed).length;
  const overallPct = Math.round((completedCount / LEVELS.length) * 100);
  const rank = getPlayerRank(totalStars);
  const accuracy = save.totalAnswered > 0 ? Math.round((save.totalCorrect / save.totalAnswered) * 100) : 0;
  const hasPlayed = save.totalAnswered > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 sm:px-6 lg:pb-12 lg:pt-8">
      {/* Asymmetric 2-Column Hero Split on Desktop, Rich Card Stack on Mobile */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#182235] via-[#151F31] to-[#111927] p-6 sm:p-8 lg:col-span-6 shadow-xl">
          {/* Subtle architectural warm glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(circle, #F59E0B 0%, transparent 70%)' }}
          />

          <div className="relative">
            {/* Emblem + Metadata */}
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 overflow-hidden rounded-2xl border border-[#F59E0B]/30 bg-[#0E1420] shadow-md shrink-0">
                <img
                  src={appEmblemImg}
                  alt="شعار لعبة نبض العقل"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <div className="font-display text-sm font-extrabold text-white">نبض العقل</div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#94A3B8]">
                  <span>{LEVELS.length} مرحلة</span>
                  <span aria-hidden="true">·</span>
                  <span>{WORLDS.length} عوالم</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#FDE68A]">{rank.title}</span>
                </div>
              </div>
            </div>

            <h1 className="mt-6 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.2] text-white [text-wrap:balance]">
              اختبر ذكاءك وسرعة بديهتك في كل نبضة
            </h1>

            <p className="mt-3.5 max-w-md text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              مراحل مصممة للهاتف تمزج بين الحساب السريع، فخ الألوان، ذاكرة النمط، والملاحظة الدقيقة. كل قرار أسرع يضاعف نقاطك.
            </p>
          </div>

          <div className="relative mt-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
                className="tile-press flex min-h-[54px] items-center justify-center rounded-2xl border border-white/15 bg-[#0E1420]/70 px-6 text-sm font-bold text-white hover:bg-[#0E1420] whitespace-nowrap cursor-pointer"
              >
                جميع المراحل
              </button>
            </div>

            {/* Compact progress bar to next stage */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-[#94A3B8] tabular-nums">
                <span>
                  القادمة: <strong className="text-[#FDE68A]">{nextLevel.title}</strong> ({MODE_LABELS[nextLevel.mode]})
                </span>
                <span className="font-mono">{overallPct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#F59E0B] to-[#38BDF8] transition-all"
                  style={{ width: `${Math.max(hasPlayed ? 5 : 0, overallPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Hero Visual Artwork */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0E1420] lg:col-span-6 min-h-[240px] sm:min-h-[300px] shadow-xl">
          <img
            src={heroArenaImg}
            alt="منحوتة هندسية تمثل ألغاز الذكاء والسرعة في لعبة نبض العقل"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1420]/95 via-[#0E1420]/25 to-transparent" />
          <div className="absolute bottom-0 right-0 left-0 flex items-end justify-between gap-4 p-5 sm:p-6">
            <div>
              <div className="text-xs font-medium text-[#38BDF8]">وضع السرعة المفتوحة</div>
              <div className="mt-0.5 font-display text-xl font-extrabold text-white">التحدي اللانهائي</div>
              <div className="mt-0.5 text-xs text-[#CBD5E1] tabular-nums">
                {save.endlessBestScore > 0 ? `أعلى نتيجة: ${save.endlessBestScore}` : 'جولات تتسارع دون سقف'}
              </div>
            </div>
            <button
              type="button"
              onClick={onStartEndless}
              className="tile-press flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-[#0E1420]/85 px-4 text-xs font-bold text-white backdrop-blur-md hover:bg-[#182235] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <InfinityIcon className="h-4 w-4 text-[#38BDF8]" />
              <span>العب الآن</span>
            </button>
          </div>
        </div>
      </div>

      {/* Clean Full-Width Stats Row */}
      <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-[#182235]/80 p-5 sm:grid-cols-4">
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

      {/* Android Install Showcase Banner (hidden automatically when installed) */}
      {!isInstalled && (
        <div className="mt-6 flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-[#F59E0B]/25 bg-gradient-to-l from-[#182235] to-[#1A202E] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B] shrink-0">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">جاهزة للتنصيب على أندرويد</h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
                  <span>تعمل دون إنترنت</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>شاشة كاملة</span>
                <span aria-hidden="true">·</span>
                <span>اختصارات سريعة</span>
              </div>
            </div>
          </div>

          <div className="sm:w-52 shrink-0">
            <PWAInstallButton variant="card" />
          </div>
        </div>
      )}

      {/* Four Interactive Cognitive Modes Grid */}
      <div className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-white">أربعة أنماط ذكاء وسرعة</h2>
          <span className="text-xs text-[#94A3B8]">اختر أي نمط لتجربته فورًا</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map((skill) => {
            const Icon = skill.icon;
            const unlocked = skill.sampleLevelId <= save.unlockedLevel;
            return (
              <button
                key={skill.title}
                type="button"
                onClick={() => (unlocked ? onStartLevel(skill.sampleLevelId) : onOpenLevels())}
                className="tile-press group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#182235] p-5 text-right shadow-[0_3px_0_rgba(0,0,0,0.3)] hover:border-white/20 hover:bg-[#1D2A42] cursor-pointer"
              >
                <div>
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ backgroundColor: skill.surface, color: skill.accent }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-white">{skill.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">{skill.desc}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/6 pt-3 text-xs font-bold">
                  <span style={{ color: skill.accent }}>
                    {unlocked ? `المرحلة ${skill.sampleLevelId}` : 'استعرض المراحل'}
                  </span>
                  <ArrowLeft className="h-4 w-4 text-[#64748B] transition-transform group-hover:-translate-x-1 group-hover:text-white" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
