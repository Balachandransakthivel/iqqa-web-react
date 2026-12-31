import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUPONS, FREE_DELIVERY_CONFIG } from '../data/catalog';
import { formatCurrency } from '../utils/formatters';
import { QuantitySelector } from './QuantitySelector';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose }) => {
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
    applyCoupon,
    removeCoupon,
    selectedAddress,
    setAddressModalOpen,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);

  if (!open) return null;

  const progress = Math.min(
    100,
    (subtotal / FREE_DELIVERY_CONFIG.minOrderAmount) * 100,
  );

  const handleApplyCoupon = (code: string) => {
    const res = applyCoupon(code);
    if (!res.ok) {
      setCouponError(res.message);
    } else {
      setCouponError(null);
      setCouponInput('');
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>My Cart {totalItemCount > 0 ? `(${totalItemCount})` : ''}</h3>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 40 }}>
              <div className="empty-state-icon">
                <ShoppingBag size={28} />
              </div>
              <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                Your cart is empty
              </h4>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--secondary-text)' }}>
                Add fresh groceries, snacks & essentials to get started.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: 8 }}
                onClick={() => {
                  onClose();
                  navigate('/');
                }}
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <>
              {/* Free Delivery Progress */}
              {isBackendAuth ? (
                <div className="free-delivery-card">
                  <div className="free-delivery-text">
                    <Truck size={15} />
                    Delivery fee &amp; stock verified at checkout for your PIN code
                  </div>
                </div>
              ) : (
                <div className="free-delivery-card">
                  <div className={`free-delivery-text ${freeDeliveryUnlocked ? 'unlocked' : ''}`}>
                    <Truck size={15} />
                    {freeDeliveryUnlocked
                      ? "You've unlocked FREE delivery!"
                      : `Add ${formatCurrency(freeDeliveryRemaining)} more for FREE delivery`}
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${freeDeliveryUnlocked ? 'unlocked' : ''}`}
                      style={{ width: `${freeDeliveryUnlocked ? 100 : progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Shipment Card (Blinkit style) */}
              <div className="card">
                <div
                  style={{
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    borderBottom: '1px solid var(--divider)',
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: 'var(--secondary-bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--blinkit-green)',
                    }}
                  >
                    <Clock size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800 }}>
                      Delivery in 10 minutes
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--secondary-text)' }}>
                      Shipment of {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
                    </div>
                  </div>
                </div>

                {cart.map((item, idx) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    style={{
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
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
                        borderRadius: 10,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          lineHeight: 1.25,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.name}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--secondary-text)', marginTop: 2 }}>
                        {item.variantLabel}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 3 }}>
                        <span style={{ fontSize: 13, fontWeight: 700 }}>
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                        {item.mrp > item.price && (
                          <span
                            style={{
                              fontSize: 11,
                              color: 'var(--muted-text)',
                              textDecoration: 'line-through',
                            }}
                          >
                            {formatCurrency(item.mrp * item.quantity)}
                          </span>
                        )}
                      </div>
                    </div>
                    <QuantitySelector
                      quantity={item.quantity}
                      onIncrement={() => incrementItem(item.productId, item.variantId)}
                      onDecrement={() => decrementItem(item.productId, item.variantId)}
                      disabledIncrement={item.quantity >= item.maxStock}
                    />
                  </div>
                ))}
              </div>

              {/* Coupons (local demo mode only — backend has no coupon route) */}
              {!isBackendAuth && (
              <div className="card card-padded">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13.5,
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  <Tag size={15} color="var(--blinkit-green)" /> Apply Coupon
                </div>

                {appliedCoupon ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'var(--secondary-bg)',
                      border: '1px solid #d4d4d8',
                      fontSize: 12.5,
                    }}
                  >
                    <div>
                      <strong style={{ color: 'var(--blinkit-green)' }}>
                        {appliedCoupon.code}
                      </strong>{' '}
                      saved {formatCurrency(couponDiscount)}
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--accent-red)',
                        fontWeight: 700,
                        fontSize: 12,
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
                        placeholder="Enter code (WELCOME20)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        style={{ padding: '8px 10px', fontSize: 12.5 }}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleApplyCoupon(couponInput)}
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && (
                      <div style={{ fontSize: 11.5, color: 'var(--accent-red)', marginTop: 6 }}>
                        {couponError}
                      </div>
                    )}
                    <div className="chips-row" style={{ marginTop: 8 }}>
                      {COUPONS.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          className="chip"
                          style={{ padding: '4px 10px', fontSize: 11 }}
                          onClick={() => handleApplyCoupon(c.code)}
                        >
                          {c.code}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
              )}

              {/* Bill Details */}
              <div className="card card-padded">
                <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>
                  Bill details
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--secondary-text)' }}>Items total</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {productDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--blinkit-green)' }}>
                      <span>Product savings</span>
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
                    <span style={{ color: 'var(--secondary-text)' }}>Delivery charge</span>
                    <span style={{ color: deliveryFee === 0 ? 'var(--blinkit-green)' : undefined, fontWeight: deliveryFee === 0 ? 700 : 400 }}>
                      {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
                    </span>
                  </div>
                  <hr className="divider" style={{ marginBlock: 4 }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 800 }}>
                    <span>Grand total</span>
                    <span>{formatCurrency(finalTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Delivery Address Preview */}
              <div
                className="card card-padded"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>
                    Delivering to {selectedAddress?.label ?? 'Address'}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: 'var(--secondary-text)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {selectedAddress
                      ? `${selectedAddress.houseLine}, ${selectedAddress.city}`
                      : 'Choose delivery address'}
                  </div>
                </div>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--blinkit-green)',
                    fontWeight: 700,
                    fontSize: 12.5,
                    cursor: 'pointer',
                  }}
                  onClick={() => setAddressModalOpen(true)}
                >
                  Change
                </button>
              </div>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            <button
              type="button"
              className="blinkit-checkout-bar"
              onClick={() => {
                onClose();
                navigate('/checkout');
              }}
            >
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 15, fontWeight: 800 }}>
                  {formatCurrency(finalTotal)}
                </div>
                <div style={{ fontSize: 10.5, opacity: 0.9, letterSpacing: 0.3 }}>
                  TOTAL
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 15, fontWeight: 700 }}>
                Proceed to Checkout <ChevronRight size={18} />
              </div>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-full btn-sm"
              style={{ marginTop: 8 }}
              onClick={() => {
                onClose();
                navigate('/cart');
              }}
            >
              Open Full Cart Page
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
