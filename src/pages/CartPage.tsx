import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUPONS, FREE_DELIVERY_CONFIG } from '../data/catalog';
import { formatCurrency, formatShortAddress } from '../utils/formatters';
import { QuantitySelector } from '../components/QuantitySelector';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isBackendAuth,
    cart,
    totalItemCount,
    subtotal,
    productDiscount,
    appliedCoupon,
    couponDiscount,
    deliveryFee,
    finalTotal,
    freeDeliveryRemaining,
    freeDeliveryUnlocked,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    selectedAddress,
    setAddressModalOpen,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const progress = Math.min(
    100,
    (subtotal / FREE_DELIVERY_CONFIG.minOrderAmount) * 100,
  );

  const handleApply = (code: string) => {
    const res = applyCoupon(code);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  if (cart.length === 0) {
    return (
      <div className="page-muted" style={{ paddingTop: 32 }}>
        <div className="container">
          <div className="empty-state card" style={{ paddingBlock: 72 }}>
            <div className="empty-state-icon">
              <ShoppingBag size={30} />
            </div>
            <h2 style={{ margin: 0, fontSize: 20 }}>Your cart is empty</h2>
            <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: 14 }}>
              Browse fresh groceries and add items to your cart.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 10 }}
              onClick={() => navigate('/')}
            >
              Start Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-muted" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div className="container">
        <div className="page-back-row" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={18} />
            </button>
            <h1 className="page-title">Your Cart ({totalItemCount})</h1>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={clearCart}
          >
            Clear Cart
          </button>
        </div>

        <div className="two-col-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {isBackendAuth ? (
              <div className="free-delivery-card">
                <div className="free-delivery-text">
                  <Truck size={16} />
                  Delivery fee &amp; stock will be validated at checkout for your PIN code
                </div>
              </div>
            ) : (
              <div className="free-delivery-card">
                <div className={`free-delivery-text ${freeDeliveryUnlocked ? 'unlocked' : ''}`}>
                  <Truck size={16} />
                  {freeDeliveryUnlocked
                    ? "You've unlocked FREE delivery!"
                    : `Add ${formatCurrency(freeDeliveryRemaining)} more to unlock free delivery`}
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${freeDeliveryUnlocked ? 'unlocked' : ''}`}
                    style={{ width: `${freeDeliveryUnlocked ? 100 : progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="card">
              {cart.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  style={{
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    borderTop: idx > 0 ? '1px solid var(--divider)' : 'none',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="thumb-studio"
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 10,
                      cursor: 'pointer',
                    }}
                    onClick={() => navigate(`/product/${item.productId}`)}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{ fontSize: 14.5, fontWeight: 700, cursor: 'pointer' }}
                      onClick={() => navigate(`/product/${item.productId}`)}
                    >
                      {item.name}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--secondary-text)', marginTop: 2 }}>
                      {item.variantLabel} • {item.storeName}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                      <strong style={{ fontSize: 14.5 }}>
                        {formatCurrency(item.price * item.quantity)}
                      </strong>
                      {item.mrp > item.price && (
                        <span
                          style={{
                            fontSize: 12,
                            color: 'var(--muted-text)',
                            textDecoration: 'line-through',
                          }}
                        >
                          {formatCurrency(item.mrp * item.quantity)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <QuantitySelector
                      quantity={item.quantity}
                      onIncrement={() => incrementItem(item.productId, item.variantId)}
                      onDecrement={() => decrementItem(item.productId, item.variantId)}
                      disabledIncrement={item.quantity >= item.maxStock}
                    />
                    <button
                      type="button"
                      className="icon-circle-btn"
                      style={{ width: 32, height: 32 }}
                      onClick={() => removeItem(item.productId, item.variantId)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Delivery Address */}
            <div className="card card-padded">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 14, fontWeight: 800 }}>Delivery Address</div>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--blinkit-green)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: 13,
                  }}
                  onClick={() => setAddressModalOpen(true)}
                >
                  Change
                </button>
              </div>
              <div style={{ fontSize: 13, color: 'var(--secondary-text)', marginTop: 6 }}>
                {selectedAddress ? (
                  <>
                    <strong style={{ color: 'var(--primary-text)' }}>
                      {selectedAddress.label}
                    </strong>{' '}
                    — {formatShortAddress(selectedAddress)}
                  </>
                ) : (
                  'Please choose a delivery address'
                )}
              </div>
            </div>

            {/* Coupon Card (local demo mode only — backend has no coupon route) */}
            {!isBackendAuth && (
            <div className="card card-padded">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 14,
                  fontWeight: 800,
                  marginBottom: 10,
                }}
              >
                <Tag size={16} color="var(--blinkit-green)" /> Coupons & Offers
              </div>

              {appliedCoupon ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--secondary-bg)',
                    border: '1px solid #d4d4d8',
                    fontSize: 13,
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--blinkit-green)' }}>
                      {appliedCoupon.code}
                    </strong>{' '}
                    applied (−{formatCurrency(couponDiscount)})
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-red)',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="form-input"
                      placeholder="Enter coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleApply(couponInput)}
                    >
                      Apply
                    </button>
                  </div>
                  {couponMsg && (
                    <div
                      style={{
                        fontSize: 12,
                        marginTop: 6,
                        color: couponMsg.ok ? 'var(--blinkit-green)' : 'var(--accent-red)',
                      }}
                    >
                      {couponMsg.text}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                    {COUPONS.map((c) => (
                      <div
                        key={c.code}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'var(--surface-muted)',
                          border: '1px dashed var(--card-border)',
                          fontSize: 12,
                        }}
                      >
                        <div>
                          <strong>{c.code}</strong> — {c.title}
                          <div style={{ fontSize: 11, color: 'var(--secondary-text)' }}>
                            {c.description}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }}
                          onClick={() => handleApply(c.code)}
                        >
                          Apply
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
            )}

            {/* Bill Summary */}
            <div className="card card-padded">
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 12 }}>
                Bill Details
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--secondary-text)' }}>Item total</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {productDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--blinkit-green)' }}>
                    <span>Product discount</span>
                    <span>− {formatCurrency(productDiscount)}</span>
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--blinkit-green)' }}>
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>− {formatCurrency(couponDiscount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--secondary-text)' }}>Delivery fee</span>
                  <span style={{ color: deliveryFee === 0 ? 'var(--blinkit-green)' : undefined, fontWeight: deliveryFee === 0 ? 700 : 400 }}>
                    {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
                  </span>
                </div>
                <hr className="divider" style={{ marginBlock: 6 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800 }}>
                  <span>To Pay</span>
                  <span>{formatCurrency(finalTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                className="blinkit-checkout-bar"
                style={{ marginTop: 16 }}
                onClick={() => navigate('/checkout')}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>{formatCurrency(finalTotal)}</div>
                  <div style={{ fontSize: 10.5, opacity: 0.9 }}>TOTAL</div>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 15, fontWeight: 700 }}>
                  Checkout <ChevronRight size={18} />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
