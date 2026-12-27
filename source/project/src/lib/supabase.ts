import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase env vars are missing');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

export type Player = {
  id: string;
  telegram_user_id: number;
  telegram_username: string | null;
  name: string;
  money: number;
  level: number;
  xp: number;
  fuel: number;
  condition: number;
  selected_car_id: string | null;
  completed_orders: number;
  total_earnings: number;
  rating: number;
  created_at: string;
  updated_at: string;
};

export type CarCategory = 'economy' | 'sedan' | 'suv' | 'luxury' | 'sport' | 'electric' | 'van';

export type Car = {
  id: string;
  name: string;
  brand: string;
  category: CarCategory;
  seats: number;
  price: number;
  photo_url: string;
  fuel_capacity: number;
  fuel_consumption: number;
  repair_cost: number;
  fare_bonus: number;
  required_level: number;
  speed: number;
  comfort: number;
  tier: number;
};

export type PlayerCar = {
  id: string;
  player_id: string;
  car_id: string;
  purchased_at: string;
};

export type Order = {
  id: string;
  player_id: string;
  passenger_name: string;
  passengers: number;
  distance_km: number;
  fare: number;
  tip: number;
  rating_reward: number;
  xp_reward: number;
  created_at: string;
};

export type OrderHistory = {
  id: string;
  player_id: string;
  passenger_name: string;
  distance_km: number;
  fare: number;
  tip: number;
  xp_earned: number;
  car_name: string | null;
  completed_at: string;
};

export type Upgrade = {
  id: string;
  name: string;
  description: string;
  category: 'fuel' | 'comfort' | 'earnings' | 'durability';
  price: number;
  required_level: number;
  effect_type: 'fuel_capacity' | 'fuel_consumption' | 'condition_drop' | 'fare_bonus' | 'vip_chance';
  effect_value: number;
  icon: string;
  tier: number;
};

export type PlayerUpgrade = {
  id: string;
  player_id: string;
  upgrade_id: string;
  purchased_at: string;
};
