// The showroom catalogue seeds new stores and serves as the offline fallback.
import showroomItems from './showroom-items.json';
import type { Hours, Offer } from './showroom-config';

export type Product = {
  id: string; name: string; category: string; type: string; description: string; tag: string;
  suits: string; sizes: string; ask: string;
  price: number | null; // whole rupees; null = "enquire for price", not orderable
  mrp?: number | null;
  inStock: boolean;
  image?: string; brand?: string; model?: string;
};
export type Zone = 'ludhiana' | 'punjab' | 'other';
// A fee of null means "the store confirms the delivery charge after you order".
export type Delivery = { ludhiana: number | null; punjab: number | null; other: number | null; note: string };
export type Settings = { delivery: Delivery; hours: Hours | null; brands: string[]; offers: Offer[] };
export type Catalog = { shop: boolean; products: Product[]; settings: Settings };
export type User = { id: string; name: string; email: string; phone: string; role: 'customer' | 'owner' };
export type OrderItem = { id: string; name: string; price: number; qty: number };
export type Order = {
  id: number; code: string; name: string; phone: string; address: string; city: string; state: string; pincode: string;
  zone: Zone; items: OrderItem[]; subtotal: number; deliveryFee: number | null; status: string; note: string; createdAt: string;
};

export const categories = [
  { id: 'air-conditioners', name: 'Air conditioners', desc: 'Find your comfortable temperature.', type: 'ac', tag: 'Living room' },
  { id: 'refrigerators', name: 'Refrigerators', desc: 'A fresh start for your kitchen.', type: 'fridge', tag: 'Kitchen' },
  { id: 'washing-machines', name: 'Washing machines', desc: 'Make room for the things you love.', type: 'washer', tag: 'Utility room' },
  { id: 'air-coolers', name: 'Air coolers', desc: 'Comfort for your everyday spaces.', type: 'cooler', tag: 'Living room' },
  { id: 'kitchen-appliances', name: 'Kitchen appliances', desc: 'Little helpers. Big possibilities.', type: 'microwave', tag: 'Kitchen' },
  { id: 'crockery', name: 'Crockery & glassware', desc: 'For everyday meals and special moments.', type: 'plates', tag: 'Dining room' },
  { id: 'chimneys', name: 'Kitchen chimneys', desc: 'Explore curved, flat and angled hoods.', type: 'chimney', tag: 'Kitchen' },
  { id: 'heating', name: 'Water & room heaters', desc: 'Hot water and winter comfort.', type: 'heater', tag: 'Heating' },
];
// Code-drawn illustrations available when a product has no photo.
export const illustrations = ['ac', 'fridge', 'washer', 'topwasher', 'cooler', 'microwave', 'mixer', 'plates', 'glasses', 'chimney', 'heater', 'air-fryer'];
export const orderStatuses = ['new', 'confirmed', 'out for delivery', 'delivered', 'cancelled'];
export const states = ['Punjab', 'Chandigarh', 'Haryana', 'Himachal Pradesh', 'Delhi', 'Jammu and Kashmir', 'Rajasthan', 'Uttar Pradesh', 'Uttarakhand', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'West Bengal', 'Other'];

export const zoneFor = (state: string, city: string): Zone =>
  state !== 'Punjab' ? 'other' : /ludhiana/i.test(city) ? 'ludhiana' : 'punjab';

export const defaultSettings: Settings = {
  delivery: { ludhiana: null, punjab: null, other: null, note: '' },
  hours: null, brands: [], offers: [],
};

export const showroomProducts: Product[] = showroomItems.map(item => ({
  ...item,
  type: item.category === 'chimneys' ? 'chimney' : item.category === 'heating' ? 'heater'
    : item.name.includes('air fryer') ? 'air-fryer' : item.type,
  tag: categories.find(c => c.id === item.category)!.tag,
  description: '', suits: '', sizes: '', ask: '', inStock: true,
}));
