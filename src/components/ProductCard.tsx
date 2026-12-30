import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Heart } from 'lucide-react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import { formatCurrency, getDiscountPercentage } from '../utils/formatters';
import { FoodTypeMark } from './FoodTypeMark';
import { QuantitySelector } from './QuantitySelector';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();
  const {
    addToCart,
    incrementItem,
    decrementItem,
    getProductQuantity,
    favorites,
    toggleFavorite,
  } = useApp();

  const defaultVariant = product.variants[0];
  const discount = getDiscountPercentage(defaultVariant.price, defaultVariant.mrp);
  const inStock = product.inStock && defaultVariant.inStock;
  const qty = getProductQuantity(product.id, defaultVariant.id);
  const isFav = favorites.includes(product.id);

  const openDetails = () => navigate(`/product/${product.id}`);

  return (
    <article className="product-card">
      <div className={`product-image-box ${!inStock ? 'oos' : ''}`} onClick={openDetails}>
        {discount > 0 && inStock && (
          <div className="discount-ribbon">
            {discount}%
            <br />
            OFF
          </div>
        )}

        <button
          type="button"
          className={`fav-btn ${isFav ? 'active' : ''}`}
          aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
        >
          <Heart size={13} fill={isFav ? 'currentColor' : 'none'} />
        </button>

        <img src={product.image} alt={product.name} loading="lazy" />
      </div>

      <div className="product-card-body">
        <div className="eta-row">
          <span className="eta-pill">
            <Clock size={10} /> 10 mins
          </span>
          {product.foodType && <FoodTypeMark type={product.foodType} />}
        </div>

        <div className="product-title" onClick={openDetails}>
          {product.name}
        </div>

        <div className="product-unit">{defaultVariant.label}</div>

        <div className="product-bottom-row">
          <div className="price-stack">
            <span className="price-current">{formatCurrency(defaultVariant.price)}</span>
            {defaultVariant.mrp > defaultVariant.price && (
              <span className="price-mrp">{formatCurrency(defaultVariant.mrp)}</span>
            )}
          </div>

          {!inStock ? (
            <span className="oos-pill">OUT</span>
          ) : qty > 0 ? (
            <QuantitySelector
              quantity={qty}
              onIncrement={() => incrementItem(product.id, defaultVariant.id)}
              onDecrement={() => decrementItem(product.id, defaultVariant.id)}
              disabledIncrement={qty >= defaultVariant.quantity}
            />
          ) : (
            <button
              type="button"
              className="blinkit-add-btn"
              onClick={(e) => {
                e.stopPropagation();
                addToCart(product, defaultVariant);
              }}
            >
              ADD
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
