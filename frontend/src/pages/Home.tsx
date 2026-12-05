import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Product } from '../types';
import { filterProducts, sortProducts, type SortKey } from '../utils';
import ProductCard from '../components/ProductCard';

const gradeCodes = ['A', 'B', 'C', 'Parts'];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [sort, setSort] = useState<SortKey>('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .listProducts()
      .then(setProducts)
      .catch((e) => setError(String(e.message ?? e)));
    api
      .categoriesGrades()
      .then((d) => setCategories(d.categories))
      .catch(() => undefined);
  }, []);

  const visible = sortProducts(filterProducts(products, search, category, grade), sort);

  if (error) return <p className="form-error">{error}</p>;

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          placeholder="Tìm theo tên thiết bị..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Tìm theo tên"
          data-testid="search-input"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Lọc theo loại"
          data-testid="category-filter"
        >
          <option value="">Tất cả loại</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          aria-label="Lọc theo grade"
          data-testid="grade-filter"
        >
          <option value="">Tất cả grade</option>
          {gradeCodes.map((g) => (
            <option key={g} value={g}>
              Grade {g}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="Sắp xếp"
          data-testid="sort-select"
        >
          <option value="">Mặc định</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
          <option value="battery-desc">Pin cao nhất</option>
          <option value="battery-asc">Pin thấp nhất</option>
        </select>
      </div>
      {visible.length === 0 ? (
        <p className="empty">Không có thiết bị nào khớp bộ lọc.</p>
      ) : (
        <div className="grid" data-testid="product-grid">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </>
  );
}
