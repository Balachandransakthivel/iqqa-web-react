import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Search, Trash2, X } from 'lucide-react';
import { POPULAR_SEARCHES } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { ProductSortOption } from '../types';
import { ProductCard } from '../components/ProductCard';
import { getDiscountPercentage } from '../utils/formatters';

export const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isBackendAuth,
    catalogRequiresAuth,
    openAuthModal,
    categories,
    products,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
  } = useApp();

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<ProductSortOption>('popularity');
  const [inStockOnly, setInStockOnly] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    let list = products.filter((p) => {
      const cat = categories.find((c) => c.id === p.categoryId);
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        (cat?.name.toLowerCase().includes(q) ?? false)
      );
    });
    if (inStockOnly) list = list.filter((p) => p.inStock);
    const sorted = [...list];
    switch (sortBy) {
      case 'priceLowToHigh':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'priceHighToLow':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'discount':
        sorted.sort(
          (a, b) =>
            getDiscountPercentage(b.price, b.mrp) -
            getDiscountPercentage(a.price, a.mrp),
        );
        break;
      default:
        sorted.sort((a, b) => b.popularity - a.popularity);
    }
    return sorted;
  }, [query, sortBy, inStockOnly, products, categories]);

  const applyTerm = (term: string) => {
    setQuery(term);
    addRecentSearch(term);
  };

  return (
    <div className="container" style={{ paddingTop: 18 }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) addRecentSearch(query.trim());
        }}
        style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}
      >
        <button
          type="button"
          className="icon-circle-btn"
          onClick={() => navigate(-1)}
          aria-label="Back"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="search-box" style={{ flex: 1 }}>
          <Search size={18} color="var(--secondary-text)" />
          <input
            autoFocus
            placeholder="Search milk, apples, paneer, chips, bread..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                color: 'var(--secondary-text)',
              }}
            >
              <X size={17} />
            </button>
          )}
        </div>
      </form>

      {!isBackendAuth && catalogRequiresAuth ? (
        <div className="empty-state card">
          <h3 style={{ margin: 0 }}>Login to search live products</h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--secondary-text)' }}>
            Sign in to search items, prices, and stock available at your location.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => openAuthModal('login')}>
            Login / Register
          </button>
        </div>
      ) : !query.trim() ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {recentSearches.length > 0 && (
            <section>
              <div className="section-header">
                <h2 className="section-title" style={{ fontSize: 16 }}>
                  Recent Searches
                </h2>
                <button
                  type="button"
                  className="section-action"
                  onClick={clearRecentSearches}
                  style={{ color: 'var(--secondary-text)', fontSize: 13 }}
                >
                  <Trash2 size={14} /> Clear
                </button>
              </div>
              <div className="chips-row">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="chip"
                    onClick={() => applyTerm(term)}
                  >
                    <Clock size={13} /> {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="section-title" style={{ fontSize: 16, marginBottom: 12 }}>
              Popular Searches
            </h2>
            <div className="chips-row">
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="chip"
                  onClick={() => applyTerm(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="section-title" style={{ fontSize: 16, marginBottom: 12 }}>
              Browse by Category
            </h2>
            <div className="category-grid">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className="category-card"
                  onClick={() => navigate(`/categories/${cat.id}`)}
                >
                  <div className="category-tile">
                    <img src={cat.imageUrl} alt={cat.name} />
                  </div>
                  <span className="category-name">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>
                {results.length} result{results.length === 1 ? '' : 's'} for "{query.trim()}"
              </span>
              <button
                type="button"
                className={`chip ${inStockOnly ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => setInStockOnly((v) => !v)}
              >
                In stock
              </button>
            </div>

            <select
              className="form-select"
              style={{ width: 'auto', padding: '7px 10px', fontSize: 12.5 }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProductSortOption)}
            >
              <option value="popularity">Sort: Popular</option>
              <option value="priceLowToHigh">Price: Low to High</option>
              <option value="priceHighToLow">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
            </select>
          </div>

          {results.length === 0 ? (
            <div className="empty-state card">
              <div className="empty-state-icon">
                <Search size={26} />
              </div>
              <h3 style={{ margin: 0 }}>No products found</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--secondary-text)' }}>
                Try searching for "milk", "apples", "paneer", or "chips".
              </p>
            </div>
          ) : (
            <div className="product-grid">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
