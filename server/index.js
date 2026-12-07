import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const PRODUCTS_FILE = path.join(ROOT, 'src', 'data', 'products.json');
const DIST_DIR = path.join(ROOT, 'dist');

const FREE_SHIPPING_THRESHOLD = 4500;
const COURIER_FEES = {
  'TCS Discreet COD': 350,
  'Leopards Express COD': 300,
  'Same-Day Private Rider (LHR / KHI / ISB)': 500,
};
const VALID_STATUSES = [
  'Order Placed',
  'Discreet Packing',
  'Handed to Courier',
  'Out for Delivery',
  'Delivered',
];
const VALID_PAYMENT_STATUSES = ['Pending Verification', 'Verified', 'Paid Full'];

fs.mkdirSync(DATA_DIR, { recursive: true });

function writeJsonAtomic(filePath, data) {
  const tmp = `${filePath}.tmp`;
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

// Seed initial order if empty
if (!fs.existsSync(ORDERS_FILE)) {
  const createdAt = new Date(Date.now() - 86400000 * 2).toISOString();
  const sampleOrders = [
    {
      trackingId: 'VBP-2026-8412',
      createdAt,
      status: 'Out for Delivery',
      customer: {
        name: 'Hamza Tariq',
        phone: '0300-4412890',
        whatsapp: '0300-4412890',
        province: 'Punjab',
        city: 'Lahore',
        address: 'DHA Phase 5, Sector C',
      },
      delivery: {
        courier: 'TCS Discreet COD',
        packaging: 'Unmarked Plain Brown Box (Standard Discreet)',
        slipLabel: 'Personal Care & Wellness Item',
        fee: 0,
      },
      paymentMethod: 'Cash on Delivery (50% Advance + 50% COD)',
      advanceChannel: 'JazzCash',
      paymentReference: 'JC-9941283',
      paymentStatus: 'Verified',
      promoCode: 'VELVET10',
      subtotal: 5499,
      discount: 550,
      total: 4949,
      advanceAmount: 2475,
      codRemainingAmount: 2474,
      timeline: [
        { status: 'Order Placed', timestamp: createdAt, note: '50% advance TID submitted (JC-9941283).' },
        { status: 'Discreet Packing', timestamp: new Date(Date.now() - 86400000 * 1.5).toISOString(), note: 'Verified advance & sealed in unmarked plain carton.' },
        { status: 'Handed to Courier', timestamp: new Date(Date.now() - 86400000).toISOString(), note: 'Dispatched via TCS Discreet COD.' },
        { status: 'Out for Delivery', timestamp: new Date(Date.now() - 14400000).toISOString(), note: 'Rider out in Lahore DHA — Rs. 2,474 COD balance.' },
      ],
      items: [
        {
          id: 4,
          slug: '37-5lb-life-size-sex-doll-with-flexible-torso',
          title: '37.5LB Life Size Sex Doll with Flexible Torso',
          price: 5499,
          quantity: 1,
          image: '/images/products/c523a7e8a52583134c6893663161c107.jpg',
        },
      ],
    },
  ];
  writeJsonAtomic(ORDERS_FILE, sampleOrders);
}

if (!fs.existsSync(REVIEWS_FILE)) {
  const sampleReviews = [
    {
      id: 'rev-1',
      productId: 4,
      author: 'Usman K.',
      city: 'Lahore',
      rating: 5,
      comment: 'Packing was 100% plain brown box, courier had no clue. Paid 50% via JazzCash and rest on delivery. Smooth experience!',
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      verified: true,
    },
    {
      id: 'rev-2',
      productId: 1,
      author: 'Saad M.',
      city: 'Karachi',
      rating: 5,
      comment: 'Same-day rider in Karachi arrived in 4 hours. Material is very soft and genuine.',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      verified: true,
    },
  ];
  writeJsonAtomic(REVIEWS_FILE, sampleReviews);
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function getProducts() {
  return readJsonSafe(PRODUCTS_FILE, []);
}

function getOrders() {
  return readJsonSafe(ORDERS_FILE, []);
}

function getReviews() {
  return readJsonSafe(REVIEWS_FILE, []);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'VelvetBox PK Store API',
    uptimeSeconds: Math.round(process.uptime()),
    productCount: getProducts().length,
    orderCount: getOrders().length,
  });
});

// Filterable products API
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

// Orders list + server-side analytics
app.get('/api/orders', (req, res) => {
  let orders = getOrders();
  const { status, q } = req.query;

  // Compute summary across all orders
  const summary = {
    totalOrders: orders.length,
    totalRevenue: orders.reduce((s, o) => s + (Number(o.total) || 0), 0),
    advanceCollected: orders.reduce(
      (s, o) => s + (o.paymentStatus !== 'Pending Verification' ? Number(o.advanceAmount) || 0 : 0),
      0
    ),
    pendingVerificationCount: orders.filter((o) => o.paymentStatus === 'Pending Verification').length,
    codRemainingTotal: orders.reduce(
      (s, o) => s + (o.status !== 'Delivered' ? Number(o.codRemainingAmount) || 0 : 0),
      0
    ),
    citiesCount: new Set(orders.map((o) => o.customer?.city).filter(Boolean)).size,
  };

  if (status && status !== 'All') {
    orders = orders.filter((o) => o.status === status);
  }
  if (q) {
    const term = String(q).trim().toLowerCase();
    orders = orders.filter((o) =>
      `${o.trackingId} ${o.customer?.name} ${o.customer?.phone} ${o.customer?.city}`
        .toLowerCase()
        .includes(term)
    );
  }

  res.json({ orders, summary });
});

