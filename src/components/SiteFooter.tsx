import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const SiteFooter: React.FC = () => {
  const { categories } = useApp();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <img
                src="/assets/images/iqqa_logo_2.png"
                alt="IQQA"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 11,
                  objectFit: 'cover',
                  background: '#000',
                  border: '1px solid var(--card-border)',
                }}
              />
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#0a0a0a', letterSpacing: -0.6 }}>
                  IQ<span style={{ color: '#0a0a0a' }}>QA</span>
                </div>
                <div style={{ fontSize: 11.5, color: '#0a0a0a', fontWeight: 600 }}>
                  Shopping Made Smarter
                </div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--secondary-text)', lineHeight: 1.55, maxWidth: 300 }}>
              Fresh fruits, vegetables, dairy, snacks, beverages, and daily household essentials delivered to your doorstep in minutes.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Useful Links</h4>
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/categories" className="footer-link">All Categories</Link>
            <Link to="/deals" className="footer-link">Today's Deals</Link>
            <Link to="/orders" className="footer-link">My Orders</Link>
          </div>

          <div>
            <h4 className="footer-heading">Categories</h4>
            {categories.length > 0 ? (
              categories.slice(0, 5).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.id}`}
                  className="footer-link"
                >
                  {cat.name}
                </Link>
              ))
            ) : (
              <>
                <Link to="/categories" className="footer-link">Browse All Categories</Link>
                <Link to="/deals" className="footer-link">Offers &amp; Discounts</Link>
                <Link to="/search" className="footer-link">Search Products</Link>
              </>
            )}
          </div>

          <div>
            <h4 className="footer-heading">Account</h4>
            <Link to="/profile" className="footer-link">My Profile</Link>
            <Link to="/addresses" className="footer-link">Saved Addresses</Link>
            <Link to="/cart" className="footer-link">My Cart</Link>
            <Link to="/support" className="footer-link">Help & Support</Link>
          </div>
        </div>

        <hr className="divider" style={{ margin: '28px 0 16px' }} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 12.5,
            color: 'var(--secondary-text)',
          }}
        >
          <span>© {new Date().getFullYear()} IQQA Smart Market. All rights reserved.</span>
          <span>Fresh essentials delivered in ~10 minutes</span>
        </div>
      </div>
    </footer>
  );
};
