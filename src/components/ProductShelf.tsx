import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ProductShelfProps {
  title: string;
  products: Product[];
  actionLabel?: string;
  onSeeAll?: () => void;
}

export const ProductShelf: React.FC<ProductShelfProps> = ({
  title,
  products,
  actionLabel = 'see all',
  onSeeAll,
}) => {
  const shelfRef = useRef<HTMLDivElement | null>(null);
  if (products.length === 0) return null;

  const scroll = (dir: number) => {
    shelfRef.current?.scrollBy({ left: dir * 600, behavior: 'smooth' });
  };

  return (
    <section style={{ marginTop: 28 }}>
      <div className="section-header">
        <h2 className="section-title">{title}</h2>
        {onSeeAll && (
          <button type="button" className="section-action" onClick={onSeeAll}>
            {actionLabel} <ChevronRight size={16} />
          </button>
        )}
      </div>
      <div className="shelf-wrapper">
        <button
          type="button"
          className="shelf-arrow left"
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="product-shelf" ref={shelfRef}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <button
          type="button"
          className="shelf-arrow right"
          onClick={() => scroll(1)}
          aria-label="Scroll right"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </section>
  );
};
