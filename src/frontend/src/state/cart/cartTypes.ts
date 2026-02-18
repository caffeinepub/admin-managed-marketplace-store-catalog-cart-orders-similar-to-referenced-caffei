import type { Product, Currency } from '../../backend';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
}

export function calculateLineTotal(item: CartItem): number {
  return Number(item.product.price) * item.quantity;
}

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + calculateLineTotal(item), 0);
}

export function getCartCurrency(items: CartItem[]): Currency | null {
  if (items.length === 0) return null;
  return items[0].product.currency;
}

export function formatCurrency(amount: number, currency: Currency): string {
  const formatted = (amount / 100).toFixed(2);
  
  if (currency.__kind__ === 'usd') return `$${formatted}`;
  if (currency.__kind__ === 'eur') return `€${formatted}`;
  if (currency.__kind__ === 'gbp') return `£${formatted}`;
  return `${formatted} ${currency.other}`;
}
