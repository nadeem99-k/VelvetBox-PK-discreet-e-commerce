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

export const PACKAGING_OPTIONS = [
  'Plain Brown Private Box (No Product Name)',
  'Black Gift Box + Double Seal',
  'Neutral Label ("Personal Care / Home Item")',
];

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function buildWhatsAppOrderUrl(message: string): string {
  const phone = '923410720377';
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}
