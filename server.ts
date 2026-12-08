import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const DEFAULT_STORE_PATH = path.resolve(DATA_DIR, 'defaultStore.json');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const VALID_CATEGORIES = [
  "Women's Wear",
  "Men's Wear",
  "Kids' Wear",
  'Ethnic Wear',
  'Western Wear',
  'Casual Wear',
  'Party Wear',
  'Accessories',
] as const;

const VALID_ORDER_STATUSES = [
  'Pending Owner Confirmation',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
] as const;

interface ColorOption {
  name: string;
  hex: string;
}

interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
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

interface Banners {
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

interface OrderItem {
  productId: string;
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  image: string;
}

interface OrderCustomer {
  fullName: string;
  mobile: string;
  whatsapp: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  landmark: string;
}

interface Order {
  id: string;
  createdAt: string;
  status: string;
  whatsappOpened: boolean;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  deliveryCharges: number;
  grandTotal: number;
  paymentMethod: string;
}

interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  createdAt: string;
}

interface StoreData {
  banners: Banners;
  products: Product[];
  orders: Order[];
  messages: ContactMessage[];
  subscribers: { email: string; createdAt: string }[];
  adminAuth: {
    passwordHash: string | null;
  };
}

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const raw = fs.readFileSync(DEFAULT_STORE_PATH, 'utf8');
    fs.writeFileSync(STORE_PATH, raw, 'utf8');
  }
}

function readStore(): StoreData {
  ensureDirectories();
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  return JSON.parse(raw) as StoreData;
}

