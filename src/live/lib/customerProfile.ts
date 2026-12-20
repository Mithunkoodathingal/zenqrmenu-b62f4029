// Customer profile — local persistence for saved addresses, phones, emails,
// favorite restaurants and order history references. Backend-agnostic; a future
// account API can hydrate/sync these.
export interface SavedAddress {
  id: string;
  label: string; // Home, Work, Other
  address: string;
  latitude: number;
  longitude: number;
  city?: string;
  pincode?: string;
  notes?: string;
}
export interface CustomerProfile {
  name?: string;
  phone?: string;
  email?: string;
  savedPhones: string[];
  savedEmails: string[];
  savedAddresses: SavedAddress[];
  favoriteRestaurants: number[];
  recentOrderIds: string[];
}

const KEY = "zenqr_customer_profile_v1";

const EMPTY: CustomerProfile = {
  savedPhones: [], savedEmails: [], savedAddresses: [],
  favoriteRestaurants: [], recentOrderIds: [],
};

export function loadProfile(): CustomerProfile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    return { ...EMPTY, ...JSON.parse(raw) };
  } catch { return { ...EMPTY }; }
}
export function saveProfile(p: CustomerProfile) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* quota */ }
}
export function updateProfile(patch: Partial<CustomerProfile>): CustomerProfile {
  const next = { ...loadProfile(), ...patch };
  saveProfile(next);
  return next;
}
export function addSavedAddress(a: SavedAddress) {
  const p = loadProfile();
  const existing = p.savedAddresses.findIndex((x) => x.id === a.id);
  if (existing >= 0) p.savedAddresses[existing] = a;
  else p.savedAddresses.push(a);
  saveProfile(p);
  return p;
}
export function removeSavedAddress(id: string) {
  const p = loadProfile();
  p.savedAddresses = p.savedAddresses.filter((a) => a.id !== id);
  saveProfile(p);
  return p;
}
export function toggleFavoriteRestaurant(id: number) {
  const p = loadProfile();
  p.favoriteRestaurants = p.favoriteRestaurants.includes(id)
    ? p.favoriteRestaurants.filter((x) => x !== id)
    : [...p.favoriteRestaurants, id];
  saveProfile(p);
  return p;
}
export function rememberContact(phone?: string, email?: string) {
  const p = loadProfile();
  if (phone && !p.savedPhones.includes(phone)) p.savedPhones.unshift(phone);
  if (email && !p.savedEmails.includes(email)) p.savedEmails.unshift(email);
  p.savedPhones = p.savedPhones.slice(0, 5);
  p.savedEmails = p.savedEmails.slice(0, 5);
  saveProfile(p);
  return p;
}
