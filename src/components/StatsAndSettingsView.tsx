import { useState } from 'react';
import { Flame, RotateCcw, Smartphone, Star, Trophy, Vibrate, Volume2, VolumeX, ZapOff } from 'lucide-react';
import { getLevelById, getPlayerRank, LEVELS, WORLDS } from '../game/levels';
import { getTotalStars } from '../game/storage';
import type { GameSettings, PlayerSave } from '../game/types';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface StatsViewProps {
  save: PlayerSave;
}

export function StatsView({ save }: StatsViewProps) {
  const totalStars = getTotalStars(save);
  const completedCount = Object.values(save.levels).filter((l) => l.completed).length;
  const accuracy = save.totalAnswered > 0 ? Math.round((save.totalCorrect / save.totalAnswered) * 100) : 0;
  const rank = getPlayerRank(totalStars);
  const rankPct = rank.nextStars
    ? Math.min(100, Math.round(((totalStars - rank.minStars) / (rank.nextStars - rank.minStars)) * 100))
    : 100;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-24 pt-5 sm:px-6 lg:pb-12 lg:pt-8">
      <div className="flex flex-col gap-3 border-b border-white/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">السجل والإحصائيات</h1>
          <p className="mt-1.5 text-sm text-[#94A3B8]">تُحفظ جميع نتائجك ومراحل التقدم محليًا على جهازك.</p>
        </div>
        <div className="sm:text-left">
          <div className="text-xs text-[#94A3B8]">الرتبة الحالية</div>
          <div className="font-display text-lg font-extrabold text-[#FDE68A]">{rank.title}</div>
          <div className="mt-1 h-1.5 w-36 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#F59E0B] transition-all"
              style={{ width: `${Math.max(4, rankPct)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/8 bg-[#182235] p-5">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Star className="h-4 w-4 text-[#F59E0B]" />
            <span>النجوم</span>
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
            {totalStars}/{LEVELS.length * 3}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#182235] p-5">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Trophy className="h-4 w-4 text-[#38BDF8]" />
            <span>المكتملة</span>
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
            {completedCount}/{LEVELS.length}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#182235] p-5">
          <div className="text-xs text-[#94A3B8]">دقة الإجابات</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#34D399] tabular-nums">
            {save.totalAnswered > 0 ? `${accuracy}%` : '—'}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#182235] p-5">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Flame className="h-4 w-4 text-[#F59E0B]" />
            <span>الأيام المتتالية</span>
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">{save.dailyStreak}</div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-[#182235] p-6">
          <h2 className="font-display text-lg font-bold text-white">أرقام التحدي اللانهائي</h2>
          <div className="mt-4 flex items-end justify-between border-t border-white/8 pt-4">
            <div>
              <div className="text-xs text-[#94A3B8]">أعلى نتيجة</div>
              <div className="mt-1 font-mono text-3xl font-bold text-[#F59E0B] tabular-nums">
                {save.endlessBestScore}
              </div>
            </div>
            <div className="text-left">
              <div className="text-xs text-[#94A3B8]">أطول سلسلة</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#38BDF8] tabular-nums">
                ×{save.endlessBestStreak}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#182235] p-6">
          <h2 className="font-display text-lg font-bold text-white">تقدّم العوالم</h2>
          <div className="mt-4 space-y-3.5">
            {WORLDS.map((w) => {
              const lvls = w.levelIds.map((id) => getLevelById(id));
              const stars = lvls.reduce((acc, l) => acc + (save.levels[l.id]?.stars ?? 0), 0);
              const max = lvls.length * 3;
              const pct = Math.round((stars / max) * 100);
              return (
                <div key={w.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{w.title}</span>
                    <span className="font-mono text-[#94A3B8] tabular-nums">
                      {stars}/{max}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: w.accent }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

interface SettingsViewProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
}

export function SettingsView({ settings, onUpdateSettings, onResetProgress }: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key: keyof GameSettings) => {
    onUpdateSettings({ ...settings, [key]: !settings[key] });
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-5 sm:px-6 lg:pb-12 lg:pt-8">
      <div className="border-b border-white/8 pb-5">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">الإعدادات</h1>
        <p className="mt-1.5 text-sm text-[#94A3B8]">تحكم في الصوت والاهتزاز وتثبيت التطبيق على هاتفك.</p>
      </div>

      <div className="mt-6 divide-y divide-white/8 rounded-2xl border border-white/8 bg-[#182235]">
        <button
          type="button"
          onClick={() => toggle('soundEnabled')}
          className="flex min-h-[72px] w-full items-center justify-between gap-4 px-5 py-4 text-right hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            {settings.soundEnabled ? (
              <Volume2 className="h-5 w-5 text-[#38BDF8] shrink-0" />
            ) : (
              <VolumeX className="h-5 w-5 text-[#64748B] shrink-0" />
            )}
            <div>
              <div className="text-sm font-bold text-white">المؤثرات الصوتية</div>
              <div className="text-xs text-[#94A3B8]">نغمات تفاعلية عند الإجابة والسلاسل والفوز</div>
            </div>
          </div>
          <span
            className={`text-xs font-bold whitespace-nowrap ${
              settings.soundEnabled ? 'text-[#34D399]' : 'text-[#64748B]'
            }`}
          >
            {settings.soundEnabled ? 'مفعّل' : 'متوقف'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggle('hapticsEnabled')}
          className="flex min-h-[72px] w-full items-center justify-between gap-4 px-5 py-4 text-right hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <Vibrate className={`h-5 w-5 shrink-0 ${settings.hapticsEnabled ? 'text-[#F59E0B]' : 'text-[#64748B]'}`} />
            <div>
              <div className="text-sm font-bold text-white">الاهتزاز اللمسي (أندرويد)</div>
              <div className="text-xs text-[#94A3B8]">استجابة لمسية فورية عند النقر والأخطاء</div>
            </div>
          </div>
          <span
            className={`text-xs font-bold whitespace-nowrap ${
              settings.hapticsEnabled ? 'text-[#34D399]' : 'text-[#64748B]'
            }`}
          >
            {settings.hapticsEnabled ? 'مفعّل' : 'متوقف'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggle('reducedMotion')}
          className="flex min-h-[72px] w-full items-center justify-between gap-4 px-5 py-4 text-right hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <ZapOff className={`h-5 w-5 shrink-0 ${settings.reducedMotion ? 'text-[#38BDF8]' : 'text-[#64748B]'}`} />
            <div>
              <div className="text-sm font-bold text-white">تقليل الحركة</div>
              <div className="text-xs text-[#94A3B8]">إيقاف الاهتزاز البصري والانتقالات السريعة</div>
            </div>
          </div>
          <span
            className={`text-xs font-bold whitespace-nowrap ${
              settings.reducedMotion ? 'text-[#34D399]' : 'text-[#64748B]'
            }`}
          >
            {settings.reducedMotion ? 'مفعّل' : 'تلقائي'}
          </span>
        </button>
      </div>

      {/* Android Install Card */}
      <div className="mt-6 rounded-2xl border border-white/8 bg-[#182235] p-5">
        <div className="flex items-center gap-3">
          <Smartphone className="h-5 w-5 text-[#F59E0B] shrink-0" />
          <div>
            <h2 className="font-display text-base font-bold text-white">تثبيت اللعبة على أندرويد</h2>
            <p className="text-xs text-[#94A3B8]">أضف «نبض العقل» إلى الشاشة الرئيسية لتعمل بملء الشاشة ودون إنترنت.</p>
          </div>
        </div>
        <div className="mt-4">
          <PWAInstallButton variant="card" />
        </div>
      </div>

      {/* Reset Progress */}
      <div className="mt-6 rounded-2xl border border-white/8 bg-[#182235] p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold text-white">إعادة ضبط التقدم</div>
            <div className="text-xs text-[#94A3B8]">يمسح جميع النجوم والأرقام القياسية من هذا الجهاز.</div>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#FB7185]/35 px-4 text-xs font-bold text-[#FDA4AF] hover:bg-[#F43F5E]/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>مسح السجل</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] rounded-lg bg-[#F43F5E] px-3.5 text-xs font-bold text-white hover:bg-[#E11D48] whitespace-nowrap cursor-pointer"
              >
                تأكيد المسح
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-lg bg-white/10 px-3 text-xs font-medium text-[#CBD5E1] hover:bg-white/15 whitespace-nowrap cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Creator Info */}
      <div className="mt-6 rounded-2xl border border-white/8 bg-[#182235] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs text-[#94A3B8]">منشئ اللعبة</div>
            <div className="mt-0.5 font-display text-base font-bold text-white">Ahmed Habib</div>
          </div>
          <div className="text-xs text-[#94A3B8]">نبض العقل</div>
        </div>
      </div>
    </div>
  );
}
