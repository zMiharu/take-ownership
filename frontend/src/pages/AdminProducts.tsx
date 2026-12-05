import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Product } from '../types';
import Money from '../components/Money';
import GradeBadge from '../components/GradeBadge';
import BatteryBar from '../components/BatteryBar';

const GRADES = ['A', 'B', 'C', 'Parts'];

interface FormState {
  name: string;
  category: string;
  grade: string;
  battery: string;
  price: string;
  stock: string;
  description: string;
  image: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: '',
  price: '',
  stock: '',
  description: '',
  image: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null); // null = closed, '' = new
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState('');

  const refresh = () =>
    api.listProducts().then(setProducts).catch((e) => setError(String(e.message ?? e)));

  useEffect(() => {
    void refresh();
    api
      .categoriesGrades()
      .then((d) => setCategories(d.categories))
      .catch(() => undefined);
    api
      .listImages()
      .then(setImages)
      .catch(() => undefined);
  }, []);

  const openNew = () => {
    setEditing('');
    setForm(EMPTY_FORM);
    setError('');
  };

  const openEdit = (p: Product) => {
    setEditing(p.id);
    setForm({
      name: p.name,
      category: p.category,
      grade: p.grade,
      battery: p.battery === null ? '' : String(p.battery),
      price: String(p.price),
      stock: String(p.stock),
      description: p.description,
      image: p.image ?? '',
    });
    setError('');
  };

  const save = async () => {
    const battery = form.battery === '' ? null : Number(form.battery);
    const payload = {
      name: form.name,
      category: form.category,
      grade: form.grade,
      battery,
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description,
      image: form.image || null,
    };
    if (!form.name || !Number.isFinite(payload.price) || !Number.isFinite(payload.stock)) {
      setError('Cần nhập tên, giá và số lượng hợp lệ.');
      return;
    }
    try {
      if (editing === '') {
        await api.addProduct(payload);
      } else if (editing) {
        await api.editProduct(editing, payload);
      }
      setEditing(null);
      await refresh();
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  };

  const set = (key: keyof FormState, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <>
      <div className="admin-tabs">
        <Link to="/admin/products" className="active">
          Sản phẩm
        </Link>
        <Link to="/admin/orders">Đơn hàng</Link>
      </div>
      <div className="panel">
        <h1>Sản phẩm</h1>
        <button onClick={openNew} data-testid="add-product">
          Thêm sản phẩm
        </button>
        {error && <p className="form-error">{error}</p>}
        {editing !== null && (
          <form
            className="form"
            style={{ margin: '18px 0' }}
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
            data-testid="product-form"
          >
            <h2>{editing === '' ? 'Thêm sản phẩm mới' : `Sửa ${form.name}`}</h2>
            <label>
              Tên
              <input value={form.name} onChange={(e) => set('name', e.target.value)} data-testid="form-name" />
            </label>
            <label>
              Loại
              <select value={form.category} onChange={(e) => set('category', e.target.value)} data-testid="form-category">
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Grade
              <select value={form.grade} onChange={(e) => set('grade', e.target.value)} data-testid="form-grade">
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Pin (%, để trống cho phụ kiện)
              <input
                type="number"
                min={0}
                max={100}
                value={form.battery}
                onChange={(e) => set('battery', e.target.value)}
                data-testid="form-battery"
              />
            </label>
            <label>
              Giá (VND)
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                data-testid="form-price"
              />
            </label>
            <label>
              Số lượng
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => set('stock', e.target.value)}
                data-testid="form-stock"
              />
            </label>
            <label>
              Mô tả
              <textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} />
            </label>
            <label>
              Ảnh
              <select value={form.image} onChange={(e) => set('image', e.target.value)} data-testid="form-image">
                <option value="">Không có ảnh</option>
                {images.map((img) => (
                  <option key={img} value={img}>
                    {img}
                  </option>
                ))}
              </select>
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" data-testid="save-product">
                Lưu
              </button>
              <button type="button" className="secondary" onClick={() => setEditing(null)}>
                Hủy
              </button>
            </div>
          </form>
        )}
        <table data-testid="admin-products-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên</th>
              <th>Grade</th>
              <th>Pin</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} data-testid={`admin-product-row-${p.id}`}>
                <td className="mono">{p.id}</td>
                <td>{p.name}</td>
                <td>
                  <GradeBadge grade={p.grade} />
                </td>
                <td>
                  <BatteryBar battery={p.battery} />
                </td>
                <td>
                  <Money vnd={p.price} />
                </td>
                <td className="mono">{p.stock}</td>
                <td>
                  <button className="secondary" onClick={() => openEdit(p)}>
                    Sửa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
