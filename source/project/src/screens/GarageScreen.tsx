import { useState } from 'react';
import { Car, Check, Lock, DollarSign, Gauge, Zap, Star, Fuel, Users } from 'lucide-react';
import type { Player, Car as CarType, CarCategory } from '@/lib/supabase';
import { buyCar, selectCar } from '@/lib/game';
import { useI18n } from '@/lib/i18n';
import type { Toast } from '@/components/Toast';

type Props = {
  player: Player;
  cars: CarType[];
  ownedCarIds: Set<string>;
  onPlayerChanged: (player: Player) => void;
  onOwnedChanged: (owned: Set<string>) => void;
  onToast: (t: Omit<Toast, 'id'>) => void;
};

const CATEGORIES: CarCategory[] = ['economy', 'sedan', 'suv', 'luxury', 'sport', 'electric', 'van'];

export default function GarageScreen({
  player,
  cars,
  ownedCarIds,
  onPlayerChanged,
  onOwnedChanged,
  onToast,
}: Props) {
  const { t } = useI18n();
  const [busy, setBusy] = useState<string | null>(null);
  const [activeCat, setActiveCat] = useState<CarCategory | 'all'>('all');

  const handleBuy = async (car: CarType) => {
    setBusy(car.id);
    try {
      const result = await buyCar(player, car);
      if (result.success && result.player) {
        onPlayerChanged(result.player);
        const next = new Set(ownedCarIds);
        next.add(car.id);
        onOwnedChanged(next);
        onToast({ kind: 'success', message: result.message });
      } else {
        onToast({ kind: result.success ? 'success' : 'error', message: result.message });
      }
    } catch (e) {
      onToast({ kind: 'error', message: (e as Error).message });
    } finally {
      setBusy(null);
    }
  };

  const handleSelect = async (car: CarType) => {
    setBusy(car.id);
    try {
      const result = await selectCar(player.id, car.id);
      if (result.success) {
        onPlayerChanged({ ...player, selected_car_id: car.id });
        onToast({ kind: 'success', message: `${car.brand} ${car.name} — ${t('garage.selectedMsg')}` });
      } else {
        onToast({ kind: 'error', message: result.message });
      }
    } catch (e) {
      onToast({ kind: 'error', message: (e as Error).message });
    } finally {
      setBusy(null);
    }
  };

  const filtered = activeCat === 'all' ? cars : cars.filter((c) => c.category === activeCat);
  const sorted = [...filtered].sort((a, b) => a.tier - b.tier || a.price - b.price);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-50">{t('garage.title')}</h2>
        <p className="text-sm text-slate-400">
          {t('garage.owned')}: {ownedCarIds.size} {t('shop.from')} {cars.length}
        </p>
      </div>

      {/* Category filter tabs */}
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {(['all', ...CATEGORIES] as const).map((cat) => {
          const isActive = activeCat === cat;
          const label = cat === 'all' ? t('garage.all') : t(`garage.cat.${cat}`);
          return (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-amber-400 text-slate-900'
                  : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700/80 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {sorted.map((car, i) => {
          const owned = ownedCarIds.has(car.id);
          const selected = player.selected_car_id === car.id;
          const canAfford = player.money >= car.price;
          const meetsLevel = player.level >= car.required_level;
          const locked = !owned && !meetsLevel;

          return (
            <div
              key={car.id}
              className="card animate-slide-up overflow-hidden"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                <img
                  src={car.photo_url}
                  alt={`${car.brand} ${car.name}`}
                  className={`h-full w-full object-cover transition-transform duration-500 ${
                    locked ? 'grayscale' : 'hover:scale-105'
                  }`}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />

                {/* Badges */}
                <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/40 backdrop-blur-sm">
                    {t(`garage.cat.${car.category}`)}
                  </span>
                  {selected && (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
                      <Check size={11} /> {t('garage.selected')}
                    </span>
                  )}
                </div>

                {/* Seats badge */}
                <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-sky-300 ring-1 ring-sky-400/40 backdrop-blur-sm">
                  <Users size={12} /> {car.seats} {t('garage.seats')}
                </div>

                {/* Title */}
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="text-xs uppercase tracking-wide text-amber-300/90">{car.brand}</div>
                  <div className="text-xl font-bold text-white">{car.name}</div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 divide-x divide-slate-700/60 border-b border-slate-700/60 text-center">
                <div className="px-1 py-2.5">
                  <Gauge size={14} className="mx-auto mb-0.5 text-sky-400" />
                  <div className="text-[10px] uppercase text-slate-500">{t('header.speed')}</div>
                  <div className="text-sm font-semibold text-slate-100">{car.speed}</div>
                </div>
                <div className="px-1 py-2.5">
                  <Star size={14} className="mx-auto mb-0.5 text-amber-400" />
                  <div className="text-[10px] uppercase text-slate-500">{t('header.comfort')}</div>
                  <div className="text-sm font-semibold text-slate-100">{car.comfort}</div>
                </div>
                <div className="px-1 py-2.5">
                  <Fuel size={14} className="mx-auto mb-0.5 text-orange-400" />
                  <div className="text-[10px] uppercase text-slate-500">{t('header.fuel')}</div>
                  <div className="text-sm font-semibold text-slate-100">{car.fuel_capacity}</div>
                </div>
                <div className="px-1 py-2.5">
                  <Zap size={14} className="mx-auto mb-0.5 text-emerald-400" />
                  <div className="text-[10px] uppercase text-slate-500">{t('header.bonus')}</div>
                  <div className="text-sm font-semibold text-emerald-300">+{car.fare_bonus}%</div>
                </div>
              </div>

              {/* Action row */}
              <div className="flex items-center justify-between gap-3 p-4">
                {owned ? (
                  <>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-emerald-300">
                      <Check size={16} /> {t('garage.owned')}
                    </div>
                    <button
                      onClick={() => handleSelect(car)}
                      disabled={selected || busy === car.id}
                      className="btn-primary px-4 py-2 text-sm"
                    >
                      {selected ? t('garage.selected') : t('garage.select')}
                    </button>
                  </>
                ) : locked ? (
                  <>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-rose-300">
                      <Lock size={15} /> {t('garage.locked')} {car.required_level}
                    </div>
                    <div className="flex items-center gap-1 text-sm font-bold text-slate-400">
                      <DollarSign size={14} />
                      {car.price.toLocaleString()}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col">
                      <span className="text-[11px] uppercase text-slate-500">{t('orders.accept')}</span>
                      <span className={`flex items-center gap-1 font-bold ${canAfford ? 'text-emerald-300' : 'text-rose-300'}`}>
                        <DollarSign size={14} />
                        {car.price.toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={() => handleBuy(car)}
                      disabled={!canAfford || busy === car.id}
                      className="btn-primary px-4 py-2 text-sm"
                    >
                      <Car size={14} /> {t('garage.buy')}
                    </button>
                  </>
                )}
              </div>

              {!owned && !locked && !canAfford && (
                <div className="bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
                  {t('garage.cantAfford')} {Math.round(car.price - player.money).toLocaleString()} {t('garage.coins')}.
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
