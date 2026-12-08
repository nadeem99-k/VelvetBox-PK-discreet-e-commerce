import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const IS_VERCEL = Boolean(process.env.VERCEL);
const SEED_DATA_DIR = path.join(ROOT, 'data');
const DATA_DIR = IS_VERCEL ? path.join(os.tmpdir(), 'velvetbox-data') : SEED_DATA_DIR;
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const SEED_PRODUCTS_FILE = path.join(ROOT, 'src', 'data', 'products.json');
const PRODUCTS_FILE = IS_VERCEL ? path.join(DATA_DIR, 'products.json') : SEED_PRODUCTS_FILE;
const DIST_DIR = path.join(ROOT, 'dist');
const BUNDLED_PRODUCTS = require('../src/data/products.json');

function loadEnvFiles() {
  for (const fileName of ['.env', '.env.local']) {
    const filePath = path.join(ROOT, fileName);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  }
}

loadEnvFiles();

const VALID_STATUSES = [
  'Order Placed',
  'Discreet Packing',
  'Handed to Courier',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];
const VALID_PAYMENT_STATUSES = ['Pending Verification', 'Verified', 'Paid Full', 'Rejected'];

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function writeJsonAtomic(filePath, data) {
  const tmp = `${filePath}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, filePath);
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

const DEFAULT_SETTINGS = {
  storeName: 'VelvetBox PK',
  tagline: 'Lush Private Store',
  whatsappNumber: '923272017305',
  easypaisa: {
    service: 'Easypaisa',
    number: '03422168420',
    formattedNumber: '0342-2168420',
    title: 'Rashed Ali',
  },
  advancePercent: 50,
  freeDeliveryLabel: 'Free Delivery on Cash (All Pakistan)',
  deliveryEta: '1–3 Working Days (Same Day in LHR / KHI / ISB)',
  tickerItems: [
    'Free Delivery on Cash Across Pakistan (Rs. 0 Charges)',
    '100% Plain Private Box — Zero Product Name Outside',
    '494+ Imported Products Starting from Rs. 999',
    'Use Code VELVET10 for Extra 10% OFF',
    'Same-Day Dispatch in Lahore, Karachi & Islamabad',
    'Delay Pills • Delay Spray • Royal Honey • Perfumes • Dolls',
  ],
  promoCodes: [
    { code: 'VELVET10', type: 'percent', value: 10, active: true, label: '10% OFF' },
    { code: 'PAK500', type: 'flat', value: 500, active: true, label: 'Rs. 500 OFF' },
  ],
  checkoutPaused: false,
  maintenanceMessage: '',
  tokenVersion: 1,
};

function getEnvAdminPassword() {
  return String(process.env.ADMIN_PASSWORD || '').trim();
}

function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function getStableTokenSecret() {
  if (process.env.TOKEN_SECRET) return String(process.env.TOKEN_SECRET).trim();
  if (IS_VERCEL) {
    return crypto
      .createHmac('sha256', 'velvetbox-pk-vercel-secret')
      .update(getEnvAdminPassword() || 'sanarehan')
      .digest('hex');
  }
  return crypto.randomBytes(32).toString('hex');
}

function ensureSettings() {
  const envPass = getEnvAdminPassword();
  const envFingerprint = envPass ? sha256Hex(envPass) : '';
  const stableSecret = getStableTokenSecret();
  const existing = readJsonSafe(SETTINGS_FILE, null);
  if (!existing) {
    const initialPass = envPass || 'sanarehan';
    const created = {
      ...DEFAULT_SETTINGS,
      adminPasswordHash: hashPassword(initialPass),
      ...(envFingerprint ? { envPasswordSynced: envFingerprint } : {}),
      tokenSecret: stableSecret,
    };
    writeJsonAtomic(SETTINGS_FILE, created);
    return created;
  }
  let changed = false;
  const merged = { ...DEFAULT_SETTINGS, ...existing };
  if (envPass && merged.envPasswordSynced !== envFingerprint) {
    merged.adminPasswordHash = hashPassword(envPass);
    merged.envPasswordSynced = envFingerprint;
    merged.tokenVersion = (Number(merged.tokenVersion) || 1) + 1;
    changed = true;
  } else if (!merged.adminPasswordHash) {
    merged.adminPasswordHash = hashPassword(envPass || 'sanarehan');
    changed = true;
  }
  if (!merged.tokenSecret || (IS_VERCEL && merged.tokenSecret !== stableSecret)) {
    merged.tokenSecret = stableSecret;
    changed = true;
  }
  if (!merged.tokenVersion) {
    merged.tokenVersion = 1;
    changed = true;
  }
  if (changed) writeJsonAtomic(SETTINGS_FILE, merged);
  return merged;
}

if (process.argv.includes('--reset-admin')) {
  const targetPass = getEnvAdminPassword() || 'sanarehan';
  const current = ensureSettings();
  current.adminPasswordHash = hashPassword(targetPass);
  current.tokenVersion = (Number(current.tokenVersion) || 1) + 1;
  if (getEnvAdminPassword()) {
    current.envPasswordSynced = sha256Hex(targetPass);
  } else {
    delete current.envPasswordSynced;
  }
  writeJsonAtomic(SETTINGS_FILE, current);
  console.log(
    getEnvAdminPassword()
      ? 'Admin password reset from ADMIN_PASSWORD environment variable.'
      : 'Admin password reset to default (sanarehan).'
  );
  process.exit(0);
}

ensureSettings();

function getSettingsRaw() {
  return ensureSettings();
}

function getPublicSettings() {
  const {
    adminPasswordHash: _p,
    tokenSecret: _s,
    tokenVersion: _v,
    envPasswordSynced: _e,
    ...pub
  } = getSettingsRaw();
  return pub;
}

function signAdminToken(secret, tokenVersion = 1) {
  const exp = Date.now() + 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', v: tokenVersion, exp })).toString(
    'base64url'
  );
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt: new Date(exp).toISOString() };
}

function verifyAdminToken(token, secret, currentVersion = 1) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    return (
      data.role === 'admin' &&
      Number(data.v) === Number(currentVersion) &&
      Number(data.exp) > Date.now()
    );
  } catch {
    return false;
  }
}

const adminLoginAttempts = new Map();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

function getClientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim();
}

function requireAdmin(req, res, next) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');

  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const settings = getSettingsRaw();
  if (!verifyAdminToken(token, settings.tokenSecret, settings.tokenVersion || 1)) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }
  next();
}

function signUserToken(user, secret) {
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ role: 'user', userId: user.id, username: user.username, exp })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt: new Date(exp).toISOString() };
}

function verifyUserToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (data.role !== 'user' || !data.userId || Number(data.exp) <= Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _p, ...safe } = user;
  return safe;
}

function getUsers() {
  return readJsonSafe(USERS_FILE, []);
}

function requireUser(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const settings = getSettingsRaw();
  const decoded = verifyUserToken(token, settings.tokenSecret);
  if (!decoded) {
    return res.status(401).json({ error: 'Please sign up or log in to continue.' });
  }
  const user = getUsers().find((u) => u.id === decoded.userId);
  if (!user) {
    return res.status(401).json({ error: 'Account not found. Please log in again.' });
  }
  req.user = user;
  next();
}

// Initialize data files if missing (seed from repo data/ on Vercel /tmp)
if (!fs.existsSync(ORDERS_FILE)) {
  const seedOrders = IS_VERCEL
    ? readJsonSafe(path.join(SEED_DATA_DIR, 'orders.json'), [])
    : [];
  writeJsonAtomic(ORDERS_FILE, seedOrders);
}

if (!fs.existsSync(REVIEWS_FILE)) {
  const seedReviews = IS_VERCEL
    ? readJsonSafe(path.join(SEED_DATA_DIR, 'reviews.json'), [])
    : [];
  writeJsonAtomic(REVIEWS_FILE, seedReviews);
}

if (!fs.existsSync(USERS_FILE)) {
  writeJsonAtomic(USERS_FILE, []);
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '6mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

function getProducts() {
  if (IS_VERCEL) {
    if (fs.existsSync(PRODUCTS_FILE)) {
      return readJsonSafe(PRODUCTS_FILE, BUNDLED_PRODUCTS);
    }
    return BUNDLED_PRODUCTS;
  }
  return readJsonSafe(PRODUCTS_FILE, BUNDLED_PRODUCTS);
}

function getOrders() {
  return readJsonSafe(ORDERS_FILE, []);
}

function getReviews() {
  return readJsonSafe(REVIEWS_FILE, []);
}

function computeOrderSummary(orders) {
  const statusCounts = {};
  for (const st of VALID_STATUSES) statusCounts[st] = 0;
  const cityTotals = {};

  let totalRevenue = 0;
  let deliveredRevenue = 0;
  let advanceCollected = 0;
  let pendingVerificationCount = 0;
  let codRemainingTotal = 0;

  for (const o of orders) {
    const tot = Number(o.total) || 0;
    const adv = Number(o.advanceAmount) || 0;
    const cod = Number(o.codRemainingAmount) || 0;
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;

    if (o.status !== 'Cancelled') {
      totalRevenue += tot;
      if (o.status === 'Delivered') deliveredRevenue += tot;
      if (o.paymentStatus === 'Verified' || o.paymentStatus === 'Paid Full') {
        advanceCollected += adv;
      }
      if (o.paymentStatus === 'Pending Verification') {
        pendingVerificationCount += 1;
      }
      if (o.status !== 'Delivered') {
        codRemainingTotal += cod;
      }
      const city = o.customer?.city;
      if (city) {
        cityTotals[city] = (cityTotals[city] || 0) + 1;
      }
    }
  }

  const topCities = Object.entries(cityTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([city, count]) => ({ city, count }));

  return {
    totalOrders: orders.length,
    totalRevenue,
    deliveredRevenue,
    advanceCollected,
    pendingVerificationCount,
    codRemainingTotal,
    citiesCount: Object.keys(cityTotals).length,
    statusCounts,
    topCities,
  };
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function saveBase64Image(dataUrl, filename = 'upload.jpg') {
  const match = String(dataUrl || '').match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return null;
  if (IS_VERCEL) {
    return dataUrl;
  }
  let ext = match[1].toLowerCase();
  if (ext === 'jpeg') ext = 'jpg';
  if (!['jpg', 'png', 'webp', 'gif'].includes(ext)) ext = 'jpg';
  const baseName = slugify(path.basename(filename, path.extname(filename))) || 'product';
  const finalName = `${Date.now()}-${baseName}.${ext}`;
  const buffer = Buffer.from(match[2], 'base64');
  fs.writeFileSync(path.join(UPLOADS_DIR, finalName), buffer);
  return `/uploads/${finalName}`;
}

// ==========================================
// PUBLIC HEALTH & STOREFRONT ROUTES
// ==========================================

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'VelvetBox PK Store API',
    uptimeSeconds: Math.round(process.uptime()),
    productCount: getProducts().length,
    orderCount: getOrders().length,
  });
});

app.get('/api/settings', (_req, res) => {
  res.json(getPublicSettings());
});

app.get('/api/products', (req, res) => {
  let list = getProducts();
  const { category, q, minPrice, maxPrice, sort } = req.query;

  if (category && category !== 'All') {
    list = list.filter((p) => p.category === category);
  }
  if (q) {
    const term = String(q).trim().toLowerCase();
    list = list.filter((p) => `${p.title} ${p.category} ${p.slug}`.toLowerCase().includes(term));
  }
  if (minPrice) {
    list = list.filter((p) => p.price >= Number(minPrice));
  }
  if (maxPrice) {
    list = list.filter((p) => p.price <= Number(maxPrice));
  }
  if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);

  res.json(list);
});

app.get('/api/orders/track/:query', (req, res) => {
  const q = String(req.params.query || '').trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const orders = getOrders();
  const matches = orders
    .filter(
      (o) =>
        o.trackingId.toLowerCase() === q ||
        (digits.length >= 7 && (o.customer?.phone || '').replace(/\D/g, '') === digits)
    )
    .map((o) => ({
      trackingId: o.trackingId,
      createdAt: o.createdAt,
      status: o.status,
      customer: {
        name: o.customer?.name,
        phone: o.customer?.phone,
        province: o.customer?.province,
        city: o.customer?.city,
      },
      delivery: o.delivery,
      paymentMethod: o.paymentMethod,
      advanceChannel: o.advanceChannel,
      paymentReference: o.paymentReference,
      paymentStatus: o.paymentStatus,
      subtotal: o.subtotal,
      discount: o.discount,
      total: o.total,
      advanceAmount: o.advanceAmount,
      codRemainingAmount: o.codRemainingAmount,
      timeline: o.timeline,
      items: o.items,
    }));

  if (matches.length === 0) {
    return res
      .status(404)
      .json({ error: 'No matching order found for that Tracking ID or phone number.' });
  }
  res.json(matches);
});

// Create order: Requires logged-in user + Free Delivery on Cash + Advance % + Screenshot
app.post('/api/orders', requireUser, (req, res) => {
  const settings = getPublicSettings();
  if (settings.checkoutPaused) {
    return res.status(503).json({
      error: settings.maintenanceMessage || 'Checkout is temporarily paused. Please contact WhatsApp support.',
    });
  }

  const body = req.body || {};
  const customer = body.customer || {};
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (!customer.name || !customer.phone || !customer.city || !customer.address || rawItems.length === 0) {
    return res
      .status(400)
      .json({ error: 'Please fill in your Name, Mobile Number, City, and Address.' });
  }

  const cleanDigits = String(customer.phone).replace(/\D/g, '');
  if (cleanDigits.length < 10 || cleanDigits.length > 13) {
    return res
      .status(400)
      .json({ error: 'Please enter a valid Pakistani mobile number (03XX-XXXXXXX).' });
  }

  if (
    !body.paymentScreenshot ||
    typeof body.paymentScreenshot !== 'string' ||
    !body.paymentScreenshot.startsWith('data:image/')
  ) {
    return res.status(400).json({
      error: `Please upload your ${settings.advancePercent}% ${settings.easypaisa.service} payment screenshot to place the order.`,
    });
  }

  const catalog = getProducts();
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const verifiedItems = [];
  for (const item of rawItems) {
    const prod = byId.get(Number(item.id));
    if (!prod || prod.inStock === false) continue;
    const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    verifiedItems.push({
      id: prod.id,
      slug: prod.slug,
      title: prod.title,
      price: prod.price,
      quantity: qty,
      image: prod.image,
    });
  }

  if (verifiedItems.length === 0) {
    return res.status(400).json({ error: 'No valid in-stock products found in order.' });
  }

  const subtotal = verifiedItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const promo = String(body.promoCode || '').trim().toUpperCase();
  let discount = 0;
  const matchedPromo = (settings.promoCodes || []).find(
    (p) => p.active && String(p.code).toUpperCase() === promo
  );
  if (matchedPromo) {
    if (matchedPromo.type === 'percent') {
      discount = Math.round(subtotal * (Number(matchedPromo.value) / 100));
    } else {
      discount = Math.min(Number(matchedPromo.value) || 0, subtotal);
    }
  }

  const deliveryFee = 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const advPct = Math.max(10, Math.min(100, Number(settings.advancePercent) || 50));
  const advanceAmount = Math.ceil((total * advPct) / 100);
  const codRemainingAmount = total - advanceAmount;

  const orders = getOrders();
  let trackingId = '';
  do {
    trackingId = `VBP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (orders.some((o) => o.trackingId === trackingId));

  const now = new Date().toISOString();
  const ep = settings.easypaisa;
  const order = {
    trackingId,
    userId: req.user.id,
    username: req.user.username,
    createdAt: now,
    status: 'Order Placed',
    customer: {
      name: String(customer.name).trim(),
      phone: String(customer.phone).trim(),
      whatsapp: String(customer.whatsapp || customer.phone).trim(),
      province: String(customer.province || 'Punjab'),
      city: String(customer.city).trim(),
      address: String(customer.address).trim(),
    },
    delivery: {
      courier: settings.freeDeliveryLabel || 'Free Delivery on Cash (All Pakistan)',
      packaging: String(body.delivery?.packaging || 'Plain Brown Private Box (No Product Name)'),
      slipLabel: String(body.delivery?.slipLabel || 'Personal Care / Home Item'),
      fee: 0,
    },
    paymentMethod: `Free Delivery on Cash (${advPct}% ${ep.service} Advance + ${100 - advPct}% Cash on Delivery)`,
    advanceChannel: `${ep.service} (${ep.number} - ${ep.title})`,
    paymentReference: String(body.paymentReference || '').trim(),
    paymentScreenshot: body.paymentScreenshot,
    paymentStatus: 'Pending Verification',
    promoCode: matchedPromo ? promo : '',
    subtotal,
    discount,
    total,
    advanceAmount,
    codRemainingAmount,
    notes: String(body.notes || '').trim(),
    timeline: [
      {
        status: 'Order Placed',
        timestamp: now,
        note: `${ep.service} screenshot uploaded for ${advPct}% advance (Rs. ${advanceAmount.toLocaleString('en-PK')}) to ${ep.title} (${ep.number}). Remaining Rs. ${codRemainingAmount.toLocaleString('en-PK')} cash on delivery.`,
      },
    ],
    items: verifiedItems,
  };

  orders.unshift(order);
  writeJsonAtomic(ORDERS_FILE, orders);

  // Save/update delivery details onto the customer's profile
  const users = getUsers();
  const uIdx = users.findIndex((u) => u.id === req.user.id);
  if (uIdx !== -1) {
    users[uIdx] = {
      ...users[uIdx],
      name: users[uIdx].name || order.customer.name,
      phone: order.customer.phone || users[uIdx].phone,
      whatsapp: order.customer.whatsapp || users[uIdx].whatsapp,
      province: order.customer.province || users[uIdx].province,
      city: order.customer.city || users[uIdx].city,
      address: order.customer.address || users[uIdx].address,
      preferredPackaging: order.delivery.packaging || users[uIdx].preferredPackaging,
      updatedAt: now,
    };
    writeJsonAtomic(USERS_FILE, users);
  }

  res.status(201).json(order);
});