app.get('/api/orders/track/:query', (req, res) => {
  const q = String(req.params.query || '').trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const orders = getOrders();
  const matches = orders.filter(
    (o) =>
      o.trackingId.toLowerCase() === q ||
      (digits.length >= 7 && o.customer.phone.replace(/\D/g, '') === digits)
  );
  if (matches.length === 0) {
    return res.status(404).json({ error: 'No matching order found for that Tracking ID or phone number.' });
  }
  res.json(matches);
});

// Server-validated order creation with 50% advance COD enforcement
app.post('/api/orders', (req, res) => {
  const body = req.body || {};
  const customer = body.customer || {};
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (!customer.name || !customer.phone || !customer.city || !customer.address || rawItems.length === 0) {
    return res.status(400).json({ error: 'Missing required customer details or cart items.' });
  }

  const cleanDigits = String(customer.phone).replace(/\D/g, '');
  if (cleanDigits.length < 10 || cleanDigits.length > 13) {
    return res.status(400).json({ error: 'Please enter a valid Pakistani mobile number (e.g. 03XX-XXXXXXX).' });
  }

  // Re-verify item prices from authoritative catalog
  const catalog = getProducts();
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const verifiedItems = [];
  for (const item of rawItems) {
    const prod = byId.get(Number(item.id));
    if (!prod) continue;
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
    return res.status(400).json({ error: 'No valid catalog items found in order.' });
  }

  const subtotal = verifiedItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const promo = String(body.promoCode || '').trim().toUpperCase();
  let discount = 0;
  if (promo === 'VELVET10') discount = Math.round(subtotal * 0.1);
  else if (promo === 'PAK500') discount = Math.min(500, subtotal);

  const courierName = body.delivery?.courier || 'TCS Discreet COD';
  const baseFee = COURIER_FEES[courierName] ?? 350;
  const isSameDay = courierName.includes('Same-Day');
  const deliveryFee = subtotal >= FREE_SHIPPING_THRESHOLD && !isSameDay ? 0 : baseFee;

  const total = Math.max(0, subtotal - discount + deliveryFee);
  const paymentMethod = String(body.paymentMethod || 'Cash on Delivery (50% Advance + 50% COD)');
  const isCod = paymentMethod.toLowerCase().includes('cod') || paymentMethod.toLowerCase().includes('50%');

  const advanceAmount = isCod ? Math.ceil(total * 0.5) : total;
  const codRemainingAmount = isCod ? total - advanceAmount : 0;

  const orders = getOrders();
  let trackingId = '';
  do {
    trackingId = `VBP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (orders.some((o) => o.trackingId === trackingId));

  const now = new Date().toISOString();
  const order = {
    trackingId,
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
      courier: courierName,
      packaging: String(body.delivery?.packaging || 'Unmarked Plain Brown Box (Standard Discreet)'),
      slipLabel: String(body.delivery?.slipLabel || 'Personal Care & Wellness Item'),
      fee: deliveryFee,
    },
    paymentMethod,
    advanceChannel: String(body.advanceChannel || (isCod ? 'JazzCash' : paymentMethod)),
    paymentReference: String(body.paymentReference || '').trim(),
    paymentStatus: 'Pending Verification',
    promoCode: promo,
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
        note: isCod
          ? `Order created. 50% advance (Rs. ${advanceAmount.toLocaleString('en-PK')}) pending verification; Rs. ${codRemainingAmount.toLocaleString('en-PK')} COD on delivery.`
          : `Full prepaid order (Rs. ${total.toLocaleString('en-PK')}) submitted for priority dispatch.`,
      },
    ],
    items: verifiedItems,
  };

  orders.unshift(order);
  writeJsonAtomic(ORDERS_FILE, orders);
  res.status(201).json(order);
});

app.patch('/api/orders/:trackingId/status', (req, res) => {
  const { trackingId } = req.params;
  const { status, note } = req.body || {};
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.trackingId === trackingId);
  if (idx === -1) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  orders[idx].status = status;
  if (!Array.isArray(orders[idx].timeline)) orders[idx].timeline = [];
  orders[idx].timeline.push({
    status,
    timestamp: new Date().toISOString(),
    note: note || `Status updated to ${status}.`,
  });
  writeJsonAtomic(ORDERS_FILE, orders);
  res.json(orders[idx]);
});

app.patch('/api/orders/:trackingId/payment', (req, res) => {
  const { trackingId } = req.params;
  const { paymentStatus, paymentReference } = req.body || {};
  if (!VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
    return res.status(400).json({ error: 'Invalid payment status.' });
  }
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.trackingId === trackingId);
  if (idx === -1) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  orders[idx].paymentStatus = paymentStatus;
  if (paymentReference !== undefined) {
    orders[idx].paymentReference = String(paymentReference).trim();
  }
  if (!Array.isArray(orders[idx].timeline)) orders[idx].timeline = [];
  orders[idx].timeline.push({
    status: orders[idx].status,
    timestamp: new Date().toISOString(),
    note: `Payment marked "${paymentStatus}"${orders[idx].paymentReference ? ` (TID: ${orders[idx].paymentReference})` : ''}.`,
  });
  writeJsonAtomic(ORDERS_FILE, orders);
  res.json(orders[idx]);
});

app.delete('/api/orders/:trackingId', (req, res) => {
  const { trackingId } = req.params;
  const orders = getOrders();
  const next = orders.filter((o) => o.trackingId !== trackingId);
  if (next.length === orders.length) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  writeJsonAtomic(ORDERS_FILE, next);
  res.json({ deleted: trackingId });
});

// Product Reviews API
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

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`VelvetBox PK server listening on http://localhost:${PORT}`);
});
