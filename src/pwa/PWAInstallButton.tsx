import { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from './usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'card'
            ? 'tile-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-bold text-[#0E1420] shadow-[0_3px_0_#B45309] hover:bg-[#FBBF24] whitespace-nowrap shrink-0 cursor-pointer'
            : 'tile-press flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#182235] border border-white/15 px-3.5 py-2 text-xs font-bold text-[#FDE68A] hover:bg-[#1E2B42] whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>تثبيت على الهاتف</span>
      </button>
    );
  }

  // Helpful guide modal on iOS or browsers that haven't triggered beforeinstallprompt yet
  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          variant === 'card'
            ? 'tile-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#182235] px-5 py-3 text-sm font-bold text-[#F1F5F9] hover:bg-[#1E2B42] whitespace-nowrap shrink-0 cursor-pointer'
            : 'tile-press flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/12 bg-[#182235]/80 px-3 py-2 text-xs font-bold text-[#CBD5E1] hover:text-white whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Smartphone className="h-4 w-4 shrink-0 text-[#38BDF8]" />
        <span>تثبيت التطبيق</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-pop-in w-full max-w-sm rounded-2xl border border-white/10 bg-[#182235] p-6 text-right shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-lg font-bold text-white">تثبيت نبض العقل كتطبيق</h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/5 hover:text-white cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                <li>1. اضغط على زر المشاركة في شريط Safari.</li>
                <li>2. مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».</li>
                <li>3. اضغط «إضافة» لتشغيل اللعبة بملء الشاشة دون إنترنت.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                <li>1. افتح قائمة المتصفح (النقاط الثلاث أعلى الشاشة في Chrome على أندرويد).</li>
                <li>2. اختر «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».</li>
                <li>3. ستعمل اللعبة كتطبيق مستقل تمامًا حتى دون اتصال بالإنترنت.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 min-h-[44px] w-full rounded-xl bg-[#F59E0B] py-2.5 text-sm font-bold text-[#0E1420] hover:bg-[#FBBF24] cursor-pointer"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineNotice() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed top-14 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-[#F59E0B]/40 bg-[#182235] px-3.5 py-2 text-xs font-medium text-[#FDE68A] shadow-lg whitespace-nowrap">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>وضع عدم الاتصال — اللعب متاح بالكامل</span>
    </div>
  );
}
