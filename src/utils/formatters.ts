export const CURRENCY_SYMBOL = '₹';

export function formatCurrency(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const isWhole = Number.isInteger(rounded);
  return `${CURRENCY_SYMBOL}${rounded.toLocaleString('en-IN', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  })}`;
}

export function getDiscountPercentage(price: number, mrp: number): number {
  if (mrp <= price || mrp <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatShortAddress(address: {
  houseLine: string;
  building?: string;
  street: string;
  locality?: string;
  city: string;
}): string {
  return [
    address.houseLine,
    address.building,
    address.street,
    address.locality,
    address.city,
  ]
    .filter(Boolean)
    .join(', ');
}

export function formatFullAddress(address: {
  houseLine: string;
  building?: string;
  street: string;
  locality?: string;
  landmark?: string;
  city: string;
  pincode: string;
}): string {
  const cityPin = [address.city, address.pincode].filter(Boolean).join(' - ');
  return [
    address.houseLine,
    address.building,
    address.street,
    address.locality,
    address.landmark,
    cityPin,
  ]
    .filter(Boolean)
    .join(', ');
}
