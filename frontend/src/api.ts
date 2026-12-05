import type { Order, Product } from './types';

async function get<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} failed: ${res.status}`);
  return res.json();
}

async function send<T>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    let detail = `${res.status}`;
    try {
      const data = await res.json();
      detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data);
    } catch {
      /* keep status */
    }
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  listProducts: () => get<Product[]>('/api/products'),
  getProduct: (id: string) => get<Product>(`/api/products/${id}`),
  createOrder: (payload: {
    name: string;
    phone: string;
    email: string;
    address: string;
    items: { product_id: string; quantity: number }[];
  }) => send<Order>('/api/orders', 'POST', payload),
  listOrders: () => get<Order[]>('/api/orders'),
  getOrderByCode: (code: string) => get<Order>(`/api/orders/code/${code}`),
  addProduct: (payload: Partial<Product>) =>
    send<Product>('/api/products', 'POST', payload),
  editProduct: (id: string, payload: Partial<Product>) =>
    send<Product>(`/api/products/${id}`, 'PUT', payload),
  listImages: () => get<string[]>('/api/images'),
  categoriesGrades: () =>
    get<{
      categories: { slug: string; name: string }[];
      grades: { code: string; name: string }[];
    }>('/api/categories-grades'),
};

/** The `image` field is a path relative to `seed/`. */
export function imageUrl(image: string | null): string | undefined {
  return image ? `/seed/${image}` : undefined;
}
