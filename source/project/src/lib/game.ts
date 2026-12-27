import { supabase, type Player, type Car, type Order, type Upgrade, type PlayerUpgrade } from './supabase';
import { type TgUser, haptic, hapticNotify } from './telegram';

// XP needed to reach the NEXT level from the current one.
export const xpForLevel = (level: number): number => 100 * level + (level - 1) * 50;

export const levelFromXp = (xp: number): { level: number; xpIntoLevel: number; xpForNext: number } => {
  let level = 1;
  let remaining = xp;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level += 1;
  }
  return { level, xpIntoLevel: remaining, xpForNext: xpForLevel(level) };
};

const PASSENGER_NAMES = [
  'Anna', 'Max', 'Olivia', 'Liam', 'Sophia', 'Noah', 'Emma', 'Lucas',
  'Mia', 'Ethan', 'Isabella', 'Mason', 'Amelia', 'Logan', 'Harper',
  'James', 'Evelyn', 'Benjamin', 'Aria', 'Henry', 'Scarlett', 'Daniel',
  'Grace', 'Michael', 'Chloe', 'David', 'Zoe', 'Oscar', 'Lily', 'Leo',
];

const NEIGHBORHOODS = [
  'Downtown', 'Old Town', 'Riverside', 'Harbor', 'Sunset Hills',
  'Tech Park', 'Greenwood', 'Airport', 'Stadium', 'University',
];

const VIP_NAMES = [
  'Mr. Sterling', 'Ms. Vanderbilt', 'Dr. Rothschild', 'CEO Petrov',
  'Duchess Kensington', 'Mr. Goldberg', 'Lady Ashford', 'Baron Von Hagen',
];

const VIP_NEIGHBORHOODS = [
  'Beverly Hills', 'Penthouse District', 'Private Airport', 'Gold Coast',
];

// Heuristic: an order counts as VIP when its fare is at least this multiple
// of the distance-based baseline. Used to render the VIP badge in the UI.
export const VIP_FARE_THRESHOLD_MULT = 3;

const rand = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const loadOrCreatePlayer = async (user: TgUser): Promise<Player> => {
  const { data: existing } = await supabase
    .from('players')
    .select('*')
    .eq('telegram_user_id', user.id)
    .maybeSingle();

  if (existing) return existing as Player;

  const name = user.first_name
    ? user.first_name + (user.last_name ? ` ${user.last_name}` : '')
    : (user.username ?? 'Driver');

  const { data: created, error } = await supabase
    .from('players')
    .insert({
      telegram_user_id: user.id,
      telegram_username: user.username ?? null,
      name,
      money: 500,
      level: 1,
      xp: 0,
      fuel: 100,
      condition: 100,
      selected_car_id: null,
      completed_orders: 0,
      total_earnings: 0,
      rating: 5.0,
    })
    .select()
    .maybeSingle();

  if (error || !created) {
    // Race condition: another request created it. Re-fetch.
    const { data: refetched } = await supabase
      .from('players')
      .select('*')
      .eq('telegram_user_id', user.id)
      .maybeSingle();
    if (refetched) return refetched as Player;
    throw new Error('Не удалось создать игрока: ' + (error?.message ?? 'unknown'));
  }

  // Give the starter car (Lada Granta, free) to new players.
  const { data: starter } = await supabase
    .from('cars')
    .select('id')
    .eq('name', 'Granta')
    .maybeSingle();

  if (starter) {
    await supabase
      .from('player_cars')
      .insert({ player_id: created.id, car_id: starter.id });
    await supabase
      .from('players')
      .update({ selected_car_id: starter.id, updated_at: new Date().toISOString() })
      .eq('id', created.id);
    created.selected_car_id = starter.id;
  }

  return created as Player;
};

