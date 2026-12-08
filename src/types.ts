export const CATEGORIES = [
  "Women's Wear",
  "Men's Wear",
  "Kids' Wear",
  'Ethnic Wear',
  'Western Wear',
  'Casual Wear',
  'Party Wear',
  'Accessories',
] as const;

export type CategoryName = (typeof CATEGORIES)[number];

export const ORDER_STATUSES = [
  'Pending Owner Confirmation',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryName | string;
  subcategories: string[];
  price: number;
  discountPrice: number | null;
  description: string;
  fabricAndCare: string;
  deliveryInfo: string;
  sizes: string[];
  colors: ColorOption[];
  images: string[];
  inStock: boolean;
  stockCount: number;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isTrending: boolean;
  createdAt: string;
}

export interface Banners {
  announcementText: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroImage: string;
  promoEyebrow: string;
  promoTitle: string;
  promoSubtitle: string;
  promoImage: string;
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  category: string;
  size: string;
  color: string;
  colorHex: string;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  image: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  image: string;
}

export interface OrderCustomer {
  fullName: string;
  mobile: string;
  whatsapp: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  landmark: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus | string;
  whatsappOpened: boolean;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  deliveryCharges: number;
  grandTotal: number;
  paymentMethod: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  email: string;
  createdAt: string;
}
