import {
  BookOpen,
  Globe,
  Info,
  Smartphone,
  Vibrate,
} from 'lucide-react';
import { useI18n, LANGS, type Lang } from '@/lib/i18n';
import { haptic } from '@/lib/telegram';

type Props = {
  onRepeatTutorial: () => void;
};

export default function SettingsScreen({ onRepeatTutorial }: Props) {
  const { lang, setLang, t, settings, updateSettings } = useI18n();
  const toggleHaptics = () => {
    if (!settings.haptics) haptic('medium');
    updateSettings({ haptics: !settings.haptics });
  };

  const handleRepeatTutorial = () => {
    haptic('medium');
    onRepeatTutorial();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-50">{t('settings.title')}</h2>
      </div>

      <div className="card p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Globe size={16} className="text-sky-400" /> {t('settings.language')}
        </div>
        <div className="space-y-2">
          {LANGS.map((l) => {
            const isActive = lang === l.code;
            return (
              <button
                key={l.code}
                onClick={() => {
                  haptic('light');
                  setLang(l.code as Lang);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all active:scale-[0.98] ${
                  isActive
                    ? 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30'
                    : 'bg-slate-900/40 text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="text-xl">{l.flag}</span>
                  {l.label}
                </span>
                {isActive && <span className="h-2 w-2 rounded-full bg-amber-400" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Vibrate size={16} className="text-amber-400" /> {t('settings.haptics')}
        </div>
        <button
          onClick={toggleHaptics}
          className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all active:scale-[0.98] ${
            settings.haptics
              ? 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/30'
              : 'bg-slate-900/40 text-slate-400'
          }`}
        >
          <span className="flex items-center gap-2">
            <Smartphone size={14} className="opacity-60" />
            {settings.haptics ? t('settings.hapticsOn') : t('settings.hapticsOff')}
          </span>
          <span className={`relative h-6 w-11 rounded-full transition-colors ${settings.haptics ? 'bg-amber-400' : 'bg-slate-600'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${settings.haptics ? 'left-[22px]' : 'left-0.5'}`} />
          </span>
        </button>
      </div>

      <div className="card p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
          <BookOpen size={16} className="text-sky-400" /> {t('settings.repeatTutorial')}
        </div>
        <button onClick={handleRepeatTutorial} className="btn-secondary flex w-full items-center justify-center gap-2 py-3 text-sm">
          <BookOpen size={15} /> {t('settings.repeatTutorialBtn')}
        </button>
      </div>

      <div className="card p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Info size={16} className="text-sky-400" /> {t('settings.about')}
        </div>
        <p className="text-sm leading-relaxed text-slate-400">{t('settings.aboutText')}</p>
        <div className="mt-3 text-xs text-slate-500">
          {t('settings.version')} 1.0.0
        </div>
      </div>
    </div>
  );
}