export const loadCars = async (): Promise<Car[]> => {
  const { data, error } = await supabase.from('cars').select('*').order('tier', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Car[];
};

export const loadOwnedCarIds = async (playerId: string): Promise<Set<string>> => {
  const { data, error } = await supabase
    .from('player_cars')
    .select('car_id')
    .eq('player_id', playerId);
  if (error) throw new Error(error.message);
  return new Set((data ?? []).map((r) => r.car_id as string));
};

export type PlayerSummary = {
  player: Player;
  ownedCarIds: Set<string>;
};

export const loadPlayerSummary = async (user: TgUser): Promise<PlayerSummary & { cars: Car[] }> => {
  const player = await loadOrCreatePlayer(user);
  const [cars, ownedCarIds] = await Promise.all([
    loadCars(),
    loadOwnedCarIds(player.id),
  ]);
  return { player, cars, ownedCarIds };
};

// ---- Orders ----

export const loadOrders = async (playerId: string): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('player_id', playerId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Order[];
};

export const generateOrders = async (
  player: Player,
  car: Car | null,
  ownedUpgrades: Upgrade[] = []
): Promise<Order[]> => {
  // Clear existing pending orders, then create a fresh batch.
  await supabase.from('orders').delete().eq('player_id', player.id);

  // Base VIP chance is 8%; each vip_chance upgrade adds its effect_value.
  const vipChance = ownedUpgrades
    .filter((u) => u.effect_type === 'vip_chance')
    .reduce((sum, u) => sum + u.effect_value, 0.08);

  const count = randInt(3, 5);
  const rows: Omit<Order, 'id' | 'created_at'>[] = [];

  for (let i = 0; i < count; i++) {
    const isVip = Math.random() < vipChance;
    const distance = isVip ? randInt(8, 35) : randInt(2, 28);
    // Base fare scales with distance; car fare_bonus adds a percentage.
    const base = distance * randInt(8, 14);
    const bonusPct = car ? car.fare_bonus : 0;
    // Comfort upgrades add to the fare bonus percentage.
    const comfortBonus = ownedUpgrades
      .filter((u) => u.effect_type === 'fare_bonus')
      .reduce((sum, u) => sum + u.effect_value, 0);
    const bonus = Math.round(base * ((bonusPct + comfortBonus) / 100));
    // VIP clients pay 3-7x the normal fare (not huge, but meaningful).
    const vipMult = isVip ? randInt(3, 7) : 1;
    const fare = (base + bonus) * vipMult;
    const tip = isVip
      ? randInt(20, Math.max(20, Math.round(fare * 0.15)))
      : Math.random() < 0.35
        ? randInt(5, Math.max(5, Math.round(fare * 0.2)))
        : 0;
    const passenger = isVip
      ? `${rand(VIP_NAMES)} (${rand(VIP_NEIGHBORHOODS)})`
      : `${rand(PASSENGER_NAMES)} (${rand(NEIGHBORHOODS)})`;
    const passengers = randInt(1, 6);
    const xpReward = Math.max(8, Math.round(distance * 1.5) * (isVip ? 2 : 1));
    rows.push({
      player_id: player.id,
      passenger_name: passenger,
      passengers,
      distance_km: distance,
      fare,
      tip,
      rating_reward: isVip ? 0.1 : 0.05,
      xp_reward: xpReward,
    });
  }

  const { data, error } = await supabase
    .from('orders')
    .insert(rows as never)
    .select()
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Order[];
};

// Detect whether an order is a VIP order based on its fare magnitude.
export const isVipOrder = (order: Order, car: Car | null): boolean => {
  const baseline = order.distance_km * 11; // midpoint of randInt(8,14)
  return order.fare >= baseline * VIP_FARE_THRESHOLD_MULT;
};

// ---- Driving skill (separate from XP level) ----
// Driving skill grows with every completed trip. Higher skill = happier
// passengers = better tips and comments. Starts at 0, caps at 100.
export const DRIVING_SKILL_KEY = 'taxi_driving_skill';

export const loadDrivingSkill = (): number => {
  try {
    const raw = localStorage.getItem(DRIVING_SKILL_KEY);
    return raw ? Math.min(100, Math.max(0, parseInt(raw, 10) || 0)) : 0;
  } catch {
    return 0;
  }
};

export const saveDrivingSkill = (skill: number): void => {
  try {
    localStorage.setItem(DRIVING_SKILL_KEY, String(Math.min(100, Math.max(0, Math.round(skill)))));
  } catch { /* ignore */ }
};

// Skill per-trip gain: starts at +1.5, tapers as you approach 100.
export const skillGain = (currentSkill: number): number => {
  if (currentSkill >= 100) return 0;
  return Math.max(0.3, 1.5 * (1 - currentSkill / 120));
};

// Skill boost tiers purchasable in the shop. Each tier gives an instant skill
// jump for a coin cost. Higher tiers require a higher player level.
export const SKILL_BOOST_TIERS = [
  { id: 'skill_10', label: '+10', boost: 10, price: 500, requiredLevel: 1 },
  { id: 'skill_25', label: '+25', boost: 25, price: 1500, requiredLevel: 3 },
  { id: 'skill_50', label: '+50', boost: 50, price: 4000, requiredLevel: 5 },
] as const;

export type SkillBoostResult = {
  success: boolean;
  message: string;
  newSkill: number;
  player?: Player;
};

export const buySkillBoost = async (
  player: Player,
  tier: (typeof SKILL_BOOST_TIERS)[number]
): Promise<SkillBoostResult> => {
  const currentSkill = loadDrivingSkill();
  if (currentSkill >= 100) {
    return { success: false, message: 'Уровень вождения уже максимален (100)!', newSkill: 100 };
  }
  if (player.level < tier.requiredLevel) {
    hapticNotify('error');
    return { success: false, message: `Требуется уровень ${tier.requiredLevel}.`, newSkill: currentSkill };
  }
  if (player.money < tier.price) {
    hapticNotify('error');
    return { success: false, message: `Недостаточно денег. Нужно ${tier.price} монет.`, newSkill: currentSkill };
  }

  const newSkill = Math.min(100, currentSkill + tier.boost);
  const newMoney = player.money - tier.price;

  const { data: updated, error } = await supabase
    .from('players')
    .update({ money: newMoney, updated_at: new Date().toISOString() })
    .eq('id', player.id)
    .select()
    .maybeSingle();

  if (error || !updated) {
    hapticNotify('error');
    return { success: false, message: 'Ошибка сохранения: ' + (error?.message ?? 'no row'), newSkill: currentSkill };
  }

  saveDrivingSkill(newSkill);
  hapticNotify('success');
  return {
    success: true,
    message: `Уровень вождения повышен на +${tier.boost}! Теперь: ${newSkill}/100`,
    newSkill,
    player: updated as Player,
  };
};

// Satisfaction 0–100 based on driving skill. Low skill → grumpy passengers,
// but there's always a lucky chance for a positive ride even at skill 0.
// At skill 0: satisfaction ~20-45, with ~20% chance of a good 65-85 ride.
// At skill 50: ~50-70. At skill 100: ~80-100.
export const passengerSatisfaction = (skill: number): number => {
  const base = 30 + (skill / 100) * 55; // 30 → 85
  const jitter = (Math.random() - 0.5) * 20;
  let result = base + jitter;

  // Lucky ride: even a rookie can occasionally impress a chill passenger.
  // Chance shrinks as skill improves (high-skill rides are already good).
  const luckyChance = Math.max(0.05, 0.2 * (1 - skill / 100));
  if (Math.random() < luckyChance) {
    result = 65 + Math.random() * 20; // 65-85
  }

  return Math.max(10, Math.min(100, Math.round(result)));
};

// Fare multiplier based on satisfaction. Unhappy passengers pay less, happy ones tip more.
// At satisfaction 0: 0.5x fare. At 50: 0.85x. At 80+: 1.0-1.2x.
export const satisfactionFareMultiplier = (satisfaction: number): number => {
  if (satisfaction >= 80) return 1 + (satisfaction - 80) / 100; // 1.0 → 1.2
  if (satisfaction >= 50) return 0.85;
  if (satisfaction >= 30) return 0.7;
  return 0.5;
};

export type CommentTone = 'bad' | 'ok' | 'good' | 'great';

export const commentTone = (satisfaction: number): CommentTone => {
  if (satisfaction < 35) return 'bad';
  if (satisfaction < 60) return 'ok';
  if (satisfaction < 80) return 'good';
  return 'great';
};

export type CompleteResult = {
  success: boolean;
  message: string;
  earned: number;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  satisfaction: number;
  comment: string;
  commentTone: CommentTone;
  newRating: number;
  ratingDelta: number;
};

// Check if the selected car has enough seats for the order's passengers.
export const carFitsOrder = (car: Car | null, order: Order): boolean => {
  if (!car) return order.passengers <= 4; // default car has 4 seats
  return car.seats >= order.passengers;
};

export const completeOrder = async (
  player: Player,
  car: Car | null,
  order: Order,
  ownedUpgrades: Upgrade[] = []
): Promise<CompleteResult> => {
  if (player.fuel <= 0) {
    hapticNotify('error');
    return {
      success: false,
      message: 'Бензин закончился. Заправьте машину!',
      earned: 0,
      xpEarned: 0,
      leveledUp: false,
      newLevel: player.level,
      satisfaction: 0,
      comment: '',
      commentTone: 'bad',
      newRating: player.rating,
      ratingDelta: 0,
    };
  }
  if (player.condition <= 5) {
    hapticNotify('error');
    return {
      success: false,
      message: 'Машина сломана. Срочно нужен ремонт!',
      earned: 0,
      xpEarned: 0,
      leveledUp: false,
      newLevel: player.level,
      satisfaction: 0,
      comment: '',
      commentTone: 'bad',
      newRating: player.rating,
      ratingDelta: 0,
    };
  }

  // Check if the car has enough seats for all passengers.
  if (!carFitsOrder(car, order)) {
    hapticNotify('error');
    const carSeats = car ? car.seats : 4;
    return {
      success: false,
      message: `В машине ${carSeats} мест, а пассажиров ${order.passengers}. Нужен автомобиль с ${order.passengers}+ местами!`,
      earned: 0,
      xpEarned: 0,
      leveledUp: false,
      newLevel: player.level,
      satisfaction: 0,
      comment: '',
      commentTone: 'bad',
      newRating: player.rating,
      ratingDelta: 0,
    };
  }

  const carConsumption = car ? car.fuel_consumption : 12;
  // Fuel-saving upgrades reduce consumption (stackable, min 4).
  const consumptionReduction = ownedUpgrades
    .filter((u) => u.effect_type === 'fuel_consumption')
    .reduce((sum, u) => sum + u.effect_value, 0);
  const consumption = Math.max(4, carConsumption + consumptionReduction);
  const fuelUsed = Math.min(player.fuel, consumption + order.distance_km * 0.4);
  // Condition drops a little per trip; more for longer trips.
  // Durability upgrades reduce the drop by a fraction (stackable).
  const conditionDropFactor = ownedUpgrades
    .filter((u) => u.effect_type === 'condition_drop')
    .reduce((sum, u) => sum + u.effect_value, 1);
  const conditionDrop = (1 + order.distance_km * 0.25) * Math.max(0.1, conditionDropFactor);

  // Driving skill affects passenger satisfaction and final fare.
  const skill = loadDrivingSkill();
  const satisfaction = passengerSatisfaction(skill);
  const fareMult = satisfactionFareMultiplier(satisfaction);
  const adjustedFare = Math.round(order.fare * fareMult);
  // Tip also scales with satisfaction.
  const adjustedTip = satisfaction >= 70
    ? Math.round(order.tip * (1 + (satisfaction - 70) / 60))
    : satisfaction < 40
      ? 0
      : order.tip;

  const earned = adjustedFare + adjustedTip;
  const newXp = player.xp + order.xp_reward;
  const before = levelFromXp(player.xp);
  const after = levelFromXp(newXp);
  const leveledUp = after.level > before.level;
  const levelUpBonus = leveledUp ? (after.level - before.level) * 200 : 0;

  // Grow driving skill.
  const newSkill = Math.min(100, skill + skillGain(skill));
  saveDrivingSkill(newSkill);

  // Rating changes based on satisfaction: happy passengers boost rating, unhappy lower it.
  // Penalties are gentle so stars drain slowly even on bad trips.
  const ratingDelta = satisfaction >= 70
    ? order.rating_reward
    : satisfaction >= 50
      ? order.rating_reward * 0.4
      : satisfaction >= 30
        ? -0.03
        : -0.05;
  const newRating = Math.max(1.0, Math.min(5.0, +(player.rating + ratingDelta).toFixed(2)));

  const newMoney = player.money + earned + levelUpBonus;
  const newCondition = Math.max(0, player.condition - conditionDrop);
  const newCompleted = player.completed_orders + 1;
  const newEarnings = player.total_earnings + earned;

  const { error: updateErr } = await supabase
    .from('players')
    .update({
      money: newMoney,
      xp: newXp,
      level: after.level,
      fuel: Math.max(0, player.fuel - fuelUsed),
      condition: newCondition,
      rating: newRating,
      completed_orders: newCompleted,
      total_earnings: newEarnings,
      updated_at: new Date().toISOString(),
    })
    .eq('id', player.id);

  if (updateErr) {
    hapticNotify('error');
    return {
      success: false,
      message: 'Ошибка сохранения: ' + updateErr.message,
      earned: 0,
      xpEarned: 0,
      leveledUp: false,
      newLevel: player.level,
      satisfaction: 0,
      comment: '',
      commentTone: 'bad',
      newRating: player.rating,
      ratingDelta: 0,
    };
  }

  await supabase.from('order_history').insert({
    player_id: player.id,
    passenger_name: order.passenger_name,
    distance_km: order.distance_km,
    fare: adjustedFare,
    tip: adjustedTip,
    xp_earned: order.xp_reward,
    car_name: car ? `${car.brand} ${car.name}` : null,
  });

  await supabase.from('orders').delete().eq('id', order.id);

  hapticNotify('success');
  return {
    success: true,
    message: leveledUp
      ? `Поездка завершена! +${earned} монет, +${order.xp_reward} XP. Новый уровень: ${after.level}! Бонус: +${levelUpBonus}`
      : `Поездка завершена! +${earned} монет, +${order.xp_reward} XP`,
    earned,
    xpEarned: order.xp_reward,
    leveledUp,
    newLevel: after.level,
    satisfaction,
    comment: '', // filled by caller using i18n
    commentTone: commentTone(satisfaction),
    newRating,
    ratingDelta: +(newRating - player.rating).toFixed(2),
  };
};

// ---- Garage ----

export const buyCar = async (
  player: Player,
  car: Car
): Promise<{ success: boolean; message: string; player?: Player }> => {
  if (player.money < car.price) {
    hapticNotify('error');
    return { success: false, message: 'Недостаточно денег для покупки.' };
  }
  if (player.level < car.required_level) {
    hapticNotify('error');
    return { success: false, message: `Требуется уровень ${car.required_level}.` };
  }

  const { error: insertErr } = await supabase
    .from('player_cars')
    .insert({ player_id: player.id, car_id: car.id });
  if (insertErr) {
    if (insertErr.code === '23505') {
      return { success: false, message: 'Эта машина уже у вас есть.' };
    }
    hapticNotify('error');
    return { success: false, message: 'Ошибка: ' + insertErr.message };
  }

  const newMoney = player.money - car.price;
  const { data: updated, error: updateErr } = await supabase
    .from('players')
    .update({
      money: newMoney,
      selected_car_id: car.id,
      updated_at: new Date().toISOString(),
    })
    .eq('id', player.id)
    .select()
    .maybeSingle();

  if (updateErr || !updated) {
    hapticNotify('error');
    return { success: false, message: 'Ошибка сохранения: ' + (updateErr?.message ?? 'no row') };
  }

  hapticNotify('success');
  return {
    success: true,
    message: `${car.brand} ${car.name} куплена и выбрана!`,
    player: updated as Player,
  };
};

export const selectCar = async (
  playerId: string,
  carId: string
): Promise<{ success: boolean; message: string }> => {
  const { error } = await supabase
    .from('players')
    .update({ selected_car_id: carId, updated_at: new Date().toISOString() })
    .eq('id', playerId);
  if (error) {
    hapticNotify('error');
    return { success: false, message: 'Ошибка: ' + error.message };
  }
  haptic('medium');
  return { success: true, message: 'Машина выбрана.' };
};

// ---- Refuel & Repair ----

export const refuel = async (
  player: Player,
  car: Car | null,
  amount: number
): Promise<{ success: boolean; message: string; player?: Player }> => {
  const capacity = car ? car.fuel_capacity : 100;
  const space = capacity - player.fuel;
  if (space <= 0) {
    return { success: false, message: 'Бак уже полный.' };
  }
  const toAdd = Math.min(amount, space);
  // Fuel price: 3 per unit.
  const cost = Math.round(toAdd * 3);
  if (player.money < cost) {
    hapticNotify('error');
    return { success: false, message: `Нужно ${cost} монет на заправку.` };
  }

  const { data: updated, error } = await supabase
    .from('players')
    .update({
      money: player.money - cost,
      fuel: player.fuel + toAdd,
      updated_at: new Date().toISOString(),
    })
    .eq('id', player.id)
    .select()
    .maybeSingle();

  if (error || !updated) {
    hapticNotify('error');
    return { success: false, message: 'Ошибка: ' + (error?.message ?? 'no row') };
  }

  hapticNotify('success');
  return {
    success: true,
    message: `Заправлено ${toAdd.toFixed(0)} ед. за ${cost} монет.`,
    player: updated as Player,
  };
};

export const repair = async (
  player: Player,
  car: Car | null
): Promise<{ success: boolean; message: string; player?: Player }> => {
  if (player.condition >= 100) {
    return { success: false, message: 'Машина в идеальном состоянии.' };
  }
  const repairUnitCost = car ? car.repair_cost : 50;
  const missing = 100 - player.condition;
  const cost = Math.round(repairUnitCost * (missing / 100) * 3);
  if (player.money < cost) {
    hapticNotify('error');
    return { success: false, message: `Нужно ${cost} монет на ремонт.` };
  }

  const { data: updated, error } = await supabase
    .from('players')
    .update({
      money: player.money - cost,
      condition: 100,
      updated_at: new Date().toISOString(),
    })
    .eq('id', player.id)
    .select()
    .maybeSingle();

  if (error || !updated) {
    hapticNotify('error');
    return { success: false, message: 'Ошибка: ' + (error?.message ?? 'no row') };
  }

  hapticNotify('success');
  return {
    success: true,
    message: `Машина отремонтирована за ${cost} монет.`,
    player: updated as Player,
  };
};

// ---- Leaderboard ----

export const loadLeaderboard = async (limit = 50): Promise<Player[]> => {
  const { data, error } = await supabase
    .from('players')
    .select('*')
    .order('total_earnings', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as Player[];
};

// ---- Upgrades shop ----

export const loadUpgrades = async (): Promise<Upgrade[]> => {
  const { data, error } = await supabase
    .from('upgrades')
    .select('*')
    .order('tier', { ascending: true })
    .order('price', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Upgrade[];
};

export const loadOwnedUpgradeIds = async (playerId: string): Promise<Set<string>> => {
  const { data, error } = await supabase
    .from('player_upgrades')
    .select('upgrade_id')
    .eq('player_id', playerId);
  if (error) throw new Error(error.message);
  return new Set((data ?? []).map((r) => (r as PlayerUpgrade).upgrade_id as string));
};

export const buyUpgrade = async (
  player: Player,
  upgrade: Upgrade
): Promise<{ success: boolean; message: string; player?: Player }> => {
  if (player.money < upgrade.price) {
    hapticNotify('error');
    return { success: false, message: 'Недостаточно денег для покупки.' };
  }
  if (player.level < upgrade.required_level) {
    hapticNotify('error');
    return { success: false, message: `Требуется уровень ${upgrade.required_level}.` };
  }

  const { error: insertErr } = await supabase
    .from('player_upgrades')
    .insert({ player_id: player.id, upgrade_id: upgrade.id });
  if (insertErr) {
    if (insertErr.code === '23505') {
      return { success: false, message: 'Этот доп уже установлен.' };
    }
    hapticNotify('error');
    return { success: false, message: 'Ошибка: ' + insertErr.message };
  }

  const newMoney = player.money - upgrade.price;
  const { data: updated, error: updateErr } = await supabase
    .from('players')
    .update({ money: newMoney, updated_at: new Date().toISOString() })
    .eq('id', player.id)
    .select()
    .maybeSingle();

  if (updateErr || !updated) {
    hapticNotify('error');
    return { success: false, message: 'Ошибка сохранения: ' + (updateErr?.message ?? 'no row') };
  }

  hapticNotify('success');
  return {
    success: true,
    message: `${upgrade.name} установлена!`,
    player: updated as Player,
  };
};

// Aggregate effective upgrade effects for a player (used by other systems).
export const upgradeEffects = (upgrades: Upgrade[]) => {
  const sum = (type: Upgrade['effect_type']) =>
    upgrades.filter((u) => u.effect_type === type).reduce((s, u) => s + u.effect_value, 0);
  return {
    fuelCapacityBonus: sum('fuel_capacity'),
    fuelConsumptionDelta: sum('fuel_consumption'),
    conditionDropFactor: sum('condition_drop'),
    fareBonusPct: sum('fare_bonus'),
    vipChanceBonus: sum('vip_chance'),
  };
};
