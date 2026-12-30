import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronRight,
  Grid,
  Home,
  ReceiptText,
  ShoppingCart,
  Tag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FREE_DELIVERY_CONFIG } from '../data/catalog';
import { formatCurrency } from '../utils/formatters';

interface FloatingBottomNavProps {
  onOpenCartDrawer: () => void;
}

export const FloatingBottomNav: React.FC<FloatingBottomNavProps> = ({
  onOpenCartDrawer,
}) => {
  const location = useLocation();
  const {
    totalItemCount,
    subtotal,
    finalTotal,
    freeDeliveryRemaining,
    freeDeliveryUnlocked,
  } = useApp();

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const showFreeDeliveryStrip =
    totalItemCount > 0 &&
    !location.pathname.startsWith('/cart') &&
    !location.pathname.startsWith('/checkout') &&
    !location.pathname.startsWith('/orders');

  const progress = Math.min(
    100,
    (subtotal / FREE_DELIVERY_CONFIG.minOrderAmount) * 100,
  );

  return (
    <div className="floating-bottom-area">
      {showFreeDeliveryStrip && (
        <div
          className="free-delivery-card clickable"
          onClick={onOpenCartDrawer}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onOpenCartDrawer()}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 800 }}>
                {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} • {formatCurrency(finalTotal)}
              </div>
              <div style={{ fontSize: 11, opacity: 0.92 }}>
                {freeDeliveryUnlocked
                  ? 'Free delivery unlocked!'
                  : `Add ${formatCurrency(freeDeliveryRemaining)} more for free delivery`}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 13, fontWeight: 800 }}>
              View Cart <ChevronRight size={17} />
            </div>
          </div>
          <div className="progress-track" style={{ background: 'rgba(255,255,255,0.24)' }}>
            <div
              className="progress-fill"
              style={{
                width: `${freeDeliveryUnlocked ? 100 : progress}%`,
                background: '#ffffff',
              }}
            />
          </div>
        </div>
      )}

      <div className="floating-nav-row">
        <nav className="floating-nav-pill" aria-label="Bottom Navigation">
          <Link to="/" className={`floating-nav-tab ${isActive('/') ? 'active' : ''}`}>
            <Home size={19} />
            <span>Home</span>
          </Link>
          <Link
            to="/categories"
            className={`floating-nav-tab ${isActive('/categories') ? 'active' : ''}`}
          >
            <Grid size={19} />
            <span>Categories</span>
          </Link>
          <Link
            to="/deals"
            className={`floating-nav-tab ${isActive('/deals') ? 'active' : ''}`}
          >
            <Tag size={19} />
            <span>Deals</span>
          </Link>
          <Link
            to="/orders"
            className={`floating-nav-tab ${isActive('/orders') ? 'active' : ''}`}
          >
            <ReceiptText size={19} />
            <span>Orders</span>
          </Link>
        </nav>

        <button
          type="button"
          className="floating-cart-circle"
          onClick={onOpenCartDrawer}
          aria-label="Open cart"
        >
          <ShoppingCart size={22} />
          {totalItemCount > 0 && (
            <span className="floating-cart-count">
              {totalItemCount > 99 ? '99+' : totalItemCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
