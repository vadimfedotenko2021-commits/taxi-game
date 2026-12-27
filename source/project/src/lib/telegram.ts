// Minimal Telegram WebApp SDK typings + accessor.
// The SDK is injected by Telegram via a script tag in index.html.

type TelegramHapticType = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
type TelegramHapticStyle = 'error' | 'success' | 'warning';

interface TelegramMainButton {
  text: string;
  show: () => void;
  hide: () => void;
  enable: () => void;
  disable: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
  setText: (text: string) => void;
}

interface TelegramBackButton {
  show: () => void;
  hide: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
}

interface TelegramHapticFeedback {
  impactOccurred: (type: TelegramHapticType) => void;
  notificationOccurred: (type: TelegramHapticStyle) => void;
  selectionChanged: () => void;
}

interface TelegramWebApp {
  initData: string;
  initDataUnsafe: {
    user?: {
      id: number;
      first_name?: string;
      last_name?: string;
      username?: string;
      language_code?: string;
    };
  };
  version: string;
  colorScheme: 'light' | 'dark';
  themeParams: Record<string, string>;
  MainButton: TelegramMainButton;
  BackButton: TelegramBackButton;
  HapticFeedback: TelegramHapticFeedback;
  ready: () => void;
  expand: () => void;
  close: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  onEvent: (event: string, cb: () => void) => void;
  offEvent: (event: string, cb: () => void) => void;
}

declare global {
  interface Window {
    Telegram?: { WebApp: TelegramWebApp };
  }
}

export const tg = (): TelegramWebApp | null => {
  if (typeof window === 'undefined') return null;
  return window.Telegram?.WebApp ?? null;
};

export type TgUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
};

export const getTgUser = (): TgUser | null => {
  const webApp = tg();
  const user = webApp?.initDataUnsafe?.user;
  if (user && user.id) {
    return {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
    };
  }
  return null;
};

export const initTelegram = (): TgUser | null => {
  const webApp = tg();
  if (!webApp) return null;
  try {
    webApp.ready();
    webApp.expand();
    if (webApp.setHeaderColor) webApp.setHeaderColor('#0b1020');
    if (webApp.setBackgroundColor) webApp.setBackgroundColor('#0b1020');
  } catch {
    // ignore
  }
  return getTgUser();
};

export const haptic = (type: TelegramHapticType = 'light') => {
  try {
    tg()?.HapticFeedback?.impactOccurred(type);
  } catch {
    // ignore
  }
};

export const hapticNotify = (style: TelegramHapticStyle) => {
  try {
    tg()?.HapticFeedback?.notificationOccurred(style);
  } catch {
    // ignore
  }
};

// Fallback demo user when running outside Telegram (e.g. preview in browser).
// Uses a fixed id so progress persists across reloads in the same browser.
export const DEMO_USER: TgUser = {
  id: 999999999,
  first_name: 'Demo',
  username: 'demo_driver',
};

export type GameUser = {
  tgUser: TgUser;
  isDemo: boolean;
};

export const resolveUser = (): GameUser => {
  const real = getTgUser();
  if (real) return { tgUser: real, isDemo: false };
  return { tgUser: DEMO_USER, isDemo: true };
};
