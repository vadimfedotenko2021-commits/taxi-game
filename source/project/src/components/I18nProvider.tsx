import { useState, useCallback, useMemo } from 'react';
import {
  I18nContext,
  loadSettings,
  saveSettings,
  translate,
  type Lang,
  type GameSettings,
} from '@/lib/i18n';

type Props = {
  children: React.ReactNode;
};

export default function I18nProvider({ children }: Props) {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const setLang = useCallback((lang: Lang) => {
    setSettings((prev) => {
      const next = { ...prev, lang };
      saveSettings(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const t = useCallback((key: string) => translate(settings.lang, key), [settings.lang]);

  const value = useMemo(
    () => ({ lang: settings.lang, setLang, t, settings, updateSettings }),
    [settings, setLang, t, updateSettings]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
