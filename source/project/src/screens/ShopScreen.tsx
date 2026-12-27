import { useState } from 'react';
import {
  Check, Lock, DollarSign, Crown, Fuel, Gauge, Star, Wrench, Zap, Sparkles, Battery, Shield, Gem, GraduationCap,
} from 'lucide-react';
import type { Player, Upgrade } from '@/lib/supabase';
import { buyUpgrade, buySkillBoost, SKILL_BOOST_TIERS, loadDrivingSkill } from '@/lib/game';
import { useI18n } from '@/lib/i18n';
import type { Toast } from '@/components/Toast';

type Props = {
  player: Player;
  upgrades: Upgrade[];
  ownedUpgradeIds: Set<string>;
  onPlayerChanged: (player: Player) => void;
  onOwnedChanged: (owned: Set<string>) => void;
  onToast: (t: Omit<Toast, 'id'>) => void;
};

const ICON_MAP: Record<string, React.ReactNode> = {
  Fuel: <Fuel size={18} />,
  Gauge: <Gauge size={18} />,
  Star: <Star size={18} />,
  Wrench: <Wrench size={18} />,
  Crown: <Crown size={18} />,
  Zap: <Zap size={18} />,
  Sparkles: <Sparkles size={18} />,
  Battery: <Battery size={18} />,
  Shield: <Shield size={18} />,
  Gem: <Gem size={18} />,
};

const renderIcon = (name: string): React.ReactNode => ICON_MAP[name] ?? <Zap size={18} />;

