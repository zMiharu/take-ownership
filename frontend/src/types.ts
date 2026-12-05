export interface Product {
  id: string;
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null;
  sold_out: boolean;
}

export interface OrderLine {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  code: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
  items: OrderLine[];
}

export interface CartLine {
  id: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
}