app.get('/api/reviews/:productId', (req, res) => {
  const pid = Number(req.params.productId);
  const reviews = getReviews().filter((r) => r.productId === pid);
  res.json(reviews);
});

app.post('/api/reviews/:productId', (req, res) => {
  const pid = Number(req.params.productId);
  const { author, city, rating, comment } = req.body || {};
  if (!author || !comment) {
    return res.status(400).json({ error: 'Author name and review comment are required.' });
  }
  const reviews = getReviews();
  const review = {
    id: `rev-${Date.now()}`,
    productId: pid,
    author: String(author).trim().slice(0, 40),
    city: String(city || 'Pakistan').trim().slice(0, 30),
    rating: Math.max(1, Math.min(5, Number(rating) || 5)),
    comment: String(comment).trim().slice(0, 500),
    createdAt: new Date().toISOString(),
    verified: true,
  };
  reviews.unshift(review);
  writeJsonAtomic(REVIEWS_FILE, reviews);
  res.status(201).json(review);
});

// ==========================================
// CUSTOMER AUTHENTICATION & PROFILE ROUTES
// ==========================================

app.post('/api/auth/signup', (req, res) => {
  const body = req.body || {};
  const name = String(body.name || '').trim();
  const rawUsername = String(body.username || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (name.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  if (!/^[a-z0-9_.-]{2,30}$/.test(rawUsername)) {
    return res.status(400).json({
      error: 'Username must be 2–30 characters using letters, numbers, dots, dashes, or underscores.',
    });
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters.' });
  }

  const users = getUsers();
  if (users.some((u) => u.username.toLowerCase() === rawUsername)) {
    return res.status(409).json({ error: 'That username is already taken. Please choose another or log in.' });
  }

  const now = new Date().toISOString();
  const newUser = {
    id: `usr-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name,
    username: rawUsername,
    passwordHash: hashPassword(password),
    phone: String(body.phone || '').trim(),
    whatsapp: String(body.whatsapp || body.phone || '').trim(),
    province: String(body.province || 'Punjab').trim(),
    city: String(body.city || '').trim(),
    address: String(body.address || '').trim(),
    preferredPackaging: String(
      body.preferredPackaging || 'Plain Brown Private Box (No Product Name)'
    ).trim(),
    createdAt: now,
    updatedAt: now,
  };

  users.unshift(newUser);
  writeJsonAtomic(USERS_FILE, users);

  const settings = getSettingsRaw();
  const { token, expiresAt } = signUserToken(newUser, settings.tokenSecret);
  res.status(201).json({ token, expiresAt, user: sanitizeUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const cleanUser = String(username || '').trim().toLowerCase();
  if (!cleanUser || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  const user = getUsers().find((u) => u.username.toLowerCase() === cleanUser);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  const settings = getSettingsRaw();
  const { token, expiresAt } = signUserToken(user, settings.tokenSecret);
  res.json({ token, expiresAt, user: sanitizeUser(user) });
});

app.get('/api/auth/me', requireUser, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.put('/api/auth/profile', requireUser, (req, res) => {
  const body = req.body || {};
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Account not found.' });

  const current = users[idx];
  const nextName = body.name !== undefined ? String(body.name).trim() : current.name;
  if (nextName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }

  let nextUsername = current.username;
  if (body.username !== undefined) {
    const candidate = String(body.username).trim().toLowerCase();
    if (!/^[a-z0-9_.-]{2,30}$/.test(candidate)) {
      return res.status(400).json({
        error: 'Username must be 2–30 characters (letters, numbers, _, ., -).',
      });
    }
    if (
      candidate !== current.username &&
      users.some((u) => u.id !== current.id && u.username.toLowerCase() === candidate)
    ) {
      return res.status(409).json({ error: 'Username is already taken.' });
    }
    nextUsername = candidate;
  }

  const updated = {
    ...current,
    name: nextName,
    username: nextUsername,
    phone: body.phone !== undefined ? String(body.phone).trim() : current.phone,
    whatsapp: body.whatsapp !== undefined ? String(body.whatsapp).trim() : current.whatsapp,
    province: body.province !== undefined ? String(body.province).trim() : current.province,
    city: body.city !== undefined ? String(body.city).trim() : current.city,
    address: body.address !== undefined ? String(body.address).trim() : current.address,
    preferredPackaging:
      body.preferredPackaging !== undefined
        ? String(body.preferredPackaging).trim()
        : current.preferredPackaging,
    updatedAt: new Date().toISOString(),
  };

  users[idx] = updated;
  writeJsonAtomic(USERS_FILE, users);
  res.json({ user: sanitizeUser(updated) });
});

app.post('/api/auth/change-password', requireUser, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Account not found.' });
  if (!verifyPassword(currentPassword, users[idx].passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  if (!newPassword || String(newPassword).length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters.' });
  }
  users[idx].passwordHash = hashPassword(String(newPassword));
  users[idx].updatedAt = new Date().toISOString();
  writeJsonAtomic(USERS_FILE, users);
  res.json({ ok: true });
});

app.get('/api/auth/orders', requireUser, (req, res) => {
  const orders = getOrders().filter(
    (o) =>
      o.userId === req.user.id ||
      (req.user.username && o.username === req.user.username)
  );
  res.json(orders);
});

// ==========================================
// ADMIN AUTHENTICATION ROUTES
// ==========================================

app.post('/api/admin/login', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  const ip = getClientIp(req);
  const now = Date.now();
  const record = adminLoginAttempts.get(ip);
  if (record && record.lockedUntil > now) {
    const mins = Math.ceil((record.lockedUntil - now) / 60000);
    return res.status(429).json({
      error: `Too many failed attempts. Access locked for ${mins} minute(s).`,
    });
  }

  const password = String(req.body?.password || '').trim();
  const settings = getSettingsRaw();
  if (!password || !verifyPassword(password, settings.adminPasswordHash)) {
    const expiredLock = record && record.lockedUntil > 0 && record.lockedUntil <= now;
    const nextCount = (expiredLock ? 0 : record?.count || 0) + 1;
    if (nextCount >= MAX_LOGIN_ATTEMPTS) {
      adminLoginAttempts.set(ip, { count: nextCount, lockedUntil: now + LOCKOUT_MS });
      return res.status(429).json({
        error: 'Too many failed attempts. Access locked for 15 minutes.',
      });
    }
    adminLoginAttempts.set(ip, { count: nextCount, lockedUntil: 0 });
    return res.status(401).json({
      error: `Invalid password (${MAX_LOGIN_ATTEMPTS - nextCount} attempts remaining).`,
    });
  }

  adminLoginAttempts.delete(ip);
  const { token, expiresAt } = signAdminToken(settings.tokenSecret, settings.tokenVersion || 1);
  res.json({ token, expiresAt });
});

app.get('/api/admin/verify', requireAdmin, (_req, res) => {
  res.json({ authenticated: true });
});

app.post('/api/admin/logout', requireAdmin, (_req, res) => {
  const settings = getSettingsRaw();
  settings.tokenVersion = (Number(settings.tokenVersion) || 1) + 1;
  writeJsonAtomic(SETTINGS_FILE, settings);
  res.json({ ok: true });
});

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '').trim();
  const newPassword = String(req.body?.newPassword || '').trim();
  const settings = getSettingsRaw();
  if (!verifyPassword(currentPassword, settings.adminPasswordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Admin password must be at least 6 characters.' });
  }
  settings.adminPasswordHash = hashPassword(newPassword);
  settings.tokenVersion = (Number(settings.tokenVersion) || 1) + 1;
  const { token, expiresAt } = signAdminToken(settings.tokenSecret, settings.tokenVersion);
  writeJsonAtomic(SETTINGS_FILE, settings);
  res.json({ ok: true, token, expiresAt });
});

// ==========================================
// ADMIN ORDERS FULL ACCESS ROUTES
// ==========================================

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const allOrders = getOrders();
  const summary = computeOrderSummary(allOrders);
  let orders = allOrders;
  const { status, paymentStatus, q } = req.query;

  if (status && status !== 'All') {
    orders = orders.filter((o) => o.status === status);
  }
  if (paymentStatus && paymentStatus !== 'All') {
    orders = orders.filter((o) => o.paymentStatus === paymentStatus);
  }
  if (q) {
    const term = String(q).trim().toLowerCase();
    orders = orders.filter((o) =>
      `${o.trackingId} ${o.customer?.name} ${o.customer?.phone} ${o.customer?.city} ${o.paymentReference || ''}`
        .toLowerCase()
        .includes(term)
    );
  }

  res.json({ orders, summary });
});

app.patch('/api/admin/orders/:trackingId', requireAdmin, (req, res) => {
  const { trackingId } = req.params;
  const body = req.body || {};
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.trackingId === trackingId);
  if (idx === -1) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  const order = orders[idx];
  if (!Array.isArray(order.timeline)) order.timeline = [];
  const changes = [];

  if (body.status && body.status !== order.status) {
    if (!VALID_STATUSES.includes(body.status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    order.status = body.status;
    changes.push(body.note || `Status updated to ${body.status}.`);
  }

  if (body.paymentStatus && body.paymentStatus !== order.paymentStatus) {
    if (!VALID_PAYMENT_STATUSES.includes(body.paymentStatus)) {
      return res.status(400).json({ error: 'Invalid payment status.' });
    }
    order.paymentStatus = body.paymentStatus;
    changes.push(`Advance payment marked "${body.paymentStatus}".`);
  }

  if (body.paymentReference !== undefined) {
    order.paymentReference = String(body.paymentReference).trim();
  }

  if (body.notes !== undefined) {
    order.notes = String(body.notes).trim();
  }

  if (body.customer && typeof body.customer === 'object') {
    order.customer = {
      ...order.customer,
      name: body.customer.name !== undefined ? String(body.customer.name).trim() : order.customer.name,
      phone: body.customer.phone !== undefined ? String(body.customer.phone).trim() : order.customer.phone,
      whatsapp: body.customer.whatsapp !== undefined ? String(body.customer.whatsapp).trim() : order.customer.whatsapp,
      province: body.customer.province !== undefined ? String(body.customer.province).trim() : order.customer.province,
      city: body.customer.city !== undefined ? String(body.customer.city).trim() : order.customer.city,
      address: body.customer.address !== undefined ? String(body.customer.address).trim() : order.customer.address,
    };
    changes.push('Customer delivery details updated by Admin.');
  }

  if (body.delivery && typeof body.delivery === 'object') {
    order.delivery = {
      ...order.delivery,
      packaging: body.delivery.packaging || order.delivery.packaging,
      slipLabel: body.delivery.slipLabel || order.delivery.slipLabel,
    };
  }

  if (changes.length > 0 || body.note) {
    order.timeline.push({
      status: order.status,
      timestamp: new Date().toISOString(),
      note: changes.length > 0 ? changes.join(' ') : String(body.note),
    });
  }

  orders[idx] = order;
  writeJsonAtomic(ORDERS_FILE, orders);
  res.json(order);
});

app.delete('/api/admin/orders/:trackingId', requireAdmin, (req, res) => {
  const { trackingId } = req.params;
  const orders = getOrders();
  const next = orders.filter((o) => o.trackingId !== trackingId);
  if (next.length === orders.length) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  writeJsonAtomic(ORDERS_FILE, next);
  res.json({ deleted: trackingId });
});

// ==========================================
// ADMIN PRODUCTS FULL CRUD & IMAGE UPLOAD
// ==========================================

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const { filename, dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Valid image file required.' });
  }
  const url = saveBase64Image(dataUrl, filename);
  if (!url) {
    return res.status(400).json({ error: 'Could not decode image.' });
  }
  res.status(201).json({ url });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const body = req.body || {};
  const title = String(body.title || '').trim();
  const category = String(body.category || '').trim();
  const price = Math.round(Number(body.price) || 0);
  const oldPrice = Math.max(price, Math.round(Number(body.oldPrice) || price));

  if (!title || !category || price <= 0) {
    return res.status(400).json({ error: 'Title, category, and valid price are required.' });
  }

  let image = String(body.image || '').trim();
  if (image.startsWith('data:image/')) {
    const saved = saveBase64Image(image, title);
    if (saved) image = saved;
  }
  if (!image) {
    return res.status(400).json({ error: 'Product image URL or upload is required.' });
  }

  const products = getProducts();
  const maxId = products.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0);
  const id = maxId + 1;
  let baseSlug = slugify(body.slug || title) || `product-${id}`;
  let slug = baseSlug;
  let counter = 2;
  while (products.some((p) => p.slug === slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const discountPercent =
    oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  const specs = Array.isArray(body.specs)
    ? body.specs
        .filter((s) => s && s.label && s.value)
        .map((s) => ({ label: String(s.label).trim(), value: String(s.value).trim() }))
    : [
        { label: 'Category', value: category },
        { label: 'Delivery', value: 'Free Cash on Delivery' },
        { label: 'Packaging', value: 'Plain Private Box' },
      ];

  const newProduct = {
    id,
    slug,
    title,
    category,
    price,
    oldPrice,
    discountPercent,
    rating: Math.max(1, Math.min(5, Number(body.rating) || 4.8)),
    reviews: Math.max(0, Number(body.reviews) || 1),
    image,
    sourceUrl: String(body.sourceUrl || ''),
    inStock: body.inStock !== false,
    featured: Boolean(body.featured),
    bestseller: Boolean(body.bestseller),
    specs,
    description:
      String(body.description || '').trim() ||
      `${title} — genuine imported quality in sealed packaging. Ships across Pakistan in a 100% plain private box with Free Delivery on Cash.`,
  };

  products.unshift(newProduct);
  writeJsonAtomic(PRODUCTS_FILE, products);
  res.status(201).json(newProduct);
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const body = req.body || {};
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const existing = products[idx];
  const title = body.title !== undefined ? String(body.title).trim() : existing.title;
  const category = body.category !== undefined ? String(body.category).trim() : existing.category;
  const price = body.price !== undefined ? Math.round(Number(body.price) || 0) : existing.price;
  const oldPrice =
    body.oldPrice !== undefined
      ? Math.max(price, Math.round(Number(body.oldPrice) || price))
      : Math.max(price, existing.oldPrice);

  if (!title || !category || price <= 0) {
    return res.status(400).json({ error: 'Title, category, and valid price are required.' });
  }

  let image = body.image !== undefined ? String(body.image).trim() : existing.image;
  if (image.startsWith('data:image/')) {
    const saved = saveBase64Image(image, title);
    if (saved) image = saved;
  }

  const discountPercent =
    oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  const updated = {
    ...existing,
    title,
    category,
    price,
    oldPrice,
    discountPercent,
    image: image || existing.image,
    inStock: body.inStock !== undefined ? Boolean(body.inStock) : existing.inStock,
    featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
    bestseller: body.bestseller !== undefined ? Boolean(body.bestseller) : existing.bestseller,
    description:
      body.description !== undefined ? String(body.description).trim() : existing.description,
    specs: Array.isArray(body.specs)
      ? body.specs
          .filter((s) => s && s.label && s.value)
          .map((s) => ({ label: String(s.label).trim(), value: String(s.value).trim() }))
      : existing.specs,
  };

  products[idx] = updated;
  writeJsonAtomic(PRODUCTS_FILE, products);
  res.json(updated);
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const products = getProducts();
  const next = products.filter((p) => p.id !== id);
  if (next.length === products.length) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  writeJsonAtomic(PRODUCTS_FILE, next);
  res.json({ deleted: id });
});

// ==========================================
// ADMIN REVIEWS MODERATION
// ==========================================

app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
  const reviews = getReviews();
  const products = getProducts();
  const byId = new Map(products.map((p) => [p.id, p]));
  const enriched = reviews.map((r) => ({
    ...r,
    productTitle: byId.get(r.productId)?.title || `Product #${r.productId}`,
    productSlug: byId.get(r.productId)?.slug || '',
  }));
  res.json(enriched);
});