export default function ShopScreen({
  player,
  upgrades,
  ownedUpgradeIds,
  onPlayerChanged,
  onOwnedChanged,
  onToast,
}: Props) {
  const { t } = useI18n();
  const [busy, setBusy] = useState<string | null>(null);
  const [skillValue, setSkillValue] = useState(loadDrivingSkill());

  const handleBuySkill = async (tier: (typeof SKILL_BOOST_TIERS)[number]) => {
    setBusy(tier.id);
    try {
      const result = await buySkillBoost(player, tier);
      if (result.success && result.player) {
        onPlayerChanged(result.player);
        setSkillValue(result.newSkill);
        onToast({ kind: 'success', message: result.message });
      } else {
        onToast({ kind: 'error', message: result.message });
      }
    } catch (e) {
      onToast({ kind: 'error', message: (e as Error).message });
    } finally {
      setBusy(null);
    }
  };

  const handleBuy = async (upgrade: Upgrade) => {
    setBusy(upgrade.id);
    try {
      const result = await buyUpgrade(player, upgrade);
      if (result.success && result.player) {
        onPlayerChanged(result.player);
        const next = new Set(ownedUpgradeIds);
        next.add(upgrade.id);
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

  const categoryMeta: Record<Upgrade['category'], { label: string; icon: React.ReactNode; tint: string; ring: string }> = {
    fuel: { label: t('shop.fuel'), icon: <Fuel size={16} />, tint: 'text-orange-400', ring: 'ring-orange-400/30' },
    comfort: { label: t('shop.comfort'), icon: <Star size={16} />, tint: 'text-amber-400', ring: 'ring-amber-400/30' },
    earnings: { label: t('shop.earnings'), icon: <Crown size={16} />, tint: 'text-yellow-300', ring: 'ring-yellow-300/30' },
    durability: { label: t('shop.durability'), icon: <Wrench size={16} />, tint: 'text-emerald-400', ring: 'ring-emerald-400/30' },
  };

  const grouped: Record<Upgrade['category'], Upgrade[]> = {
    fuel: [], comfort: [], earnings: [], durability: [],
  };
  for (const u of upgrades) grouped[u.category].push(u);

  const order: Upgrade['category'][] = ['earnings', 'fuel', 'comfort', 'durability'];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-50">{t('shop.title')}</h2>
        <p className="text-sm text-slate-400">
          {t('shop.installed')} {ownedUpgradeIds.size} {t('shop.from')} {upgrades.length}
        </p>
      </div>

      <div className="card flex items-start gap-3 bg-gradient-to-br from-yellow-500/10 to-amber-500/5 p-4 ring-1 ring-yellow-400/20">
        <Crown size={22} className="mt-0.5 shrink-0 text-yellow-300" />
        <div className="text-sm text-slate-200">
          <div className="font-semibold text-yellow-200">{t('shop.vipTitle')}</div>
          <p className="mt-0.5 text-xs text-slate-400">{t('shop.vipDesc')}</p>
        </div>
      </div>

      {/* Driving skill training */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-sky-400">
          <GraduationCap size={16} /> {t('shop.skillTitle')}
        </div>
        <div className="card overflow-hidden p-4 ring-1 ring-sky-400/20">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs text-slate-400">{t('shop.skillDesc')}</p>
            <span className="shrink-0 tabular-nums text-sm font-bold text-sky-300">
              {t('shop.skillCurrent')} {skillValue}/100
            </span>
          </div>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-700/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-400 transition-all duration-700"
              style={{ width: `${skillValue}%` }}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {SKILL_BOOST_TIERS.map((tier) => {
              const canAfford = player.money >= tier.price;
              const meetsLevel = player.level >= tier.requiredLevel;
              const isMaxed = skillValue >= 100;
              const locked = !meetsLevel;
              return (
                <div
                  key={tier.id}
                  className="flex flex-col gap-2 rounded-xl bg-slate-900/60 p-3 ring-1 ring-slate-700/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-bold text-sky-300">
                      <Gauge size={14} /> {tier.label}
                    </span>
                    <span className="text-sm font-bold text-emerald-300">
                      {tier.price.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t('shop.skillBoost')} | Lv {tier.requiredLevel}
                  </div>
                  {isMaxed ? (
                    <button disabled className="rounded-lg bg-slate-700/50 px-3 py-2 text-sm font-medium text-slate-500">
                      {t('shop.skillMax')}
                    </button>
                  ) : locked ? (
                    <button disabled className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-700/50 px-3 py-2 text-sm font-medium text-rose-300">
                      <Lock size={13} /> {t('shop.requiresLevel')} {tier.requiredLevel}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuySkill(tier)}
                      disabled={!canAfford || busy === tier.id}
                      className="btn-primary px-3 py-2 text-sm"
                    >
                      {t('shop.skillBuy')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {order.map((cat) => {
        const items = grouped[cat];
        if (items.length === 0) return null;
        const meta = categoryMeta[cat];
        return (
          <div key={cat} className="space-y-3">
            <div className={`flex items-center gap-2 text-sm font-semibold ${meta.tint}`}>
              {meta.icon} {meta.label}
            </div>
            {items.map((u, i) => {
              const owned = ownedUpgradeIds.has(u.id);
              const canAfford = player.money >= u.price;
              const meetsLevel = player.level >= u.required_level;
              const locked = !owned && !meetsLevel;
              return (
                <div
                  key={u.id}
                  className={`card animate-slide-up overflow-hidden p-4 ${owned ? 'ring-1 ring-emerald-400/30' : ''}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900/60 ${meta.tint} ring-1 ${meta.ring}`}>
                      {renderIcon(u.icon)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-slate-100">{u.name}</div>
                        {owned ? (
                          <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                            <Check size={11} /> {t('garage.owned')}
                          </span>
                        ) : (
                          <span className={`flex items-center gap-1 text-sm font-bold ${canAfford ? 'text-emerald-300' : 'text-rose-300'}`}>
                            <DollarSign size={13} />
                            {u.price.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">{u.description}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-slate-900/60 px-2 py-0.5 text-[11px] font-medium text-slate-300 ring-1 ring-slate-700/50">
                          {u.effect_type.replace('_', ' ')}: {u.effect_value > 0 ? '+' : ''}{u.effect_value}
                        </span>
                        <span className="rounded-md bg-slate-900/60 px-2 py-0.5 text-[11px] text-slate-400 ring-1 ring-slate-700/50">
                          Lv {u.required_level}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!owned && (
                    <div className="mt-3 flex items-center justify-between gap-3">
                      {locked ? (
                        <div className="flex items-center gap-1.5 text-sm font-medium text-rose-300">
                          <Lock size={14} /> {t('shop.requiresLevel')} {u.required_level}
                        </div>
                      ) : !canAfford ? (
                        <div className="text-xs text-rose-300">
                          {t('shop.notEnough')} {Math.round(u.price - player.money).toLocaleString()} {t('shop.coins')}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400">{t('shop.clickToInstall')}</div>
                      )}
                      <button
                        onClick={() => handleBuy(u)}
                        disabled={locked || !canAfford || busy === u.id}
                        className="btn-primary px-4 py-2 text-sm"
                      >
                        <Gauge size={14} /> {t('shop.install')}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
