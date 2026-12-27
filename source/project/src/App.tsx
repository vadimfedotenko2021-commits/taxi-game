import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Player, Car, Order, Upgrade } from '@/lib/supabase';
import {
  loadPlayerSummary,
  loadOrders,
  loadUpgrades,
  loadOwnedUpgradeIds,
} from '@/lib/game';
import { initTelegram, resolveUser } from '@/lib/telegram';
import { useI18n } from '@/lib/i18n';
import StartScreen from '@/components/StartScreen';
import BottomNav, { type Screen } from '@/components/BottomNav';
import Tutorial from '@/components/Tutorial';
import ToastView, { type Toast } from '@/components/Toast';
import HomeScreen from '@/screens/HomeScreen';
import OrdersScreen from '@/screens/OrdersScreen';
import GarageScreen from '@/screens/GarageScreen';
import ShopScreen from '@/screens/ShopScreen';
import ServiceScreen from '@/screens/ServiceScreen';
import RatingScreen from '@/screens/RatingScreen';
import SettingsScreen from '@/screens/SettingsScreen';

export default function App() {
  const { t, settings } = useI18n();
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [player, setPlayer] = useState<Player | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [ownedCarIds, setOwnedCarIds] = useState<Set<string>>(new Set());
  const [orders, setOrders] = useState<Order[]>([]);
  const [upgrades, setUpgrades] = useState<Upgrade[]>([]);
  const [ownedUpgradeIds, setOwnedUpgradeIds] = useState<Set<string>>(new Set());
  const [screen, setScreen] = useState<Screen>('home');
  const [showTutorial, setShowTutorial] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const onToast = useCallback((t: Omit<Toast, 'id'>) => {
    setToast({ ...t, id: Date.now() });
  }, []);

  const onDone = useCallback(() => setToast(null), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        initTelegram();
        const { tgUser, isDemo: demo } = resolveUser();
        const summary = await loadPlayerSummary(tgUser);
        const [ordersData, upgradesData, ownedUpgrades] = await Promise.all([
          loadOrders(summary.player.id),
          loadUpgrades(),
          loadOwnedUpgradeIds(summary.player.id),
        ]);
        if (cancelled) return;
        setPlayer(summary.player);
        setCars(summary.cars);
        setOwnedCarIds(summary.ownedCarIds);
        setOrders(ordersData);
        setUpgrades(upgradesData);
        setOwnedUpgradeIds(ownedUpgrades);
        setIsDemo(demo);
        setShowTutorial(!settings.tutorialSeen);
      } catch (e) {
        if (!cancelled) setError((e as Error).message || t('app.error.title'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedCar = useMemo(
    () =>
      player?.selected_car_id
        ? cars.find((c) => c.id === player.selected_car_id) ?? null
        : null,
    [player?.selected_car_id, cars]
  );

  const handleStart = useCallback(() => {
    setStarted(true);
  }, [settings.tutorialSeen]);

  if (!started) {
    return <StartScreen onStart={handleStart} />;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        {t('app.loading')}
      </div>
    );
  }

  if (error || !player) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-950 px-6 text-center">
        <div className="text-lg font-bold text-rose-300">{t('app.error.title')}</div>
        <div className="text-sm text-slate-400">{error ?? t('app.error.noPlayer')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-2 text-slate-100">
      <div className="mx-auto max-w-md px-4 pt-5">
        {isDemo && (
          <div className="mb-4 rounded-xl bg-sky-500/10 px-4 py-2.5 text-xs text-sky-200 ring-1 ring-sky-400/30">
            {t('app.demo')}
          </div>
        )}

        {screen === 'home' && (
          <HomeScreen
            player={player}
            cars={cars}
            ownedCarIds={ownedCarIds}
            selectedCar={selectedCar}
            onNavigate={setScreen}
          />
        )}
        {screen === 'orders' && (
          <OrdersScreen
            player={player}
            selectedCar={selectedCar}
            orders={orders}
            ownedUpgrades={upgrades.filter((u) => ownedUpgradeIds.has(u.id))}
            onOrdersChanged={setOrders}
            onPlayerChanged={setPlayer}
            onToast={onToast}
          />
        )}
        {screen === 'garage' && (
          <GarageScreen
            player={player}
            cars={cars}
            ownedCarIds={ownedCarIds}
            onPlayerChanged={setPlayer}
            onOwnedChanged={setOwnedCarIds}
            onToast={onToast}
          />
        )}
        {screen === 'shop' && (
          <ShopScreen
            player={player}
            upgrades={upgrades}
            ownedUpgradeIds={ownedUpgradeIds}
            onPlayerChanged={setPlayer}
            onOwnedChanged={setOwnedUpgradeIds}
            onToast={onToast}
          />
        )}
        {screen === 'service' && (
          <ServiceScreen
            player={player}
            selectedCar={selectedCar}
            onPlayerChanged={setPlayer}
            onToast={onToast}
          />
        )}
        {screen === 'rating' && <RatingScreen currentPlayer={player} />}
        {screen === 'settings' && (
          <SettingsScreen onRepeatTutorial={() => setShowTutorial(true)} />
        )}
      </div>

      <BottomNav active={screen} onChange={setScreen} />

      {showTutorial && (
        <Tutorial
          onClose={() => {
            setShowTutorial(false);
          }}
        />
      )}

      <ToastView toast={toast} onDone={onDone} />
    </div>
  );
}
