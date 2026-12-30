import { useEffect, useState } from 'react';
import { BarChart3, Grid2x2, Home, Settings } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { GameArena } from './components/GameArena';
import { HomeView } from './components/HomeView';
import { LevelsView } from './components/LevelsView';
import { SettingsView, StatsView } from './components/StatsAndSettingsView';
import { getEndlessLevelConfig, getLevelById, LEVELS } from './game/levels';
import { unlockAudio } from './game/audio';
import { applyRunToSave, createDefaultSave, loadSave, persistSave } from './game/storage';
import type { AppScreen, GameSettings, PlayerSave, RunSummary } from './game/types';
import { OfflineNotice, PWAInstallButton } from './pwa/PWAInstallButton';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('HOME');
  const [save, setSave] = useState<PlayerSave>(() => loadSave());
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [isEndless, setIsEndless] = useState<boolean>(false);
  const [arenaKey, setArenaKey] = useState<number>(0);

  useEffect(() => {
    try {
      registerSW({
        immediate: true,
        onRegisterError() {
          // Ignore SW registration failures on restricted browsers/iframes
        },
      });
    } catch {
      // Ignore unsupported SW environments
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      if (mode === 'levels') {
        setScreen('LEVELS');
      } else if (mode === 'endless') {
        setIsEndless(true);
        setArenaKey((k) => k + 1);
        setScreen('PLAYING');
      } else if (mode === 'play') {
        const nextId = Math.min(save.unlockedLevel, LEVELS.length);
        setActiveLevelId(nextId);
        setIsEndless(false);
        setArenaKey((k) => k + 1);
        setScreen('PLAYING');
      }
      if (mode) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {
      // Ignore URL parsing errors
    }

    const handleFirstGesture = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true, once: true });
    window.addEventListener('touchstart', handleFirstGesture, { passive: true, once: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
    };
  }, []);

  useEffect(() => {
    persistSave(save);
  }, [save]);

  const handleStartLevel = (levelId: number) => {
    setActiveLevelId(levelId);
    setIsEndless(false);
    setArenaKey((k) => k + 1);
    setScreen('PLAYING');
    window.scrollTo({ top: 0 });
  };

  const handleStartEndless = () => {
    setIsEndless(true);
    setArenaKey((k) => k + 1);
    setScreen('PLAYING');
    window.scrollTo({ top: 0 });
  };

  const handleFinishRun = (summary: RunSummary) => {
    setSave((prev) => applyRunToSave(prev, summary, LEVELS.length));
  };

  const handleNextLevel = () => {
    const nextId = Math.min(LEVELS.length, activeLevelId + 1);
    handleStartLevel(nextId);
  };

  const handleUpdateSettings = (nextSettings: GameSettings) => {
    setSave((prev) => ({ ...prev, settings: nextSettings }));
  };

  const handleResetProgress = () => {
    setSave((prev) => ({
      ...createDefaultSave(),
      settings: prev.settings,
    }));
  };

  const activeLevelDef = isEndless ? getEndlessLevelConfig(1) : getLevelById(activeLevelId);
  const previousBestScore = isEndless
    ? save.endlessBestScore
    : save.levels[activeLevelId]?.bestScore ?? 0;

  const navItems: { id: Exclude<AppScreen, 'PLAYING'>; label: string; icon: typeof Home }[] = [
    { id: 'HOME', label: 'الرئيسية', icon: Home },
    { id: 'LEVELS', label: 'المراحل', icon: Grid2x2 },
    { id: 'STATS', label: 'السجل', icon: BarChart3 },
    { id: 'SETTINGS', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="min-h-dvh bg-[#0E1420] text-[#F1F5F9] flex flex-col">
      <OfflineNotice />

      {/* Clean Compact Top Header (52px) — hides extra chrome during active play */}
      <header className="safe-top sticky top-0 z-30 border-b border-white/8 bg-[#0E1420]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setScreen('HOME')}
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            نبض العقل
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#94A3B8]">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  screen === item.id
                    ? 'text-white border-b-2 border-[#F59E0B]'
                    : 'hover:text-white border-b-2 border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        {screen === 'HOME' && (
          <HomeView
            save={save}
            onStartLevel={handleStartLevel}
            onStartEndless={handleStartEndless}
            onOpenLevels={() => setScreen('LEVELS')}
          />
        )}

        {screen === 'LEVELS' && (
          <LevelsView
            save={save}
            onSelectLevel={handleStartLevel}
            onStartEndless={handleStartEndless}
          />
        )}

        {screen === 'STATS' && <StatsView save={save} />}

        {screen === 'SETTINGS' && (
          <SettingsView
            settings={save.settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}

        {screen === 'PLAYING' && (
          <GameArena
            key={arenaKey}
            level={activeLevelDef}
            isEndless={isEndless}
            previousBestScore={previousBestScore}
            maxLevelId={LEVELS.length}
            settings={save.settings}
            onFinishRun={handleFinishRun}
            onNextLevel={handleNextLevel}
            onExit={() => setScreen('LEVELS')}
          />
        )}
      </main>

      {screen !== 'PLAYING' && (
        <footer className="border-t border-white/6 px-4 pb-[calc(env(safe-area-inset-bottom,0px)+5rem)] pt-5 text-center text-xs text-[#64748B] lg:pb-6">
          <span>نبض العقل</span>
          <span className="mx-2 text-white/15" aria-hidden="true">·</span>
          <span>
            تطوير وتصميم <strong className="font-semibold text-[#94A3B8]">Ahmed Habib</strong>
          </span>
        </footer>
      )}

      {/* Mobile Bottom Tab Bar (56px) — hidden during active play for full-screen thumb focus */}
      {screen !== 'PLAYING' && (
        <nav
          aria-label="التنقل الرئيسي"
          className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#0E1420]/95 backdrop-blur-md lg:hidden"
        >
          <div className="grid h-14 grid-cols-4 items-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen(item.id)}
                  className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                    active ? 'text-[#F59E0B]' : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-[11px] font-bold leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
