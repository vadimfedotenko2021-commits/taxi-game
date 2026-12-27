import { useEffect, useState } from 'react';
import { Trophy, Star, Gauge, DollarSign, Medal } from 'lucide-react';
import type { Player } from '@/lib/supabase';
import { loadLeaderboard } from '@/lib/game';
import { useI18n } from '@/lib/i18n';

type Props = {
  currentPlayer: Player;
};

export default function RatingScreen({ currentPlayer }: Props) {
  const { t } = useI18n();
  const [board, setBoard] = useState<Player[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rows = await loadLeaderboard(50);
        if (!cancelled) setBoard(rows);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const myRank = board?.findIndex((p) => p.id === currentPlayer.id) ?? -1;
  const top3 = board?.slice(0, 3) ?? [];
  const rest = board?.slice(3) ?? [];

  const medalTone = (i: number) =>
    i === 0 ? 'from-amber-400 to-yellow-500' : i === 1 ? 'from-slate-300 to-slate-400' : 'from-orange-400 to-amber-600';

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-50">{t('rating.title')}</h2>
        <p className="text-sm text-slate-400">{t('rating.subtitle')}</p>
      </div>

      {/* Your card */}
      <div className="card flex items-center justify-between bg-gradient-to-br from-amber-500/10 to-transparent p-4 ring-1 ring-amber-400/30">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-lg font-bold text-slate-900">
            {currentPlayer.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-slate-100">{currentPlayer.name}</div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Star size={12} className="text-amber-400" />
              {currentPlayer.rating.toFixed(2)}
              <span>·</span>
              <Gauge size={12} /> {currentPlayer.completed_orders} поездок
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] uppercase text-slate-500">{t('rating.rank')}</div>
          <div className="text-lg font-bold text-amber-300">
            {myRank >= 0 ? `#${myRank + 1}` : '—'}
          </div>
        </div>
      </div>

      {error && (
        <div className="card bg-rose-500/10 px-4 py-3 text-sm text-rose-200 ring-1 ring-rose-400/30">
          Не удалось загрузить рейтинг: {error}
        </div>
      )}

      {board === null && !error && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-2xl" />
          ))}
        </div>
      )}

      {board && board.length === 0 && (
        <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center text-slate-400">
          <Trophy size={36} className="text-slate-600" />
          Пока нет данных. Завершите первую поездку!
        </div>
      )}

      {/* Top 3 podium */}
      {top3.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {top3.map((p, i) => (
            <div
              key={p.id}
              className={`card animate-pop flex flex-col items-center gap-1 p-3 text-center ${
                i === 0 ? 'order-2 scale-105 ring-1 ring-amber-400/40' : i === 1 ? 'order-1' : 'order-3'
              }`}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${medalTone(i)} text-sm font-bold text-slate-900`}>
                {i + 1}
              </div>
              <div className="truncate text-xs font-semibold text-slate-100">{p.name}</div>
              <div className="flex items-center gap-0.5 text-[11px] text-emerald-300">
                <DollarSign size={10} /> {Math.round(p.total_earnings).toLocaleString()}
              </div>
              <div className="flex items-center gap-0.5 text-[10px] text-amber-300">
                <Star size={9} className="fill-amber-300" /> {p.rating.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rest of list */}
      {rest.length > 0 && (
        <div className="space-y-2">
          {rest.map((p, i) => {
            const rank = i + 4;
            const isMe = p.id === currentPlayer.id;
            return (
              <div
                key={p.id}
                className={`card flex items-center gap-3 px-3.5 py-2.5 ${
                  isMe ? 'ring-1 ring-amber-400/40' : ''
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700/70 text-sm font-bold text-slate-300">
                  {rank}
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-sm font-bold text-slate-200">
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-100">
                    {p.name} {isMe && <span className="text-amber-300">({t('rating.you').toLowerCase()})</span>}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="flex items-center gap-0.5">
                      <Star size={10} className="text-amber-400" /> {p.rating.toFixed(2)}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Gauge size={10} /> {p.completed_orders}
                    </span>
                    <span className="text-slate-500">Lv {p.level}</span>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="flex items-center justify-end gap-0.5 text-sm font-bold text-emerald-300">
                    <DollarSign size={12} /> {Math.round(p.total_earnings).toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {board && board.length > 0 && (
        <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-slate-500">
          <Medal size={12} /> Всего игроков в рейтинге: {board.length}
        </div>
      )}
    </div>
  );
}
