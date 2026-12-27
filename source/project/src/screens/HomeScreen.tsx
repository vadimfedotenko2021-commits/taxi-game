import { Car, Gauge, Wrench, Trophy, Fuel, TrendingUp, DollarSign, ArrowRight, ShoppingBag } from 'lucide-react';
import type { Player, Car as CarType } from '@/lib/supabase';
import { levelFromXp } from '@/lib/game';
import { useI18n } from '@/lib/i18n';
import PlayerHeader from '@/components/PlayerHeader';
import type { Screen } from '@/components/BottomNav';

type Props = {
  player: Player;
  cars: CarType[];
  ownedCarIds: Set<string>;
  selectedCar: CarType | null;
  onNavigate: (s: Screen) => void;
};

export default function HomeScreen({
  player,
  selectedCar,
  ownedCarIds,
  onNavigate,
}: Props) {
  const { t } = useI18n();
  const { level } = levelFromXp(player.xp);
  const fuelLow = player.fuel < 20;
  const conditionLow = player.condition < 25;

  const alerts: { text: string; tone: string; action: Screen }[] = [];
  if (fuelLow) alerts.push({ text: t('home.fuelLow'), tone: 'text-amber-300', action: 'service' });
  if (conditionLow) alerts.push({ text: t('home.conditionLow'), tone: 'text-rose-300', action: 'service' });

  return (
    <div className="space-y-5">
      <PlayerHeader player={player} />

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((a, i) => (
            <button
              key={i}
              onClick={() => onNavigate(a.action)}
              className={`card flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium ${a.tone}`}
            >
              {a.text}
              <ArrowRight size={16} />
            </button>
          ))}
        </div>
      )}

      {/* Selected car card */}
      <div className="card animate-fade-in overflow-hidden">
        {selectedCar ? (
          <>
            <div className="relative h-44 w-full overflow-hidden bg-slate-900">
              <img
                src={selectedCar.photo_url}
                alt={`${selectedCar.brand} ${selectedCar.name}`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                <div>
                  <div className="text-xs uppercase tracking-wide text-amber-300/90">{selectedCar.brand}</div>
                  <div className="text-xl font-bold text-white">{selectedCar.name}</div>
                </div>
                <span className="rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-slate-900">
                  {t('home.tier')} {selectedCar.tier}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-3 divide-x divide-slate-700/60 text-center">
              <div className="px-2 py-3">
                <div className="text-[11px] uppercase text-slate-400">{t('header.speed')}</div>
                <div className="font-semibold text-slate-100">{selectedCar.speed}</div>
              </div>
              <div className="px-2 py-3">
                <div className="text-[11px] uppercase text-slate-400">{t('header.comfort')}</div>
                <div className="font-semibold text-slate-100">{selectedCar.comfort}</div>
              </div>
              <div className="px-2 py-3">
                <div className="text-[11px] uppercase text-slate-400">{t('header.bonus')}</div>
                <div className="font-semibold text-emerald-300">+{selectedCar.fare_bonus}%</div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
            <Car size={40} className="text-slate-600" />
            <div className="text-slate-300">{t('home.noCar')}</div>
            <button onClick={() => onNavigate('garage')} className="btn-primary">
              {t('home.openGarage')}
            </button>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => onNavigate('orders')} className="card group flex flex-col gap-2 p-4 text-left transition-transform active:scale-[0.98]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
            <Gauge size={20} />
          </div>
          <div className="font-semibold text-slate-100">{t('home.takeOrders')}</div>
          <div className="text-xs text-slate-400">{t('home.takeOrdersDesc')}</div>
        </button>
        <button onClick={() => onNavigate('garage')} className="card group flex flex-col gap-2 p-4 text-left transition-transform active:scale-[0.98]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
            <Car size={20} />
          </div>
          <div className="font-semibold text-slate-100">{t('home.garage')}</div>
          <div className="text-xs text-slate-400">{t('home.garageDesc')} {ownedCarIds.size}</div>
        </button>
        <button onClick={() => onNavigate('shop')} className="card group flex flex-col gap-2 p-4 text-left transition-transform active:scale-[0.98]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/15 text-yellow-300">
            <ShoppingBag size={20} />
          </div>
          <div className="font-semibold text-slate-100">{t('home.shop')}</div>
          <div className="text-xs text-slate-400">{t('home.shopDesc')}</div>
        </button>
        <button onClick={() => onNavigate('service')} className="card group flex flex-col gap-2 p-4 text-left transition-transform active:scale-[0.98]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
            <Wrench size={20} />
          </div>
          <div className="font-semibold text-slate-100">{t('home.service')}</div>
          <div className="text-xs text-slate-400">{t('home.serviceDesc')}</div>
        </button>
        <button onClick={() => onNavigate('rating')} className="card group flex flex-col gap-2 p-4 text-left transition-transform active:scale-[0.98]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
            <Trophy size={20} />
          </div>
          <div className="font-semibold text-slate-100">{t('home.rating')}</div>
          <div className="text-xs text-slate-400">{t('home.ratingDesc')}</div>
        </button>
      </div>

      {/* Career summary */}
      <div className="card p-4">
        <div className="mb-3 text-sm font-semibold text-slate-200">{t('home.career')}</div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <TrendingUp size={16} />
            </div>
            <div className="text-lg font-bold text-slate-100">{level}</div>
            <div className="text-[11px] text-slate-400">{t('home.level')}</div>
          </div>
          <div>
            <div className="mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
              <Gauge size={16} />
            </div>
            <div className="text-lg font-bold text-slate-100">{player.completed_orders}</div>
            <div className="text-[11px] text-slate-400">{t('home.trips')}</div>
          </div>
          <div>
            <div className="mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
              <DollarSign size={16} />
            </div>
            <div className="text-lg font-bold text-slate-100">
              {Math.round(player.total_earnings).toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400">{t('home.earned')}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