app.post('/api/admin/reviews', requireAdmin, (req, res) => {
  const { productId, author, city, rating, comment } = req.body || {};
  if (!productId || !author || !comment) {
    return res.status(400).json({ error: 'Product, author, and comment are required.' });
  }
  const reviews = getReviews();
  const review = {
    id: `rev-${Date.now()}`,
    productId: Number(productId),
    author: String(author).trim().slice(0, 40),
    city: String(city || 'Lahore').trim().slice(0, 30),
    rating: Math.max(1, Math.min(5, Number(rating) || 5)),
    comment: String(comment).trim().slice(0, 500),
    createdAt: new Date().toISOString(),
    verified: true,
  };
  reviews.unshift(review);
  writeJsonAtomic(REVIEWS_FILE, reviews);
  res.status(201).json(review);
});

app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const reviews = getReviews();
  const idx = reviews.findIndex((r) => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Review not found.' });
  const { verified, comment, rating } = req.body || {};
  if (verified !== undefined) reviews[idx].verified = Boolean(verified);
  if (comment !== undefined) reviews[idx].comment = String(comment).trim().slice(0, 500);
  if (rating !== undefined) reviews[idx].rating = Math.max(1, Math.min(5, Number(rating) || 5));
  writeJsonAtomic(REVIEWS_FILE, reviews);
  res.json(reviews[idx]);
});

