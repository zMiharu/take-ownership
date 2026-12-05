import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../cart';

export default function Header() {
  const { count } = useCart();
  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand" data-testid="brand-link">
          Take <span className="brand-accent">Ownership</span>
        </Link>
        <nav className="nav">
          <NavLink to="/" end>
            Cửa hàng
          </NavLink>
          <NavLink to="/admin/products">Quản lý</NavLink>
          <Link to="/cart" className="cart-link" data-testid="cart-link">
            Giỏ hàng
            <span className="cart-count" data-testid="cart-count">
              {count}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
