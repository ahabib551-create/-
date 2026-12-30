import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Prevent silent white screens on mobile browsers
  }

  private handleReload = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => {})
        .finally(() => window.location.reload());
      return;
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-[#0E1420] px-6 text-center text-[#F1F5F9]" dir="rtl">
          <div className="max-w-sm rounded-2xl border border-white/10 bg-[#182235] p-6 shadow-xl">
            <h1 className="font-display text-xl font-bold text-white">تعذر تحميل اللعبة</h1>
            <p className="mt-2 text-sm text-[#94A3B8]">
              اضغط على إعادة التحميل لتحديث ملفات اللعبة ومسح الذاكرة المؤقتة.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#0E1420] hover:bg-[#FBBF24] cursor-pointer"
            >
              إعادة التحميل
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
