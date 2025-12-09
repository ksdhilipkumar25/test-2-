export interface Medicine {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  imageUrl: string;
  inStock: boolean;
}

export interface CartItem extends Medicine {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered';
}

export enum ViewMode {
  SHOP = 'SHOP',
  ADMIN = 'ADMIN',
  ORDERS = 'ORDERS',
  CHECKOUT = 'CHECKOUT'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
}