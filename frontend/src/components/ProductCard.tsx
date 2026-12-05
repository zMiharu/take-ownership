import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { imageUrl } from '../api';
import Money from './Money';
import GradeBadge from './GradeBadge';
import BatteryBar from './BatteryBar';

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/product/${product.id}`} className="card" data-testid={`product-card-${product.id}`}>
      <div className="card-photo">
        {imageUrl(product.image) ? (
          <img src={imageUrl(product.image)!} alt={product.name} loading="lazy" />
        ) : (
          <div className="photo-placeholder">Không có ảnh</div>
        )}
        {product.sold_out && (
          <span className="sold-out" data-testid={`sold-out-${product.id}`}>
            Sold out
          </span>
        )}
      </div>
      <div className="card-body">
        <div className="card-title">
          <h3>{product.name}</h3>
          <GradeBadge grade={product.grade} />
        </div>
        <BatteryBar battery={product.battery} />
        <Money vnd={product.price} />
      </div>
    </Link>
  );
}
