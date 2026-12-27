import { Home, Car, Gauge, Trophy, Wrench, ShoppingBag, Settings } from 'lucide-react';
import { haptic } from '@/lib/telegram';
import { useI18n } from '@/lib/i18n';

export type Screen = 'home' | 'orders' | 'garage' | 'shop' | 'service' | 'rating' | 'settings';

type Props = {
  active: Screen;
  onChange: (s: Screen) => void;
  fuelLow?: boolean;
  conditionLow?: boolean;
};

const items: { key: Screen; label: string; icon: React.ReactNode }[] = [
  { key: 'home', label: 'nav.home', icon: <Home size={18} /> },
  { key: 'orders', label: 'nav.orders', icon: <Gauge size={18} /> },
  { key: 'garage', label: 'nav.garage', icon: <Car size={18} /> },
  { key: 'shop', label: 'nav.shop', icon: <ShoppingBag size={18} /> },
  { key: 'service', label: 'nav.service', icon: <Wrench size={18} /> },
  { key: 'rating', label: 'nav.rating', icon: <Trophy size={18} /> },
  { key: 'settings', label: 'nav.settings', icon: <Settings size={16} /> },
];

export default function BottomNav({ active, onChange }: Props) {
  const { t } = useI18n();
  return (
    <nav className="sticky bottom-0 z-30 border-t border-slate-700/60 bg-slate-900/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-1 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => {
                haptic('light');
                onChange(item.key);
              }}
              className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 transition-colors ${
                isActive ? 'text-amber-300' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {isActive && (
                <span className="absolute -top-px h-0.5 w-7 rounded-full bg-amber-300" />
              )}
              <span className={isActive ? 'scale-105 transition-transform' : 'transition-transform'}>
                {item.icon}
              </span>
              <span className="text-[8px] font-medium">{t(item.label)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