app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const reviews = getReviews();
  const next = reviews.filter((r) => r.id !== id);
  if (next.length === reviews.length) {
    return res.status(404).json({ error: 'Review not found.' });
  }
  writeJsonAtomic(REVIEWS_FILE, next);
  res.json({ deleted: id });
});

app.get('/api/admin/users', requireAdmin, (_req, res) => {
  const users = getUsers();
  const orders = getOrders();
  const enriched = users.map((u) => {
    const userOrders = orders.filter((o) => o.userId === u.id || o.username === u.username);
    const totalSpent = userOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + (Number(o.total) || 0), 0);
    return {
      ...sanitizeUser(u),
      orderCount: userOrders.length,
      totalSpent,
    };
  });
  res.json(enriched);
});

app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const users = getUsers();
  const next = users.filter((u) => u.id !== id);
  if (next.length === users.length) {
    return res.status(404).json({ error: 'User not found.' });
  }
  writeJsonAtomic(USERS_FILE, next);
  res.json({ deleted: id });
});

// ==========================================
// ADMIN STORE SETTINGS
// ==========================================

app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  res.json(getPublicSettings());
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const body = req.body || {};
  const current = getSettingsRaw();

  const next = {
    ...current,
    storeName: body.storeName ? String(body.storeName).trim() : current.storeName,
    tagline: body.tagline !== undefined ? String(body.tagline).trim() : current.tagline,
    whatsappNumber: body.whatsappNumber
      ? String(body.whatsappNumber).replace(/\D/g, '')
      : current.whatsappNumber,
    easypaisa: body.easypaisa
      ? {
          service: String(body.easypaisa.service || current.easypaisa.service).trim(),
          number: String(body.easypaisa.number || current.easypaisa.number).trim(),
          formattedNumber: String(
            body.easypaisa.formattedNumber || body.easypaisa.number || current.easypaisa.formattedNumber
          ).trim(),
          title: String(body.easypaisa.title || current.easypaisa.title).trim(),
        }
      : current.easypaisa,
    advancePercent:
      body.advancePercent !== undefined
        ? Math.max(10, Math.min(100, Number(body.advancePercent) || 50))
        : current.advancePercent,
    freeDeliveryLabel:
      body.freeDeliveryLabel !== undefined
        ? String(body.freeDeliveryLabel).trim()
        : current.freeDeliveryLabel,
    deliveryEta:
      body.deliveryEta !== undefined ? String(body.deliveryEta).trim() : current.deliveryEta,
    tickerItems: Array.isArray(body.tickerItems)
      ? body.tickerItems.map((t) => String(t).trim()).filter(Boolean)
      : current.tickerItems,
    promoCodes: Array.isArray(body.promoCodes)
      ? body.promoCodes
          .filter((p) => p && p.code)
          .map((p) => ({
            code: String(p.code).trim().toUpperCase(),
            type: p.type === 'flat' ? 'flat' : 'percent',
            value: Math.max(1, Number(p.value) || 0),
            active: p.active !== false,
            label:
              String(p.label || '').trim() ||
              (p.type === 'flat' ? `Rs. ${p.value} OFF` : `${p.value}% OFF`),
          }))
      : current.promoCodes,
    checkoutPaused:
      body.checkoutPaused !== undefined ? Boolean(body.checkoutPaused) : current.checkoutPaused,
    maintenanceMessage:
      body.maintenanceMessage !== undefined
        ? String(body.maintenanceMessage).trim()
        : current.maintenanceMessage,
  };

  writeJsonAtomic(SETTINGS_FILE, next);
  res.json(getPublicSettings());
});

if (!IS_VERCEL) {
  if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`VelvetBox PK server listening on http://localhost:${PORT}`);
  });
}

export default app;
