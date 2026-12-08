import { StoreSettings } from '../types';

export const PAKISTAN_PROVINCES: Record<string, string[]> = {
  Punjab: [
    'Lahore',
    'Rawalpindi',
    'Faisalabad',
    'Multan',
    'Gujranwala',
    'Sialkot',
    'Bahawalpur',
    'Sargodha',
    'Gujrat',
    'Sheikhupura',
    'Rahim Yar Khan',
    'Jhelum',
    'Sahiwal',
  ],
  Sindh: [
    'Karachi',
    'Hyderabad',
    'Sukkur',
    'Larkana',
    'Nawabshah',
    'Mirpur Khas',
    'Jamshoro',
  ],
  'Islamabad Capital Territory': ['Islamabad'],
  'Khyber Pakhtunkhwa': [
    'Peshawar',
    'Abbottabad',
    'Mardan',
    'Swat (Mingora)',
    'Mansehra',
    'Kohat',
    'Dera Ismail Khan',
  ],
  Balochistan: ['Quetta', 'Gwadar', 'Turbat', 'Khuzdar'],
  'Azad Jammu & Kashmir': ['Muzaffarabad', 'Mirpur', 'Rawalakot'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu', 'Hunza'],
};

export const EASYPAISA_ACCOUNT = {
  service: 'Easypaisa',
  number: '03422168420',
  formattedNumber: '0342-2168420',
  title: 'Rashed Ali',
};

export const SINGLE_DELIVERY_OPTION = {
  id: 'free-cod',
  name: 'Free Delivery on Cash (All Pakistan)',
  eta: '1–3 Working Days (Same Day in LHR / KHI / ISB)',
  fee: 0,
  note: '100% Plain Private Box — Zero delivery charges anywhere in Pakistan.',
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'VelvetBox PK',
  tagline: 'Lush Private Store',
  whatsappNumber: '923410720377',
  easypaisa: EASYPAISA_ACCOUNT,
  advancePercent: 50,
  freeDeliveryLabel: SINGLE_DELIVERY_OPTION.name,
  deliveryEta: SINGLE_DELIVERY_OPTION.eta,
  tickerItems: [
    'Free Delivery on Cash Across Pakistan (Rs. 0 Charges)',
    '100% Plain Private Box — Zero Product Name Outside',
    '494+ Imported Products Starting from Rs. 999',
    'Use Code VELVET10 for Extra 10% OFF',
    'Same-Day Dispatch in Lahore, Karachi & Islamabad',
    'Delay Pills • Delay Sprays • Royal Honey • Perfumes • Dolls',
  ],
  promoCodes: [
    { code: 'VELVET10', type: 'percent', value: 10, active: true, label: '10% OFF' },
    { code: 'PAK500', type: 'flat', value: 500, active: true, label: 'Rs. 500 OFF' },
  ],
  checkoutPaused: false,
  maintenanceMessage: '',
};

export const PACKAGING_OPTIONS = [
  'Plain Brown Private Box (No Product Name)',
  'Black Gift Box + Double Seal',
  'Neutral Label ("Personal Care / Home Item")',
];

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function buildWhatsAppOrderUrl(message: string, phone = '923410720377'): string {
  const digits = phone.replace(/\D/g, '') || '923410720377';
  const normalized = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
  return `https://api.whatsapp.com/send?phone=${normalized}&text=${encodeURIComponent(message)}`;
}
