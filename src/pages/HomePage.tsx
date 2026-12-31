import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { PROMO_BANNERS } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { ProductShelf } from '../components/ProductShelf';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    categories,
    products,
    catalogSource,
    catalogServiceable,
    isBackendAuth,
    openAuthModal,
  } = useApp();

  const isLive = catalogSource === 'live';
  const dairyAndBakery = products.filter(
    (p) => p.categoryId === 'cat-dairy' || p.categoryId === 'cat-bakery',
  );
  const fruitsAndVeg = products.filter(
    (p) => p.categoryId === 'cat-fruits' || p.categoryId === 'cat-vegetables',
  );
  const snacks = products.filter((p) => p.categoryId === 'cat-snacks');
  const beverages = products.filter((p) => p.categoryId === 'cat-beverages');
  const careAndHome = products.filter(
    (p) => p.categoryId === 'cat-personal-care' || p.categoryId === 'cat-household',
  );
  const specialOffers = products
    .filter((p) => p.isSpecialOffer || p.mrp > p.price)
    .sort((a, b) => (b.mrp - b.price) / (b.mrp || 1) - (a.mrp - a.price) / (a.mrp || 1));

  return (
    <div className="container" style={{ paddingTop: 18 }}>
      {/* Live backend status strip */}
      {!isBackendAuth && (
        <div
          className="card"
          style={{
            padding: '10px 14px',
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            background: 'var(--secondary-bg)',
            borderColor: 'var(--card-border)',
            fontSize: 12.5,
          }}
        >
          <span>
            Showing preview catalog. <strong>Login</strong> to load live store products, prices &amp; stock for your location.
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ minHeight: 30 }}
            onClick={() => openAuthModal('login')}
          >
            Login / Register
          </button>
        </div>
      )}
      {isLive && catalogServiceable === false && (
        <div className="form-error" style={{ marginBottom: 14 }}>
          No open stores currently cover your selected delivery coordinates. Try changing your address.
        </div>
      )}

      {/* Blinkit-style Big Hero Banner */}
      <section
        className="blinkit-hero"
        onClick={() => navigate('/categories/cat-fruits')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && navigate('/categories/cat-fruits')}
      >
        <div className="blinkit-hero-content">
          <span className="hero-tag">⚡ Delivery in 10 minutes</span>
          <h1 className="hero-title">Stock up on daily essentials</h1>
          <p className="hero-sub">
            Get farm-fresh fruits, vegetables, dairy, snacks &amp; home care delivered super fast with IQQA.
          </p>
          <button
            type="button"
            className="hero-cta"
            onClick={(e) => {
              e.stopPropagation();
              navigate('/categories/cat-fruits');
            }}
          >
            Shop Now <ArrowRight size={16} />
          </button>
        </div>

        <div className="hero-showcase" aria-hidden="true">
          <div className="hero-showcase-tile main">
            <img src="/assets/images/categories/cat_fruits.png" alt="" />
          </div>
          <div className="hero-showcase-stack">
            <div className="hero-showcase-tile side">
              <img src="/assets/images/categories/cat_vegetables.png" alt="" />
            </div>
            <div className="hero-showcase-tile side">
              <img src="/assets/images/categories/cat_dairy.png" alt="" />
            </div>
          </div>
        </div>
      </section>

      {/* 3-Card Promo Strip */}
      <section className="promo-triple-grid">
        {PROMO_BANNERS.map((banner) => (
          <div
            key={banner.id}
            className={`promo-triple-card ${banner.accentColor ?? 'theme-fresh'}`}
            onClick={() =>
              navigate(
                banner.categoryId ? `/categories/${banner.categoryId}` : '/deals',
              )
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) =>
              e.key === 'Enter' &&
              navigate(
                banner.categoryId ? `/categories/${banner.categoryId}` : '/deals',
              )
            }
          >
            <div className="promo-triple-content">
              {banner.badgeText && (
                <span className="promo-triple-badge">{banner.badgeText}</span>
              )}
              <h3 className="promo-triple-title">{banner.title}</h3>
              <p className="promo-triple-sub">{banner.subtitle}</p>
              <span className="promo-triple-btn">
                Order Now <ArrowRight size={12} />
              </span>
            </div>
            <div className="promo-triple-media">
              <img src={banner.image} alt={banner.title} />
            </div>
          </div>
        ))}
      </section>

      {/* Shop by Category Tile Grid */}
      <section style={{ marginTop: 28 }}>
        <div className="section-header">
          <h2 className="section-title">Shop by Category</h2>
          <button
            type="button"
            className="section-action"
            onClick={() => navigate('/categories')}
          >
            see all <ChevronRight size={16} />
          </button>
        </div>
        <div className="category-grid">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="category-card"
              onClick={() => navigate(`/categories/${cat.id}`)}
            >
              <div className="category-tile">
                <img src={cat.imageUrl} alt={cat.name} loading="lazy" />
              </div>
              <span className="category-name">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Product Shelves */}
      {isLive ? (
        <>
          <ProductShelf
            title="Available Near You"
            products={products}
            onSeeAll={() => navigate('/categories')}
          />
          {specialOffers.length > 0 && (
            <ProductShelf
              title="Best Offers & Discounts"
              products={specialOffers}
              onSeeAll={() => navigate('/deals')}
            />
          )}
          {categories.slice(0, 6).map((cat) => {
            const catItems = products.filter((p) => p.categoryId === cat.id);
            if (catItems.length === 0) return null;
            return (
              <ProductShelf
                key={cat.id}
                title={cat.name}
                products={catItems}
                onSeeAll={() => navigate(`/categories/${cat.id}`)}
              />
            );
          })}
        </>
      ) : (
        <>
          <ProductShelf
            title="Dairy, Bread & Eggs"
            products={dairyAndBakery}
            onSeeAll={() => navigate('/categories/cat-dairy')}
          />

          <ProductShelf
            title="Fruits & Vegetables"
            products={fruitsAndVeg}
            onSeeAll={() => navigate('/categories/cat-fruits')}
          />

          <ProductShelf
            title="Snacks & Munchies"
            products={snacks}
            onSeeAll={() => navigate('/categories/cat-snacks')}
          />

          <ProductShelf
            title="Cold Drinks & Juices"
            products={beverages}
            onSeeAll={() => navigate('/categories/cat-beverages')}
          />

          <ProductShelf
            title="Personal Care & Household"
            products={careAndHome}
            onSeeAll={() => navigate('/categories/cat-household')}
          />

          <ProductShelf
            title="Special Offers"
            products={specialOffers}
            onSeeAll={() => navigate('/deals')}
          />
        </>
      )}
    </div>
  );
};
