import { CATEGORIES, type CategoryName, type Order } from '../types';

export const OWNER_WHATSAPP_RAW = '7981665091';
export const OWNER_WHATSAPP_INTL = '917981665091';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function categoryToSlug(category: string): string {
  return category
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function slugToCategory(slug: string): CategoryName | null {
  const found = CATEGORIES.find((cat) => categoryToSlug(cat) === slug.toLowerCase());
  return found ?? null;
}

export function buildOrderWhatsAppMessage(order: Order): string {
  const lines: string[] = [
    "AFSHA FASHION'S HUB – NEW ORDER",
    '',
    `Order ID: ${order.id}`,
    '',
    'Customer Details:',
    `Name: ${order.customer.fullName}`,
    `Phone: ${order.customer.mobile}`,
    `WhatsApp: ${order.customer.whatsapp}`,
    `Address: ${order.customer.address}`,
    `City: ${order.customer.city}`,
    `State: ${order.customer.state}`,
    `PIN Code: ${order.customer.pinCode}`,
  ];

  if (order.customer.landmark.trim()) {
    lines.push(`Landmark: ${order.customer.landmark.trim()}`);
  }

  lines.push('', 'ORDER DETAILS:', '');

  order.items.forEach((item, index) => {
    lines.push(item.name);
    lines.push(`Size: ${item.size}`);
    lines.push(`Color: ${item.color}`);
    lines.push(`Quantity: ${item.quantity}`);
    lines.push(`Price: ${formatCurrency(item.unitPrice * item.quantity)}`);
    if (index < order.items.length - 1) {
      lines.push('');
    }
  });

  lines.push(
    '',
    `Subtotal: ${formatCurrency(order.subtotal)}`,
    `Delivery Charges: ${order.deliveryCharges === 0 ? 'FREE' : formatCurrency(order.deliveryCharges)}`,
    `Grand Total: ${formatCurrency(order.grandTotal)}`,
    '',
    `Payment Method: ${order.paymentMethod}`,
    '',
    'Please confirm this order.'
  );

  return lines.join('\n');
}

export function buildOrderWhatsAppUrl(order: Order): string {
  const msg = buildOrderWhatsAppMessage(order);
  return `https://wa.me/${OWNER_WHATSAPP_INTL}?text=${encodeURIComponent(msg)}`;
}

export function buildDirectWhatsAppUrl(text: string): string {
  return `https://wa.me/${OWNER_WHATSAPP_INTL}?text=${encodeURIComponent(text)}`;
}
