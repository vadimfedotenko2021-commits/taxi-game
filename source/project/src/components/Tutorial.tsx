import { useState } from 'react';
import {
  X, ChevronRight, ChevronLeft, Gauge, Car, ShoppingBag, Wrench, Trophy, Crown, Sparkles,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { haptic } from '@/lib/telegram';

type Props = {
  onClose: () => void;
};

const ICONS = [
  <Sparkles size={48} />,
  <Gauge size={48} />,
  <Car size={48} />,
  <ShoppingBag size={48} />,
  <Wrench size={48} />,
  <Trophy size={48} />,
];

const TINTS = [
  'text-amber-300',
  'text-sky-300',
  'text-orange-300',
  'text-yellow-300',
  'text-emerald-300',
  'text-violet-300',
];

export default function Tutorial({ onClose }: Props) {
  const { t } = useI18n();
  const [step, setStep] = useState(0);

  const steps = [1, 2, 3, 4, 5, 6];
  const total = steps.length;
  const isLast = step === total - 1;

  const next = () => {
    haptic('light');
    if (isLast) {
      onClose();
    } else {
      setStep((s) => s + 1);
    }
  };

  const back = () => {
    haptic('light');
    setStep((s) => Math.max(0, s - 1));
  };

  const skip = () => {
    haptic('light');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 backdrop-blur-md">
      {/* Progress dots */}
      <div className="flex items-center justify-between px-5 pt-6">
        <div className="flex gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-6 bg-amber-400' : i < step ? 'w-1.5 bg-amber-400/50' : 'w-1.5 bg-slate-700'
              }`}
            />
          ))}
        </div>
        <button onClick={skip} className="text-sm font-medium text-slate-400 hover:text-slate-200">
          {t('tutorial.skip')}
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div
          key={step}
          className={`animate-pop mb-8 flex h-28 w-28 items-center justify-center rounded-3xl bg-slate-800/60 ring-1 ring-slate-700/50 ${TINTS[step]}`}
        >
          {ICONS[step]}
        </div>

        <h2 className="mb-4 text-2xl font-bold text-slate-50">
          {t(`tutorial.step${step + 1}Title`)}
        </h2>
        <p className="max-w-sm text-base leading-relaxed text-slate-400">
          {t(`tutorial.step${step + 1}Desc`)}
        </p>
      </div>

      {/* Bottom controls */}
      <div className="px-6 pb-10 pt-4">
        <div className="flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              onClick={back}
              className="btn-secondary flex items-center gap-1 px-4 py-3 text-sm"
            >
              <ChevronLeft size={16} /> {t('tutorial.back')}
            </button>
          ) : (
            <div className="w-24" />
          )}

          {isLast && (
            <div className="flex items-center gap-1 text-xs text-amber-300/70">
              <Crown size={14} /> {t('orders.vip')}
            </div>
          )}

          <button
            onClick={next}
            className="btn-primary flex items-center gap-1 px-6 py-3 text-sm"
          >
            {isLast ? t('tutorial.start') : t('tutorial.next')}
            {!isLast && <ChevronRight size={16} />}
            {isLast && <Sparkles size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}
