export type UserRole = 'user' | 'admin' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  profile_picture?: string;
  role: 'admin' | 'user';
}

export type Category = 'breakfast' | 'lunch' | 'snacks' | 'beverages';
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  day: DayOfWeek;
  image_url: string;
  is_available: boolean;
  is_veg: boolean;
  preparation_time?: number;
  rating?: number;
  rating_count?: number;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export type PaymentMethod = 'upi' | 'cash';
export type PaymentStatus = 'pending' | 'paid' | 'failed';
export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'cancelled';

export interface Order {
  id: string;
  user_id: string;
  items: CartItem[];
  total_amount: number;
  payment_method: 'upi' | 'cash';
  order_status: 'placed' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  cancelled_by?: 'admin' | 'user';
  created_at: number; // Unix timestamp
  total_prep_time: number; // Max preparation time of items in minutes
}
