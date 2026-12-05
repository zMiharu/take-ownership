import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../cart';
import { cartSubtotal } from '../utils';
import { displayShippingFee } from '../money';
import { imageUrl } from '../api';
import Money from '../components/Money';

export default function Cart() {
  const { lines, setQuantity, remove } = useCart();
  const navigate = useNavigate();
  const subtotal = cartSubtotal(lines);
  const shipping = displayShippingFee(subtotal);
  const total = subtotal + shipping;

  if (lines.length === 0) {
    return (
      <div className="cart-page">
        <h1>Giỏ hàng</h1>
        <p className="empty">Giỏ hàng đang trống.</p>
        <Link to="/">
          <button>Về cửa hàng</button>
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Giỏ hàng</h1>
      {lines.map((line) => (
        <div className="cart-line" key={line.id} data-testid={`cart-line-${line.id}`}>
          {imageUrl(line.image) && <img src={imageUrl(line.image)!} alt={line.name} />}
          <span>{line.name}</span>
          <input
            type="number"
            min={1}
            value={line.quantity}
            onChange={(e) => setQuantity(line.id, Number(e.target.value))}
            aria-label={`Số lượng ${line.name}`}
            data-testid={`cart-qty-${line.id}`}
          />
          <Money vnd={line.price * line.quantity} />
          <button className="danger" onClick={() => remove(line.id)} data-testid={`cart-remove-${line.id}`}>
            Xóa
          </button>
        </div>
      ))}
      <div className="cart-totals">
        <div className="row">
          <span>Tạm tính</span>
          <Money vnd={subtotal} />
        </div>
        <div className="row">
          <span>Phí ship</span>
          <span>{shipping === 0 ? 'Miễn phí' : <Money vnd={shipping} />}</span>
        </div>
        <div className="row">
          <strong>Tổng cộng</strong>
          <Money vnd={total} />
        </div>
      </div>
      <p>
        <button onClick={() => navigate('/checkout')} data-testid="go-checkout">
          Đặt hàng
        </button>
      </p>
    </div>
  );
}
