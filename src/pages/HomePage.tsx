import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { CATEGORIES, PRODUCTS, PROMO_BANNERS } from '../data/catalog';
import { ProductShelf } from '../components/ProductShelf';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const dairyAndBakery = PRODUCTS.filter(
    (p) => p.categoryId === 'cat-dairy' || p.categoryId === 'cat-bakery',
  );
  const fruitsAndVeg = PRODUCTS.filter(
    (p) => p.categoryId === 'cat-fruits' || p.categoryId === 'cat-vegetables',
  );
  const snacks = PRODUCTS.filter((p) => p.categoryId === 'cat-snacks');
  const beverages = PRODUCTS.filter((p) => p.categoryId === 'cat-beverages');
  const careAndHome = PRODUCTS.filter(
    (p) => p.categoryId === 'cat-personal-care' || p.categoryId === 'cat-household',
  );
  const specialOffers = PRODUCTS.filter((p) => p.isSpecialOffer).sort(
    (a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp,
  );

  return (
    <div className="container" style={{ paddingTop: 18 }}>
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
          {CATEGORIES.map((cat) => (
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

      {/* Blinkit-style Horizontal Product Shelves */}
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
    </div>
  );
};
