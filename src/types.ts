export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: number;
  slug: string;
  title: string;
  category: string;
  price: number;
  oldPrice: number;
  discountPercent: number;
  rating: number;
  reviews: number;
  image: string;
  sourceUrl: string;
  inStock: boolean;
  featured: boolean;
  bestseller: boolean;
  specs: ProductSpec[];
  description: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Discreet Packing'
  | 'Handed to Courier'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentVerificationStatus =
  | 'Pending Verification'
  | 'Verified'
  | 'Paid Full'
  | 'Rejected';

export interface OrderTimelineEvent {
  status: string;
  timestamp: string;
  note: string;
}

export interface OrderRecord {
  trackingId: string;
  createdAt: string;
  status: OrderStatus;
  customer: {
    name: string;
    phone: string;
    whatsapp?: string;
    email?: string;
    province: string;
    city: string;
    address: string;
  };
  delivery: {
    courier: string;
    packaging: string;
    slipLabel: string;
    fee: number;
  };
  paymentMethod: string;
  advanceChannel?: string;
  paymentReference?: string;
  paymentScreenshot?: string;
  paymentStatus: PaymentVerificationStatus;
  promoCode?: string;
  subtotal: number;
  discount: number;
  total: number;
  advanceAmount: number;
  codRemainingAmount: number;
  notes?: string;
  timeline?: OrderTimelineEvent[];
  items: {
    id: number;
    slug: string;
    title: string;
    price: number;
    quantity: number;
    image: string;
  }[];
}

export interface ProductReview {
  id: string;
  productId: number;
  author: string;
  city: string;
  rating: number;
  comment: string;
  createdAt: string;
  verified: boolean;
  productTitle?: string;
  productSlug?: string;
}

export interface PromoCodeConfig {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  active: boolean;
  label?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  phone: string;
  whatsapp: string;
  province: string;
  city: string;
  address: string;
  preferredPackaging: string;
  createdAt: string;
  updatedAt: string;
  orderCount?: number;
  totalSpent?: number;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  easypaisa: {
    service: string;
    number: string;
    formattedNumber: string;
    title: string;
  };
  advancePercent: number;
  freeDeliveryLabel: string;
  deliveryEta: string;
  tickerItems: string[];
  promoCodes: PromoCodeConfig[];
  checkoutPaused: boolean;
  maintenanceMessage: string;
}