function writeStore(data: StoreData): void {
  ensureDirectories();
  const tempPath = path.resolve(DATA_DIR, `store.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

function sha256Equal(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signToken(payload: Record<string, unknown>, ttlSeconds: number): string {
  const body = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Record<string, unknown>;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isSafeImageRef(val: string): boolean {
  if (val.startsWith('/src/assets/images/') || val.startsWith('/uploads/') || val.startsWith('atelier://')) {
    return !val.includes('..');
  }
  try {
    const url = new URL(val);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

const app = express();
app.use(express.json({ limit: '4mb' }));

// Static uploaded images (inside confined UPLOADS_DIR)
ensureDirectories();
app.use('/uploads', express.static(UPLOADS_DIR));

// Public health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: 'local-demo-store' });
});

// Public storefront catalog & banners
app.get('/api/storefront', (_req, res) => {
  const store = readStore();
  res.json({
    products: store.products,
    banners: store.banners,
    categories: VALID_CATEGORIES,
    storeMode: 'local-demo-store',
  });
});

// Public order creation (server-side price calculation + strict validation)
app.post('/api/orders', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const customerRaw = (body.customer ?? {}) as Record<string, unknown>;
  const itemsRaw = Array.isArray(body.items) ? body.items : [];
  const paymentMethod = cleanStr(body.paymentMethod, 60);

  const fullName = cleanStr(customerRaw.fullName, 120);
  const mobile = normalizePhone(cleanStr(customerRaw.mobile, 20));
  const whatsapp = normalizePhone(cleanStr(customerRaw.whatsapp, 20));
  const address = cleanStr(customerRaw.address, 400);
  const city = cleanStr(customerRaw.city, 80);
  const state = cleanStr(customerRaw.state, 80);
  const pinCode = cleanStr(customerRaw.pinCode, 10).replace(/\D/g, '');
  const landmark = cleanStr(customerRaw.landmark, 160);

  if (fullName.length < 2) {
    res.status(400).json({ error: 'Please enter a valid full name.' });
    return;
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
    return;
  }
  if (!/^[6-9]\d{9}$/.test(whatsapp)) {
    res.status(400).json({ error: 'Please enter a valid 10-digit WhatsApp number.' });
    return;
  }
  if (address.length < 8) {
    res.status(400).json({ error: 'Please enter a complete delivery address.' });
    return;
  }
  if (city.length < 2 || state.length < 2) {
    res.status(400).json({ error: 'Please enter both city and state.' });
    return;
  }
  if (!/^\d{6}$/.test(pinCode)) {
    res.status(400).json({ error: 'Please enter a valid 6-digit PIN code.' });
    return;
  }
  if (paymentMethod !== 'Cash on Delivery') {
    res.status(400).json({ error: 'Only Cash on Delivery is enabled in this store configuration.' });
    return;
  }
  if (itemsRaw.length === 0 || itemsRaw.length > 50) {
    res.status(400).json({ error: 'Your cart cannot be empty.' });
    return;
  }

  const store = readStore();
  const verifiedItems: OrderItem[] = [];

  for (const rawItem of itemsRaw) {
    if (!rawItem || typeof rawItem !== 'object') {
      res.status(400).json({ error: 'Invalid cart item format.' });
      return;
    }
    const itemObj = rawItem as Record<string, unknown>;
    const productId = cleanStr(itemObj.productId, 64);
    const size = cleanStr(itemObj.size, 32);
    const color = cleanStr(itemObj.color, 64);
    const quantity = Number(itemObj.quantity);

    const product = store.products.find((p) => p.id === productId);
    if (!product) {
      res.status(400).json({ error: 'One or more products in your cart are no longer available.' });
      return;
    }
    if (!product.inStock || product.stockCount <= 0) {
      res.status(400).json({ error: `"${product.name}" is currently out of stock.` });
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      res.status(400).json({ error: `Invalid quantity for "${product.name}".` });
      return;
    }
    if (product.sizes.length > 0 && !product.sizes.includes(size)) {
      res.status(400).json({ error: `Please select a valid size for "${product.name}".` });
      return;
    }
    if (product.colors.length > 0 && !product.colors.some((c) => c.name === color)) {
      res.status(400).json({ error: `Please select a valid color for "${product.name}".` });
      return;
    }

    const unitPrice = product.discountPrice !== null && product.discountPrice > 0 ? product.discountPrice : product.price;
    verifiedItems.push({
      productId: product.id,
      name: product.name,
      size: size || 'Standard',
      color: color || 'Default',
      quantity,
      unitPrice,
      image: product.images[0] || '',
    });
  }

  const subtotal = verifiedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryCharges = subtotal >= 2999 ? 0 : 149;
  const grandTotal = subtotal + deliveryCharges;

  const uniqueNum = `${Date.now().toString().slice(-4)}${crypto.randomInt(10, 99)}`;
  const orderId = `AFH-${new Date().getFullYear()}-${uniqueNum}`;

  const order: Order = {
    id: orderId,
    createdAt: new Date().toISOString(),
    status: 'Pending Owner Confirmation',
    whatsappOpened: true,
    customer: {
      fullName,
      mobile,
      whatsapp,
      address,
      city,
      state,
      pinCode,
      landmark,
    },
    items: verifiedItems,
    subtotal,
    deliveryCharges,
    grandTotal,
    paymentMethod,
  };

  store.orders.unshift(order);
  writeStore(store);

  const receiptToken = signToken({ orderId: order.id, scope: 'receipt' }, 60 * 60 * 24);
  res.status(201).json({ order, receiptToken });
});

// Token-verified order receipt lookup (prevents unauthenticated PII enumeration)
app.get('/api/orders/:id/receipt', (req, res) => {
  const token = cleanStr(req.query.token, 512);
  const payload = verifyToken(token);
  if (!payload || payload.scope !== 'receipt' || payload.orderId !== req.params.id) {
    res.status(403).json({ error: 'Valid order receipt token required.' });
    return;
  }
  const store = readStore();
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  res.json({ order });
});

// Public contact form submission
app.post('/api/contact', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const name = cleanStr(body.name, 100);
  const phone = cleanStr(body.phone, 25);
  const email = cleanStr(body.email, 120);
  const message = cleanStr(body.message, 1500);

  if (name.length < 2 || message.length < 5) {
    res.status(400).json({ error: 'Please provide your name and message.' });
    return;
  }

  const store = readStore();
  store.messages.unshift({
    id: `MSG-${crypto.randomUUID().slice(0, 8)}`,
    name,
    phone,
    email,
    message,
    createdAt: new Date().toISOString(),
  });
  writeStore(store);
  res.status(201).json({ ok: true });
});

// Public newsletter signup
app.post('/api/newsletter', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const email = cleanStr(body.email, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  const store = readStore();
  if (!store.subscribers.some((s) => s.email === email)) {
    store.subscribers.unshift({ email, createdAt: new Date().toISOString() });
    writeStore(store);
  }
  res.status(201).json({ ok: true });
});

// Admin authentication status
app.get('/api/admin/auth-status', (_req, res) => {
  const envPasscode = cleanStr(process.env.ADMIN_PASSCODE, 128);
  const store = readStore();
  const usesEnvPasscode = envPasscode.length > 0;
  const hasSavedHash = Boolean(store.adminAuth?.passwordHash);
  res.json({
    configured: usesEnvPasscode || hasSavedHash,
    needsBootstrap: !usesEnvPasscode && !hasSavedHash,
    usesEnvPasscode,
  });
});

// One-time admin password claim (only when env ADMIN_PASSCODE is unset and no hash exists yet)
app.post('/api/admin/bootstrap', (req, res) => {
  const envPasscode = cleanStr(process.env.ADMIN_PASSCODE, 128);
  if (envPasscode.length > 0) {
    res.status(403).json({ error: 'Admin passcode is configured via environment variables.' });
    return;
  }
  const store = readStore();
  if (store.adminAuth?.passwordHash) {
    res.status(409).json({ error: 'Admin passcode has already been claimed.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const passcode = cleanStr(body.passcode, 128);
  if (passcode.length < 8) {
    res.status(400).json({ error: 'Passcode must be at least 8 characters long.' });
    return;
  }
  store.adminAuth = { passwordHash: hashPassword(passcode) };
  writeStore(store);
  const token = signToken({ role: 'admin' }, 60 * 60 * 8);
  res.status(201).json({ token });
});

// Admin login
app.post('/api/admin/login', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const passcode = cleanStr(body.passcode, 128);
  if (!passcode) {
    res.status(400).json({ error: 'Please enter the admin passcode.' });
    return;
  }
  const envPasscode = cleanStr(process.env.ADMIN_PASSCODE, 128);
  const store = readStore();

  let valid = false;
  if (envPasscode.length > 0) {
    valid = sha256Equal(passcode, envPasscode);
  } else if (store.adminAuth?.passwordHash) {
    valid = verifyPasswordHash(passcode, store.adminAuth.passwordHash);
  } else {
    res.status(409).json({ error: 'Admin passcode not yet set up. Please claim your owner passcode first.' });
    return;
  }

  if (!valid) {
    res.status(401).json({ error: 'Incorrect admin passcode.' });
    return;
  }

  const token = signToken({ role: 'admin' }, 60 * 60 * 8);
  res.json({ token });
});

app.get('/api/admin/me', requireAdminAuth, (_req, res) => {
  res.json({ authenticated: true });
});

app.get('/api/admin/dashboard', requireAdminAuth, (_req, res) => {
  const store = readStore();
  res.json({
    products: store.products,
    orders: store.orders,
    banners: store.banners,
    messages: store.messages,
    subscribers: store.subscribers,
  });
});

function validateProductPayload(body: Record<string, unknown>): { product?: Omit<Product, 'id' | 'slug' | 'createdAt'>; error?: string } {
  const name = cleanStr(body.name, 140);
  const category = cleanStr(body.category, 60);
  const description = cleanStr(body.description, 1500);
  const fabricAndCare = cleanStr(body.fabricAndCare, 500) || 'Refer to garment care label.';
  const deliveryInfo = cleanStr(body.deliveryInfo, 500) || 'Dispatched within 48 hours across India.';
  const price = Number(body.price);
  const discountRaw = body.discountPrice;
  const discountPrice = discountRaw === null || discountRaw === '' || discountRaw === undefined ? null : Number(discountRaw);
  const stockCount = Number(body.stockCount);
  const inStock = Boolean(body.inStock) && stockCount > 0;
  const isBestSeller = Boolean(body.isBestSeller);
  const isNewArrival = Boolean(body.isNewArrival);
  const isTrending = Boolean(body.isTrending);

  if (name.length < 3) return { error: 'Product name must be at least 3 characters.' };
  if (!VALID_CATEGORIES.includes(category as (typeof VALID_CATEGORIES)[number])) {
    return { error: 'Invalid primary category.' };
  }
  if (!Number.isFinite(price) || price <= 0 || price > 500000) {
    return { error: 'Price must be a valid positive amount.' };
  }
  if (discountPrice !== null && (!Number.isFinite(discountPrice) || discountPrice <= 0 || discountPrice >= price)) {
    return { error: 'Discount price must be greater than 0 and lower than the original price.' };
  }
  if (!Number.isInteger(stockCount) || stockCount < 0 || stockCount > 10000) {
    return { error: 'Stock count must be a non-negative integer.' };
  }
  if (description.length < 10) return { error: 'Description must be at least 10 characters.' };

  const subcategoriesRaw = Array.isArray(body.subcategories) ? body.subcategories : [category];
  const subcategories = Array.from(
    new Set(
      subcategoriesRaw
        .map((s) => cleanStr(s, 60))
        .filter((s) => VALID_CATEGORIES.includes(s as (typeof VALID_CATEGORIES)[number]))
    )
  );
  if (!subcategories.includes(category)) subcategories.unshift(category);

  const sizesRaw = Array.isArray(body.sizes) ? body.sizes : ['Free Size'];
  const sizes = sizesRaw.map((s) => cleanStr(s, 24)).filter(Boolean).slice(0, 12);
  if (sizes.length === 0) return { error: 'At least one size is required.' };

  const colorsRaw = Array.isArray(body.colors) ? body.colors : [];
  const colors: ColorOption[] = colorsRaw
    .map((c) => {
      if (!c || typeof c !== 'object') return null;
      const obj = c as Record<string, unknown>;
      const colorName = cleanStr(obj.name, 48);
      const hex = cleanStr(obj.hex, 12);
      if (!colorName || !/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
      return { name: colorName, hex };
    })
    .filter((c): c is ColorOption => c !== null)
    .slice(0, 10);
  if (colors.length === 0) return { error: 'At least one valid color swatch is required.' };

  const imagesRaw = Array.isArray(body.images) ? body.images : [];
  const images = imagesRaw.map((img) => cleanStr(img, 500)).filter(isSafeImageRef).slice(0, 8);
  if (images.length === 0) return { error: 'At least one valid product image is required.' };

  return {
    product: {
      name,
      category,
      subcategories,
      price: Math.round(price),
      discountPrice: discountPrice !== null ? Math.round(discountPrice) : null,
      description,
      fabricAndCare,
      deliveryInfo,
      sizes,
      colors,
      images,
      inStock,
      stockCount,
      isBestSeller,
      isNewArrival,
      isTrending,
    },
  };
}

app.post('/api/admin/products', requireAdminAuth, (req, res) => {
  const { product, error } = validateProductPayload(req.body as Record<string, unknown>);
  if (error || !product) {
    res.status(400).json({ error: error || 'Invalid product payload.' });
    return;
  }
  const store = readStore();
  const id = `afh-${crypto.randomUUID().slice(0, 8)}`;
  const slug = `${slugify(product.name)}-${id.slice(-4)}`;
  const created: Product = {
    ...product,
    id,
    slug,
    createdAt: new Date().toISOString(),
  };
  store.products.unshift(created);
  writeStore(store);
  res.status(201).json({ product: created });
});

app.put('/api/admin/products/:id', requireAdminAuth, (req, res) => {
  const store = readStore();
  const idx = store.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const { product, error } = validateProductPayload(req.body as Record<string, unknown>);
  if (error || !product) {
    res.status(400).json({ error: error || 'Invalid product payload.' });
    return;
  }
  const existing = store.products[idx];
  const updated: Product = {
    ...product,
    id: existing.id,
    slug: existing.slug,
    createdAt: existing.createdAt,
  };
  store.products[idx] = updated;
  writeStore(store);
  res.json({ product: updated });
});

app.delete('/api/admin/products/:id', requireAdminAuth, (req, res) => {
  const store = readStore();
  const idx = store.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  store.products.splice(idx, 1);
  writeStore(store);
  res.json({ ok: true });
});

app.patch('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const status = cleanStr(body.status, 60);
  if (!VALID_ORDER_STATUSES.includes(status as (typeof VALID_ORDER_STATUSES)[number])) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }
  const store = readStore();
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  order.status = status;
  writeStore(store);
  res.json({ order });
});

app.put('/api/admin/banners', requireAdminAuth, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const store = readStore();
  const nextBanners: Banners = {
    announcementText: cleanStr(body.announcementText, 220) || store.banners.announcementText,
    heroEyebrow: cleanStr(body.heroEyebrow, 100) || store.banners.heroEyebrow,
    heroHeadline: cleanStr(body.heroHeadline, 140) || store.banners.heroHeadline,
    heroSubtitle: cleanStr(body.heroSubtitle, 400) || store.banners.heroSubtitle,
    heroImage: isSafeImageRef(cleanStr(body.heroImage, 500)) ? cleanStr(body.heroImage, 500) : store.banners.heroImage,
    promoEyebrow: cleanStr(body.promoEyebrow, 100) || store.banners.promoEyebrow,
    promoTitle: cleanStr(body.promoTitle, 140) || store.banners.promoTitle,
    promoSubtitle: cleanStr(body.promoSubtitle, 400) || store.banners.promoSubtitle,
    promoImage: isSafeImageRef(cleanStr(body.promoImage, 500)) ? cleanStr(body.promoImage, 500) : store.banners.promoImage,
  };
  store.banners = nextBanners;
  writeStore(store);
  res.json({ banners: nextBanners });
});

app.post('/api/admin/upload', requireAdminAuth, (req, res) => {
  const body = req.body as Record<string, unknown>;
  const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPEG, or WEBP images are allowed.' });
    return;
  }
  const mime = match[1];
  const base64Data = match[2];
  const buf = Buffer.from(base64Data, 'base64');
  if (buf.length === 0 || buf.length > 2 * 1024 * 1024) {
    res.status(400).json({ error: 'Image file must be under 2 MB.' });
    return;
  }

  // Magic-byte validation
  const isPng = buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isWebp = buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';

  let ext = '';
  if (mime === 'image/png' && isPng) ext = 'png';
  else if (mime === 'image/jpeg' && isJpeg) ext = 'jpg';
  else if (mime === 'image/webp' && isWebp) ext = 'webp';
  else {
    res.status(400).json({ error: 'Image binary signature does not match declared file type.' });
    return;
  }

  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }
  fs.writeFileSync(targetPath, buf);
  res.status(201).json({ url: `/uploads/${filename}` });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Afsha Fashion's Hub server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
