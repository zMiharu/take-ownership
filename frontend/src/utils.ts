import type { Product } from './types';

/** Case-insensitive search by name, plus category and grade filters. */
export function filterProducts(
  products: Product[],
  search: string,
  category: string,
  grade: string,
): Product[] {
  const q = search.trim().toLowerCase();
  return products.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q)) return false;
    if (category && p.category !== category) return false;
    if (grade && p.grade !== grade) return false;
    return true;
  });
}

export type SortKey = '' | 'price-asc' | 'price-desc' | 'battery-asc' | 'battery-desc';

/** Sort a list of products by price or battery, leaving order unchanged when key is empty. */
export function sortProducts(products: Product[], sort: SortKey): Product[] {
  if (!sort) return products;
  const sorted = [...products];
  sorted.sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    // Products without a battery (accessories) always go last.
    const ba = a.battery ?? (sort === 'battery-asc' ? Infinity : -1);
    const bb = b.battery ?? (sort === 'battery-asc' ? Infinity : -1);
    if (sort === 'battery-asc') return ba - bb;
    if (sort === 'battery-desc') return bb - ba;
    return 0;
  });
  return sorted;
}

export function cartCount(lines: { quantity: number }[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(lines: { price: number; quantity: number }[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}
