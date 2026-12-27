import { useEffect, useRef, useState } from 'react';
import {
  Gauge, MapPin, DollarSign, Zap, Star, RefreshCw, TrendingUp, Navigation, Flag, Crown, MessageCircle, Users,
} from 'lucide-react';
import type { Player, Car, Order, Upgrade } from '@/lib/supabase';
import { generateOrders, completeOrder, isVipOrder, carFitsOrder, type CompleteResult } from '@/lib/game';
import { useI18n } from '@/lib/i18n';
import { haptic } from '@/lib/telegram';
import { usePassengerComment } from '@/lib/comments';
import type { Toast } from '@/components/Toast';

type Props = {
  player: Player;
  selectedCar: Car | null;
  orders: Order[];
  ownedUpgrades: Upgrade[];
  onOrdersChanged: (orders: Order[]) => void;
  onPlayerChanged: (player: Player) => void;
  onToast: (t: Omit<Toast, 'id'>) => void;
};

type ActiveTrip = {
  order: Order;
  durationMs: number;
  startedAt: number;
};

// Duration scales with distance and is reduced by car speed.
const tripDurationMs = (order: Order, car: Car | null): number => {
  const speed = car ? car.speed : 50;
  // ~100ms per km at speed 50; faster cars shrink it.
  const base = order.distance_km * 600;
  const factor = 50 / speed;
  return Math.max(2500, Math.round(base * factor));
};

