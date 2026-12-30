import React, { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PromoBanner } from '../types';

interface BannerCarouselProps {
  banners: PromoBanner[];
  onBannerTap: (banner: PromoBanner) => void;
}

export const BannerCarousel: React.FC<BannerCarouselProps> = ({ banners, onBannerTap }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (banners.length === 0) return null;

  const scrollTo = (index: number) => {
    setActiveIndex(index);
    const el = trackRef.current;
    if (!el) return;
    const child = el.children[index] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft, behavior: 'smooth' });
    }
  };

  return (
    <div className="banner-carousel">
      <div
        className="banner-track"
        ref={trackRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (!el.firstElementChild) return;
          const slideWidth = (el.firstElementChild as HTMLElement).offsetWidth + 12;
          const idx = Math.round(el.scrollLeft / slideWidth);
          setActiveIndex(Math.min(banners.length - 1, Math.max(0, idx)));
        }}
      >
        {banners.map((banner) => (
          <div
            key={banner.id}
            className={`banner-slide ${banner.accentColor ?? 'theme-fresh'}`}
            onClick={() => onBannerTap(banner)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onBannerTap(banner)}
          >
            <div className="banner-content">
              {banner.badgeText && <span className="banner-badge">{banner.badgeText}</span>}
              <h3 className="banner-title">{banner.title}</h3>
              <p className="banner-subtitle">{banner.subtitle}</p>
              <span className="banner-cta">
                Shop now <ArrowRight size={13} />
              </span>
            </div>
            <div className="banner-media">
              <img src={banner.image} alt={banner.title} />
            </div>
          </div>
        ))}
      </div>

      {banners.length > 1 && (
        <div className="banner-dots">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Go to banner ${i + 1}`}
              className={`banner-dot ${i === activeIndex ? 'active' : ''}`}
              onClick={() => scrollTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
