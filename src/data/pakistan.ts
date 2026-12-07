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

export const COURIER_OPTIONS = [
  {
    id: 'tcs-discreet',
    name: 'TCS Discreet COD',
    eta: '1–3 Working Days',
    note: 'Tamper-evident plain brown carton with zero product info on slip.',
    baseFee: 350,
  },
  {
    id: 'leopards-cod',
    name: 'Leopards Express COD',
    eta: '2–4 Working Days',
    note: 'Nationwide 150+ cities coverage including remote towns.',
    baseFee: 300,
  },
  {
    id: 'same-day-rider',
    name: 'Same-Day Private Rider (LHR / KHI / ISB)',
    eta: 'Same Day (3–5 Hours)',
    note: 'Direct private rider drop-off in unmarked bag. Call before arrival.',
    baseFee: 500,
  },
];

export const PACKAGING_OPTIONS = [
  'Unmarked Plain Brown Box (Standard Discreet)',
  'Black Matte Gift Wrap + Double Bubble Seal',
  'Neutral Outer Label ("Personal Grooming / Electronics")',
];

export const ADVANCE_ACCOUNTS = [
  {
    id: 'jazzcash',
    label: 'JazzCash',
    accountTitle: 'VelvetBox Wellness PK',
    accountNumber: '0304-0007878',
  },
  {
    id: 'easypaisa',
    label: 'Easypaisa',
    accountTitle: 'VelvetBox Wellness PK',
    accountNumber: '0345-0007878',
  },
  {
    id: 'meezan',
    label: 'Meezan / SadaPay / Raast IBFT',
    accountTitle: 'VelvetBox Enterprises',
    accountNumber: 'PK42MEZN0002140105882910',
  },
];

export const PAYMENT_METHODS = [
  {
    id: 'cod',
    name: 'Cash on Delivery (50% Advance + 50% COD)',
    badge: '50% Advance Required',
    isCod: true,
    description:
      'Pay 50% now via JazzCash / Easypaisa / Bank to confirm dispatch, and pay the remaining 50% cash to the courier rider.',
    instructions:
      'Why 50% Advance? Discreet adult parcels carry high courier & packing costs and cannot be resold if uncollected. Half advance confirms genuine orders and prevents fake/refused COD returns.',
  },
  {
    id: 'jazzcash',
    name: 'Full Payment — JazzCash',
    badge: 'Priority Same-Day Dispatch',
    isCod: false,
    description: 'Pay 100% via JazzCash for fastest priority dispatch & zero COD collection.',
    instructions: 'Account Title: VelvetBox Wellness PK | JazzCash: 0304-0007878',
  },
  {
    id: 'easypaisa',
    name: 'Full Payment — Easypaisa',
    badge: 'Priority Same-Day Dispatch',
    isCod: false,
    description: 'Pay 100% via Easypaisa app or agent.',
    instructions: 'Account Title: VelvetBox Wellness PK | Easypaisa: 0345-0007878',
  },
  {
    id: 'bank',
    name: 'Full Payment — Bank Transfer (Meezan / SadaPay / Raast)',
    badge: 'Zero Extra Fee',
    isCod: false,
    description: '100% IBFT / Raast instant transfer.',
    instructions: 'Meezan Bank IBAN: PK42MEZN0002140105882910 | Title: VelvetBox Enterprises',
  },
];

export const FREE_SHIPPING_THRESHOLD = 4500;

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function buildWhatsAppOrderUrl(message: string): string {
  const phone = '923044077878';
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}
