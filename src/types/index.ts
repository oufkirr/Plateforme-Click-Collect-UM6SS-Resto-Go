export type UserRole = 'student' | 'admin';

export type OrderStatus = 'pending' | 'ready' | 'completed' | 'cancelled';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  wallet_balance: number;
  created_at?: string;
}

export interface Meal {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  stock_count: number;
  category: 'plat' | 'entree' | 'dessert' | 'boisson';
}

export interface TimeSlot {
  id: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  current_bookings: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  meal_id: string;
  quantity: number;
  unit_price: number;
  meal?: Meal;
}

export interface Order {
  id: string;
  user_id: string;
  user_email?: string;
  time_slot_id: string;
  time_slot?: TimeSlot;
  total_price: number;
  status: OrderStatus;
  qr_code_hash: string;
  created_at: string;
  items: OrderItem[];
}
