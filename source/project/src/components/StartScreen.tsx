import { Car, ChevronRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { haptic } from '@/lib/telegram';

type Props = {
  onStart: () => void;
};

export default function StartScreen({ onStart }: Props) {
  const { t } = useI18n();

  const handleStart = () => {
    haptic('light');
    onStart();
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 px-6 text-center">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-amber-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-sky-500/15 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center gap-6 animate-fade-in">
        {/* Logo / icon */}
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-amber-400/15 ring-1 ring-amber-400/30 animate-pop">
          <Car size={56} className="text-amber-300" />
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-50">{t('start.title')}</h1>
          <p className="text-base text-amber-300/90">{t('start.subtitle')}</p>
        </div>

        {/* Tagline */}
        <p className="max-w-xs text-sm leading-relaxed text-slate-400">{t('start.tagline')}</p>

        {/* Start button */}
        <button
          onClick={handleStart}
          className="btn-primary mt-2 flex items-center gap-2 px-10 py-4 text-base animate-pulse-glow"
        >
          {t('start.button')}
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
