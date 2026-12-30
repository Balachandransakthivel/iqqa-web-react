import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatFullAddress, formatOrderDate } from '../utils/formatters';
import { statusBadgeMeta } from './OrdersPage';

export const OrderDetailsPage: React.FC = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders, cancelOrder, reorder } = useApp();
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="empty-state card">
          <h2>Order not found</h2>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/orders')}>
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  const badge = statusBadgeMeta(order.status);
  const canCancel = order.status === 'placed' || order.status === 'preparing';

  return (
    <div className="page-muted" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div className="container">
        <div className="page-back-row" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" className="icon-circle-btn" onClick={() => navigate(-1)}>
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="page-title">Order #{order.orderNumber}</h1>
              <div style={{ fontSize: 12.5, color: 'var(--secondary-text)' }}>
                {formatOrderDate(order.createdAt)}
              </div>
            </div>
          </div>
          <span className={`status-pill ${badge.cls}`}>{badge.label}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {order.deliveryCode && canCancel && (
            <div
              className="card card-padded"
              style={{
                background: 'var(--secondary-bg)',
                borderColor: '#d4d4d8',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 12.5, color: 'var(--secondary-text)' }}>
                  Share this PIN with your delivery partner
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--blinkit-green)' }}>
                  Delivery Code: {order.deliveryCode}
                </div>
              </div>
              <span className="status-pill status-green">ETA 10 mins</span>
            </div>
          )}

          {/* Items */}
          <div className="card card-padded">
            <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 800 }}>
              Items ({order.items.length})
            </h3>
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 0',
                  borderTop: idx > 0 ? '1px solid var(--divider)' : 'none',
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="thumb-studio"
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 9,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--secondary-text)' }}>
                    {item.variantLabel} × {item.quantity}
                  </div>
                </div>
                <strong>{formatCurrency(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>

          {/* Delivery address */}
          <div className="card card-padded">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 800, marginBottom: 6 }}>
              <MapPin size={16} color="var(--blinkit-green)" /> Delivery Address
            </div>
            <div style={{ fontSize: 13.5 }}>
              <strong>{order.deliveryAddress.label}</strong> • {order.deliveryAddress.fullName}
              <div style={{ color: 'var(--secondary-text)', marginTop: 2 }}>
                {formatFullAddress(order.deliveryAddress)}
              </div>
            </div>
          </div>

          {/* Bill */}
          <div className="card card-padded">
            <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800 }}>
              Payment Summary
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--secondary-text)' }}>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.productDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--blinkit-green)' }}>
                  <span>Product savings</span>
                  <span>− {formatCurrency(order.productDiscount)}</span>
                </div>
              )}
              {order.couponDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--blinkit-green)' }}>
                  <span>Coupon ({order.couponCode})</span>
                  <span>− {formatCurrency(order.couponDiscount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--secondary-text)' }}>Delivery fee</span>
                <span>{order.deliveryCharge === 0 ? 'FREE' : formatCurrency(order.deliveryCharge)}</span>
              </div>
              <hr className="divider" style={{ marginBlock: 4 }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16 }}>
                <span>Total</span>
                <span>{formatCurrency(order.finalTotal)}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--secondary-text)', marginTop: 4 }}>
                Method: {order.paymentMethod} ({order.paymentStatus})
              </div>
              {order.paymentId && (
                <div style={{ fontSize: 12, color: 'var(--secondary-text)' }}>
                  Payment ID: <code style={{ fontWeight: 700, color: '#0a0a0a' }}>{order.paymentId}</code>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => {
                reorder(order);
                navigate('/cart');
              }}
            >
              <RotateCcw size={16} /> Reorder Items
            </button>
            {canCancel && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => cancelOrder(order.id)}
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
