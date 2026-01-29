export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  variant?: string;
  isVeg?: boolean;
}

export interface Order {
  id: string;
  table_number: string | null;
  customer_name: string | null;
  items: CartItem[];
  total_amount: number;
  status: 'pending' | 'preparing' | 'completed' | 'cancelled';
  notes: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}