export default function OrdersScreen({
  player,
  selectedCar,
  orders,
  ownedUpgrades,
  onOrdersChanged,
  onPlayerChanged,
  onToast,
}: Props) {
  const { t } = useI18n();
  const getComment = usePassengerComment();
  const [busy, setBusy] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [lastResult, setLastResult] = useState<CompleteResult | null>(null);
  const [trip, setTrip] = useState<ActiveTrip | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef<number | null>(null);

  // Drive the trip timer.
  useEffect(() => {
    if (!trip) return;
    const tick = () => {
      const e = performance.now() - trip.startedAt;
      setElapsed(e);
      if (e >= trip.durationMs) {
        finishTrip(trip);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip]);

  const finishTrip = async (active: ActiveTrip) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    try {
      const result = await completeOrder(player, selectedCar, active.order, ownedUpgrades);
      if (result.success) {
        const comment = getComment(result.commentTone);
        const resultWithComment = { ...result, comment };
        onOrdersChanged(orders.filter((o) => o.id !== active.order.id));
        onPlayerChanged({
          ...player,
          money: player.money + result.earned,
          xp: player.xp + result.xpEarned,
          level: result.newLevel,
          rating: result.newRating,
          completed_orders: player.completed_orders + 1,
          total_earnings: player.total_earnings + result.earned,
        });
        setLastResult(resultWithComment);
        onToast({ kind: 'success', message: result.message });
      } else {
        onToast({ kind: 'error', message: result.message });
      }
    } catch (e) {
      onToast({ kind: 'error', message: (e as Error).message });
    } finally {
      setTrip(null);
      setElapsed(0);
      setBusy(null);
    }
  };

  const regenerate = async () => {
    setRegenerating(true);
    try {
      const fresh = await generateOrders(player, selectedCar, ownedUpgrades);
      onOrdersChanged(fresh);
      onToast({ kind: 'info', message: t('orders.newOrdersLoaded') });
    } catch (e) {
      onToast({ kind: 'error', message: (e as Error).message });
    } finally {
      setRegenerating(false);
    }
  };

  const accept = (order: Order) => {
    haptic('medium');
    setBusy(order.id);
    const duration = tripDurationMs(order, selectedCar);
    setTrip({ order, durationMs: duration, startedAt: performance.now() });
    setElapsed(0);
  };

  const progress = trip ? Math.min(1, elapsed / trip.durationMs) : 0;
  const remainingKm = trip ? Math.max(0, trip.order.distance_km * (1 - progress)) : 0;
  const remainingSec = trip ? Math.max(0, Math.ceil((trip.durationMs - elapsed) / 1000)) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-50">{t('orders.title')}</h2>
          <p className="text-sm text-slate-400">{t('orders.subtitle')}</p>
        </div>
        <button onClick={regenerate} disabled={regenerating} className="btn-secondary px-3 py-2 text-sm">
          <RefreshCw size={15} className={regenerating ? 'animate-spin' : ''} />
          {t('orders.refresh')}
        </button>
      </div>

      {lastResult?.success && (
        <div className="card animate-pop overflow-hidden">
          <div className="flex items-center gap-3 bg-emerald-500/10 px-4 py-3 ring-1 ring-emerald-400/30">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <DollarSign size={20} />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-emerald-200">+{lastResult.earned} монет · +{lastResult.xpEarned} XP</div>
              {lastResult.leveledUp && (
                <div className="text-xs text-amber-300">Новый уровень {lastResult.newLevel}!</div>
              )}
            </div>
          </div>
          {lastResult.comment && (
            <div className="border-t border-slate-700/50 px-4 py-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                <MessageCircle size={12} className="text-slate-500" />
                {t('skill.satisfaction')}: {lastResult.satisfaction}%
                {lastResult.ratingDelta !== 0 && (
                  <span className={`ml-2 font-semibold tabular-nums ${
                    lastResult.ratingDelta > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {lastResult.ratingDelta > 0 ? '+' : ''}{lastResult.ratingDelta.toFixed(2)} ★
                  </span>
                )}
              </div>
              <div className={`text-sm italic ${
                lastResult.commentTone === 'great' ? 'text-emerald-300' :
                lastResult.commentTone === 'good' ? 'text-sky-300' :
                lastResult.commentTone === 'ok' ? 'text-slate-300' :
                'text-rose-300'
              }`}>
                «{lastResult.comment}»
              </div>
            </div>
          )}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
          <Gauge size={40} className="text-slate-600" />
          <div className="text-slate-300">{t('orders.empty')}</div>
          <button onClick={regenerate} disabled={regenerating} className="btn-primary">
            <RefreshCw size={16} className={regenerating ? 'animate-spin' : ''} />
            {t('orders.loadOrders')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order, i) => {
            const total = order.fare + order.tip;
            const durSec = Math.round(tripDurationMs(order, selectedCar) / 1000);
            return (
              <div
                key={order.id}
                className="card animate-slide-up overflow-hidden"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin size={13} className="text-sky-400" />
                      {t('orders.passenger')}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="truncate font-semibold text-slate-100">{order.passenger_name}</div>
                      {isVipOrder(order, selectedCar) && (
                        <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-yellow-400/15 px-1.5 py-0.5 text-[10px] font-bold text-yellow-300 ring-1 ring-yellow-400/30">
                          <Crown size={10} /> {t('orders.vip')}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs">
                      <span className={`flex items-center gap-1 ${!carFitsOrder(selectedCar, order) ? 'font-bold text-rose-400' : 'text-slate-400'}`}>
                        <Users size={13} className={!carFitsOrder(selectedCar, order) ? 'text-rose-400' : 'text-sky-400'} />
                        {order.passengers} {t('orders.passengers')}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Gauge size={13} className="text-slate-500" />
                        {order.distance_km.toFixed(1)} км
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Navigation size={13} className="text-sky-400" />
                        ~{durSec} сек
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Zap size={13} className="text-indigo-400" />
                        +{order.xp_reward} XP
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Star size={13} className="text-amber-400" />
                        +{order.rating_reward.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-center justify-end gap-1 text-lg font-bold text-emerald-300">
                      <DollarSign size={15} />
                      {total}
                    </div>
                    {order.tip > 0 && (
                      <div className="text-[11px] text-amber-300">чаевые +{order.tip}</div>
                    )}
                  </div>
                </div>
                {!carFitsOrder(selectedCar, order) && (
                  <div className="flex items-center gap-1.5 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
                    <Users size={13} className="shrink-0" />
                    {t('orders.needSeats')} {order.passengers} · {selectedCar ? `${selectedCar.brand} ${selectedCar.name}` : '—'} ({selectedCar?.seats ?? 4} {t('garage.seats')})
                  </div>
                )}
                <button
                  onClick={() => accept(order)}
                  disabled={busy === order.id}
                  className="flex w-full items-center justify-center gap-2 bg-amber-400/95 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-amber-300 active:scale-[0.99] disabled:opacity-60"
                >
                  {busy === order.id ? (
                    <><Navigation size={15} className="animate-pulse" /> {t('orders.inTransit')}</>
                  ) : (
                    <><TrendingUp size={15} /> {t('orders.accept')}</>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {player.fuel <= 0 && (
        <div className="card flex items-center gap-2 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 ring-1 ring-rose-400/30">
          {t('orders.emptyTank')}
        </div>
      )}

      {/* Trip overlay */}
      {trip && <TripOverlay trip={trip} progress={progress} remainingKm={remainingKm} remainingSec={remainingSec} car={selectedCar} />}
    </div>
  );
}

function TripOverlay({
  trip,
  progress,
  remainingKm,
  remainingSec,
  car,
}: {
  trip: ActiveTrip;
  progress: number;
  remainingKm: number;
  remainingSec: number;
  car: Car | null;
}) {
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-slate-950/95 backdrop-blur-sm">
      {/* Road scene */}
      <div className="relative flex-1 overflow-hidden">
        {/* Sky gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-950" />

        {/* Moving road stripes */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-slate-800">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden">
            <div
              className="absolute inset-y-0 flex gap-8"
              style={{
                width: '200%',
                animation: 'roadMove 0.8s linear infinite',
              }}
            >
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} className="h-full w-12 bg-amber-300/80" />
              ))}
            </div>
          </div>
        </div>

        {/* City silhouette */}
        <div className="absolute inset-x-0 top-[20%] flex items-end justify-around opacity-40">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-slate-700"
              style={{ width: `${6 + (i % 3) * 3}%`, height: `${40 + (i % 4) * 20}px` }}
            />
          ))}
        </div>

        {/* Car */}
        <div className="absolute bottom-[22%] left-1/2 -translate-x-1/2">
          {car ? (
            <img
              src={car.photo_url}
              alt={car.name}
              className="h-24 w-40 rounded-lg object-cover shadow-2xl ring-2 ring-amber-400/50"
              style={{ animation: 'carBob 0.5s ease-in-out infinite alternate' }}
            />
          ) : (
            <div
              className="flex h-24 w-40 items-center justify-center rounded-lg bg-slate-700 text-4xl"
              style={{ animation: 'carBob 0.5s ease-in-out infinite alternate' }}
            >
              🚗
            </div>
          )}
        </div>

        {/* HUD */}
        <div className="absolute inset-x-0 top-0 p-4">
          <div className="card flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <Navigation size={18} className="text-amber-400" />
              <div>
                <div className="text-xs text-slate-400">Поездка</div>
                <div className="truncate text-sm font-semibold text-slate-100">{trip.order.passenger_name}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Осталось</div>
              <div className="text-lg font-bold tabular-nums text-amber-300">{remainingSec}с</div>
            </div>
          </div>
        </div>

        {/* Distance meter */}
        <div className="absolute inset-x-0 bottom-3 px-4">
          <div className="card px-4 py-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 text-slate-300">
                <MapPin size={12} className="text-sky-400" /> {remainingKm.toFixed(1)} км
              </span>
              <span className="flex items-center gap-1 text-slate-300">
                <Flag size={12} className="text-emerald-400" /> {trip.order.distance_km.toFixed(1)} км
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-[width] duration-100 ease-linear"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
