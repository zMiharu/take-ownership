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

export function cartCount(lines: { quantity: number }[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(lines: { price: number; quantity: number }[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}
