import { useState } from 'react';
import { Fuel, Wrench, DollarSign, Gauge, AlertTriangle } from 'lucide-react';
import type { Player, Car } from '@/lib/supabase';
import { refuel, repair } from '@/lib/game';
import { useI18n } from '@/lib/i18n';
import type { Toast } from '@/components/Toast';

type Props = {
  player: Player;
  selectedCar: Car | null;
  onPlayerChanged: (player: Player) => void;
  onToast: (t: Omit<Toast, 'id'>) => void;
};

export default function ServiceScreen({
  player,
  selectedCar,
  onPlayerChanged,
  onToast,
}: Props) {
  const { t } = useI18n();
  const [busy, setBusy] = useState<'fuel' | 'fuelFull' | 'repair' | null>(null);

  const capacity = selectedCar ? selectedCar.fuel_capacity : 100;
  const fuelSpace = Math.max(0, capacity - player.fuel);
  const repairUnitCost = selectedCar ? selectedCar.repair_cost : 50;
  const repairMissing = Math.max(0, 100 - player.condition);
  const repairCost = Math.round(repairUnitCost * (repairMissing / 100) * 3);

  const fuelCostFor = (amount: number) => Math.round(Math.min(amount, fuelSpace) * 3);

  const doRefuel = async (amount: number) => {
    setBusy(amount >= fuelSpace ? 'fuelFull' : 'fuel');
    try {
      const result = await refuel(player, selectedCar, amount);
      if (result.success && result.player) onPlayerChanged(result.player);
      onToast({ kind: result.success ? 'success' : result.message.includes('полный') ? 'info' : 'error', message: result.message });
    } catch (e) {
      onToast({ kind: 'error', message: (e as Error).message });
    } finally {
      setBusy(null);
    }
  };

  const doRepair = async () => {
    setBusy('repair');
    try {
      const result = await repair(player, selectedCar);
      if (result.success && result.player) onPlayerChanged(result.player);
      onToast({ kind: result.success ? 'success' : 'info', message: result.message });
    } catch (e) {
      onToast({ kind: 'error', message: (e as Error).message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-50">{t('service.title')}</h2>
      </div>

      {selectedCar && (
        <div className="card flex items-center gap-3 p-3">
          <img
            src={selectedCar.photo_url}
            alt={selectedCar.name}
            className="h-14 w-20 rounded-lg object-cover"
            loading="lazy"
          />
          <div>
            <div className="text-xs text-amber-300/90">{selectedCar.brand}</div>
            <div className="font-semibold text-slate-100">{selectedCar.name}</div>
            <div className="text-xs text-slate-400">Бак: {capacity} · Ремонт: {repairUnitCost}/ед</div>
          </div>
        </div>
      )}

      {/* Fuel section */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700/60 px-4 py-3">
          <div className="flex items-center gap-2 font-semibold text-slate-100">
            <Fuel size={18} className="text-amber-400" /> {t('service.refuel')}
          </div>
          <div className="text-sm tabular-nums text-slate-400">
            {Math.round(player.fuel)}/{capacity}
          </div>
        </div>
        <div className="h-2 bg-slate-700/60">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-700"
            style={{ width: `${(player.fuel / capacity) * 100}%` }}
          />
        </div>
        <div className="space-y-3 p-4">
          {fuelSpace <= 0 ? (
            <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
              Бак полный.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => doRefuel(25)} disabled={busy === 'fuel'} className="btn-secondary py-2.5 text-sm">
                  +25
                  <div className="text-[10px] text-emerald-300">{fuelCostFor(25)} монет</div>
                </button>
                <button onClick={() => doRefuel(50)} disabled={busy === 'fuel'} className="btn-secondary py-2.5 text-sm">
                  +50
                  <div className="text-[10px] text-emerald-300">{fuelCostFor(50)} монет</div>
                </button>
                <button onClick={() => doRefuel(fuelSpace)} disabled={busy === 'fuelFull'} className="btn-primary py-2.5 text-sm">
                  Полный
                  <div className="text-[10px] text-slate-700">{fuelCostFor(fuelSpace)} {t('garage.coins')}</div>
                </button>
              </div>
              {player.money < fuelCostFor(25) && (
                <div className="flex items-center gap-1.5 text-xs text-rose-300">
                  <AlertTriangle size={13} /> Недостаточно денег для заправки.
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Repair section */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700/60 px-4 py-3">
          <div className="flex items-center gap-2 font-semibold text-slate-100">
            <Wrench size={18} className="text-emerald-400" /> {t('service.repair')}
          </div>
          <div className="text-sm tabular-nums text-slate-400">
            {Math.round(player.condition)}/100
          </div>
        </div>
        <div className="h-2 bg-slate-700/60">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-700"
            style={{ width: `${player.condition}%` }}
          />
        </div>
        <div className="p-4">
          {repairMissing <= 0 ? (
            <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
              Машина в идеальном состоянии.
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Gauge size={16} className="text-slate-500" />
                Восстановить до 100%
              </div>
              <button
                onClick={doRepair}
                disabled={busy === 'repair' || player.money < repairCost}
                className="btn-primary px-4 py-2.5 text-sm"
              >
                <DollarSign size={14} /> {repairCost}
              </button>
            </div>
          )}
          {repairMissing > 0 && player.money < repairCost && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-300">
              <AlertTriangle size={13} /> Нужно ещё {Math.round(repairCost - player.money)} монет.
            </div>
          )}
          {player.condition < 25 && repairMissing > 0 && (
            <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-200 ring-1 ring-rose-400/30">
              <AlertTriangle size={13} /> Машина скоро сломается — ремонтируйте скорее!
            </div>
          )}
        </div>
      </div>

      <div className="card p-4 text-sm text-slate-400">
        <div className="mb-2 font-semibold text-slate-200">Как это работает</div>
        <ul className="space-y-1.5 text-xs">
          <li>• Каждая поездка расходует бензин и немного изнашивает машину.</li>
          <li>• Цена бензина: 3 монеты за единицу.</li>
          <li>• Ремонт стоит тем больше, чем сильнее износ.</li>
          <li>• Если бензин 0 или износ {`<`} 5% — новые заказы блокируются.</li>
        </ul>
      </div>
    </div>
  );
}
