import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../cart';
import { cartSubtotal } from '../utils';
import { displayShippingFee } from '../money';
import Money from '../components/Money';

interface Errors {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export default function Checkout() {
  const { lines, clear } = useCart();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const subtotal = cartSubtotal(lines);
  const shipping = displayShippingFee(subtotal);

  if (lines.length === 0) {
    return (
      <div className="panel">
        <h1>Thanh toán</h1>
        <p className="empty">Giỏ hàng trống, không thể đặt hàng.</p>
      </div>
    );
  }

  const placeOrder = async () => {
    // Every field is required: show errors and create no order otherwise.
    const next: Errors = {};
    if (!name.trim()) next.name = 'Vui lòng nhập tên.';
    if (!phone.trim()) next.phone = 'Vui lòng nhập số điện thoại.';
    if (!email.trim()) next.email = 'Vui lòng nhập email.';
    if (!address.trim()) next.address = 'Vui lòng nhập địa chỉ.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    setServerError('');
    try {
      const order = await api.createOrder({
        name,
        phone,
        email,
        address,
        items: lines.map((l) => ({ product_id: l.id, quantity: l.quantity })),
      });
      clear();
      navigate(`/confirmation/${order.code}`, { state: { order } });
    } catch (e) {
      setServerError(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  const field = (
    key: keyof Errors,
    label: string,
    value: string,
    setValue: (v: string) => void,
    type = 'text',
    testid: string,
  ) => (
    <label>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        data-testid={testid}
      />
      {errors[key] && <p className="field-error">{errors[key]}</p>}
    </label>
  );

  return (
    <div className="panel">
      <h1>Thanh toán</h1>
      <p>
        Tạm tính <Money vnd={subtotal} /> + ship{' '}
        {shipping === 0 ? 'miễn phí' : <Money vnd={shipping} />} ={' '}
        <Money vnd={subtotal + shipping} />
      </p>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          void placeOrder();
        }}
      >
        {field('name', 'Họ và tên', name, setName, 'text', 'checkout-name')}
        {field('phone', 'Số điện thoại', phone, setPhone, 'tel', 'checkout-phone')}
        {field('email', 'Email', email, setEmail, 'email', 'checkout-email')}
        <label>
          Địa chỉ
          <textarea
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            data-testid="checkout-address"
          />
          {errors.address && <p className="field-error">{errors.address}</p>}
        </label>
        {serverError && <p className="form-error">{serverError}</p>}
        <button type="submit" disabled={busy} data-testid="place-order">
          {busy ? 'Đang đặt hàng...' : 'Đặt hàng'}
        </button>
      </form>
    </div>
  );
}
