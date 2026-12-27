import { useEffect, useState } from 'react';
import { Fuel, Wrench, Star, DollarSign, TrendingUp, Zap, Car } from 'lucide-react';
import type { Player } from '@/lib/supabase';
import { levelFromXp, loadDrivingSkill } from '@/lib/game';
import { useI18n } from '@/lib/i18n';

type Props = {
  player: Player;
  onRefresh?: () => void;
};

const Stat = ({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: string;
}) => (
  <div className="card flex items-center gap-3 px-3.5 py-3">
    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}>
      {icon}
    </div>
    <div className="min-w-0">
      <div className="text-[11px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="truncate text-base font-semibold text-slate-100">{value}</div>
    </div>
  </div>
);

const Bar = ({
  label,
  value,
  max,
  color,
  icon,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  icon: React.ReactNode;
}) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const low = pct < 20;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-medium text-slate-300">
          {icon} {label}
        </span>
        <span className={`tabular-nums ${low ? 'text-rose-400' : 'text-slate-400'}`}>
          {Math.round(value)}/{max}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-700/70">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color} ${low ? 'animate-pulse' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default function PlayerHeader({ player }: Props) {
  const { t } = useI18n();
  const { level, xpIntoLevel, xpForNext } = levelFromXp(player.xp);
  const xpPct = (xpIntoLevel / xpForNext) * 100;
  const [drivingSkill, setDrivingSkill] = useState(loadDrivingSkill());

  // Refresh driving skill whenever trips change.
  useEffect(() => {
    setDrivingSkill(loadDrivingSkill());
  }, [player.completed_orders]);

  // Subtle live drift for the money counter so the screen feels alive.
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 600);
    return () => clearTimeout(t);
  }, [player.money]);

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-xl font-bold text-slate-900">
            {player.name.charAt(0).toUpperCase()}
          </div>
          <div className="absolute -bottom-1 -right-1 flex items-center gap-0.5 rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 ring-1 ring-amber-400/50">
            <Zap size={9} /> {level}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-bold text-slate-50">{player.name}</div>
          <div className="flex items-center gap-1.5 text-sm text-amber-300">
            <Star size={13} className="fill-amber-300" />
            <span className="font-semibold tabular-nums">{player.rating.toFixed(2)}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">{player.completed_orders} {t('header.trips')}</span>
          </div>
        </div>
        <div
          className={`rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 px-3 py-2 text-right ring-1 ring-emerald-400/30 transition-transform ${
            flash ? 'scale-105' : 'scale-100'
          }`}
        >
          <div className="flex items-center justify-end gap-1 text-[11px] font-medium text-emerald-300">
            <DollarSign size={11} /> {t('home.balance')}
          </div>
          <div className="text-lg font-bold tabular-nums text-emerald-300">
            {Math.round(player.money).toLocaleString()}
          </div>
        </div>
      </div>

      {/* XP bar */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-medium text-slate-300">
            <TrendingUp size={13} /> {t('header.xp')}
          </span>
          <span className="tabular-nums text-slate-400">
            {xpIntoLevel} / {xpForNext} XP
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-700/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-400 transition-all duration-700"
            style={{ width: `${xpPct}%` }}
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Bar
          label={t('header.fuel')}
          value={player.fuel}
          max={100}
          color="bg-gradient-to-r from-amber-400 to-orange-500"
          icon={<Fuel size={13} className="text-amber-400" />}
        />
        <Bar
          label={t('header.condition')}
          value={player.condition}
          max={100}
          color="bg-gradient-to-r from-emerald-400 to-teal-500"
          icon={<Wrench size={13} className="text-emerald-400" />}
        />
      </div>

      {/* Driving skill bar */}
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-medium text-slate-300">
            <Car size={13} className="text-sky-400" /> {t('skill.title')}
          </span>
          <span className="tabular-nums text-slate-400">{drivingSkill}/100</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-700/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-400 transition-all duration-700"
            style={{ width: `${drivingSkill}%` }}
          />
        </div>
      </div>
    </div>
  );
}
