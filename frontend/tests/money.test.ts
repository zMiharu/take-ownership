import { describe, expect, it } from 'vitest';
import { formatMoney, displayShippingFee } from '../src/money';
import { cartCount, cartSubtotal, filterProducts, sortProducts } from '../src/utils';
import type { Product } from '../src/types';

describe('formatMoney', () => {
  it('formats 190000 as 190.000 ₫', () => {
    expect(formatMoney(190_000)).toBe('190.000 ₫');
  });

  it('formats 14900000 with all groups', () => {
    expect(formatMoney(14_900_000)).toBe('14.900.000 ₫');
  });

  it('formats zero', () => {
    expect(formatMoney(0)).toBe('0 ₫');
  });
});

describe('displayShippingFee (mirror of backend rule)', () => {
  it('charges 30.000 below 500.000', () => {
    expect(displayShippingFee(190_000)).toBe(30_000);
  });

  it('is free from 500.000', () => {
    expect(displayShippingFee(500_000)).toBe(0);
    expect(displayShippingFee(1_000_000)).toBe(0);
  });
});

const products: Product[] = [
  {
    id: 'd01',
    name: 'MacBook Air M1',
    category: 'laptop',
    grade: 'A',
    battery: 92,
    price: 14_900_000,
    stock: 4,
    description: '',
    image: null,
    sold_out: false,
  },
  {
    id: 'd04',
    name: 'iPhone 13 Pro',
    category: 'dien-thoai',
    grade: 'A',
    battery: 89,
    price: 13_500_000,
    stock: 3,
    description: '',
    image: null,
    sold_out: false,
  },
  {
    id: 'd09',
    name: 'Sạc USB-C 20 W',
    category: 'phu-kien',
    grade: 'A',
    battery: null,
    price: 190_000,
    stock: 30,
    description: '',
    image: null,
    sold_out: false,
  },
];

describe('filterProducts', () => {
  it('searches case-insensitively by name', () => {
    expect(filterProducts(products, 'MACBOOK', '', '').map((p) => p.id)).toEqual([
      'd01',
    ]);
    expect(filterProducts(products, 'iphone', '', '').map((p) => p.id)).toEqual([
      'd04',
    ]);
  });

  it('filters by category', () => {
    expect(
      filterProducts(products, '', 'phu-kien', '').map((p) => p.id),
    ).toEqual(['d09']);
  });

  it('filters by grade', () => {
    expect(filterProducts(products, '', '', 'A').length).toBe(3);
    expect(filterProducts(products, '', '', 'B').length).toBe(0);
  });
});

describe('cart math', () => {
  it('counts every unit', () => {
    expect(
      cartCount([
        { quantity: 2 },
        { quantity: 3 },
      ]),
    ).toBe(5);
  });

  it('computes the subtotal', () => {
    expect(
      cartSubtotal([
        { price: 190_000, quantity: 1 },
        { price: 14_900_000, quantity: 2 },
      ]),
    ).toBe(29_990_000);
  });
});

describe('sortProducts', () => {
  it('sorts by price ascending', () => {
    const ids = sortProducts(products, 'price-asc').map((p) => p.id);
    expect(ids).toEqual(['d09', 'd04', 'd01']);
  });

  it('sorts by price descending', () => {
    const ids = sortProducts(products, 'price-desc').map((p) => p.id);
    expect(ids).toEqual(['d01', 'd04', 'd09']);
  });

  it('sorts by battery descending, accessories last', () => {
    const ids = sortProducts(products, 'battery-desc').map((p) => p.id);
    // d01=92, d04=89, d09=null → goes last
    expect(ids).toEqual(['d01', 'd04', 'd09']);
  });

  it('sorts by battery ascending, accessories last', () => {
    const ids = sortProducts(products, 'battery-asc').map((p) => p.id);
    // d04=89 < d01=92, d09=null → last
    expect(ids).toEqual(['d04', 'd01', 'd09']);
  });

  it('leaves order unchanged when sort is empty', () => {
    const ids = sortProducts(products, '').map((p) => p.id);
    expect(ids).toEqual(['d01', 'd04', 'd09']);
  });
});
