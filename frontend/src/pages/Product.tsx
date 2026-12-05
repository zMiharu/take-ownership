import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, imageUrl } from '../api';
import type { Product } from '../types';
import { useCart } from '../cart';
import Money from '../components/Money';
import GradeBadge, { gradeInfo } from '../components/GradeBadge';
import BatteryBar from '../components/BatteryBar';

export default function Product() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  const cart = useCart();

  useEffect(() => {
    api
      .getProduct(id!)
      .then((p) => {
        setProduct(p);
        setQuantity(1);
      })
      .catch((e) => setError(String(e.message ?? e)));
  }, [id]);

  if (error) return <p className="form-error">{error}</p>;
  if (!product) return <p className="empty">Đang tải...</p>;

  const info = gradeInfo(product.grade);
  const max = Math.max(1, Math.min(product.stock, 10));
  const canAdd = !product.sold_out && quantity >= 1 && quantity <= product.stock;

  const addToCart = () => {
    if (!canAdd) return;
    cart.add(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
      },
      quantity,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="product-detail">
      <div className="card-photo">
        {imageUrl(product.image) ? (
          <img src={imageUrl(product.image)!} alt={product.name} />
        ) : (
          <div className="photo-placeholder">Không có ảnh</div>
        )}
      </div>
      <div>
        <div className="spec-row">
          <h1>{product.name}</h1>
          <GradeBadge grade={product.grade} />
        </div>
        <p className="grade-meaning">
          Tình trạng: {info.label} — {info.meaning}
        </p>
        <BatteryBar battery={product.battery} />
        <p className="description">{product.description}</p>
        <p>
          <Money vnd={product.price} />
        </p>
        <p className={`stock-note ${product.sold_out ? 'low' : ''}`} data-testid="stock-note">
          {product.sold_out ? 'Sold out' : `Còn ${product.stock} máy`}
        </p>
        <div className="quantity-row">
          <label>
            Số lượng
            <input
              type="number"
              min={1}
              max={max}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              disabled={product.sold_out}
              data-testid="quantity-input"
            />
          </label>
          <button onClick={addToCart} disabled={!canAdd} data-testid="add-to-cart">
            {product.sold_out ? 'Sold out' : 'Thêm vào giỏ'}
          </button>
          {added && <span>Đã thêm vào giỏ.</span>}
        </div>
      </div>
    </div>
  );
}
