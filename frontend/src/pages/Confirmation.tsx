import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api';
import type { Order } from '../types';
import Money from '../components/Money';

export default function Confirmation() {
  const { code } = useParams<{ code: string }>();
  const location = useLocation() as { state?: { order?: Order } };
  const [order, setOrder] = useState<Order | null>(location.state?.order ?? null);

  useEffect(() => {
    if (!order && code) {
      api
        .getOrderByCode(code)
        .then(setOrder)
        .catch(() => setOrder(null));
    }
  }, [code, order]);

  if (!order) {
    return (
      <div className="panel">
        <h1>Đặt hàng</h1>
        <p className="empty">Không tìm thấy đơn hàng {code}.</p>
        <Link to="/">
          <button>Về cửa hàng</button>
        </Link>
      </div>
    );
  }

  return (
    <div className="panel confirmation">
      <p className="tagline">Cảm ơn bạn đã tin dùng Take Ownership.</p>
      <p>Mã đơn hàng của bạn:</p>
      <p className="code" data-testid="order-code">
        {order.code}
      </p>
      <p>
        Tổng cộng: <Money vnd={order.total} />
      </p>
      <Link to="/">
        <button>Tiếp tục mua sắm</button>
      </Link>
    </div>
  );
}
