import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: 'sm' | 'lg';
  disabledIncrement?: boolean;
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onIncrement,
  onDecrement,
  size = 'sm',
  disabledIncrement = false,
}) => {
  return (
    <div
      className={`qty-selector ${size === 'lg' ? 'lg' : ''}`}
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={onDecrement} aria-label="Decrease quantity">
        <Minus size={size === 'lg' ? 16 : 14} strokeWidth={2.8} />
      </button>
      <span>{quantity}</span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={disabledIncrement}
        aria-label="Increase quantity"
      >
        <Plus size={size === 'lg' ? 16 : 14} strokeWidth={2.8} />
      </button>
    </div>
  );
};
