import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Order } from '../types';
import Money from '../components/Money';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    api
      .listOrders()
      .then(setOrders)
      .catch((e) => setError(String(e.message ?? e)));
  }, []);

  return (
    <>
      <div className="admin-tabs">
        <Link to="/admin/products">Sản phẩm</Link>
        <Link to="/admin/orders" className="active">
          Đơn hàng
        </Link>
      </div>
      <div className="panel">
        <h1>Đơn hàng</h1>
        {error && <p className="form-error">{error}</p>}
        {orders.length === 0 ? (
          <p className="empty">Chưa có đơn hàng nào.</p>
        ) : (
          <table data-testid="admin-orders-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Khách hàng</th>
                <th>Điện thoại</th>
                <th>Tổng</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <Fragment key={o.id}>
                  <tr
                    onClick={() => setOpen(open === o.id ? null : o.id)}
                    style={{ cursor: 'pointer' }}
                    data-testid={`admin-order-row-${o.id}`}
                  >
                    <td className="mono">{o.code}</td>
                    <td>{o.name}</td>
                    <td className="mono">{o.phone}</td>
                    <td>
                      <Money vnd={o.total} />
                    </td>
                    <td>{o.status}</td>
                    <td className="mono">{o.created_at.slice(0, 16).replace('T', ' ')}</td>
                  </tr>
                  {open === o.id && (
                    <tr>
                      <td colSpan={6}>
                        <div>
                          <p>Email: {o.email}</p>
                          <p>Địa chỉ: {o.address}</p>
                          <ul>
                            {o.items.map((it) => (
                              <li key={it.product_id}>
                                {it.name} × {it.quantity} —{' '}
                                <Money vnd={it.unit_price * it.quantity} />
                              </li>
                            ))}
                          </ul>
                          <p>
                            Phí ship: <Money vnd={o.shipping_fee} />
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
