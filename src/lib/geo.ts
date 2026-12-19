import { slugify } from "./slug";

/**
 * Approximate city centre coordinates for the cities in INDIA (lib/india.ts).
 * Used when a gym has not shared its exact location, so "nearby first" still works city-wise.
 */
const CITY: Record<string, [number, number]> = {
  Visakhapatnam: [17.69, 83.22], Vijayawada: [16.51, 80.65], Guntur: [16.31, 80.44], Nellore: [14.44, 79.99], Tirupati: [13.63, 79.42], Kurnool: [15.83, 78.04], Kakinada: [16.99, 82.25], Rajahmundry: [17.0, 81.8],
  Itanagar: [27.08, 93.61], Naharlagun: [27.1, 93.7], Pasighat: [28.07, 95.33],
  Guwahati: [26.14, 91.74], Silchar: [24.83, 92.78], Dibrugarh: [27.47, 94.91], Jorhat: [26.75, 94.2], Tezpur: [26.63, 92.8],
  Patna: [25.59, 85.14], Gaya: [24.79, 85.0], Bhagalpur: [25.24, 86.97], Muzaffarpur: [26.12, 85.39], Darbhanga: [26.15, 85.9], Purnia: [25.78, 87.47],
  Raipur: [21.25, 81.63], Bhilai: [21.21, 81.38], Bilaspur: [22.08, 82.15], Korba: [22.35, 82.68], Durg: [21.19, 81.28],
  Panaji: [15.49, 73.83], Margao: [15.27, 73.96], "Vasco da Gama": [15.4, 73.81], Mapusa: [15.59, 73.81],
  Ahmedabad: [23.02, 72.57], Surat: [21.17, 72.83], Vadodara: [22.31, 73.18], Rajkot: [22.3, 70.8], Gandhinagar: [23.22, 72.65], Bhavnagar: [21.76, 72.15], Jamnagar: [22.47, 70.06], Anand: [22.56, 72.95],
  Gurugram: [28.46, 77.03], Faridabad: [28.41, 77.32], Panipat: [29.39, 76.97], Ambala: [30.38, 76.78], Karnal: [29.69, 76.99], Hisar: [29.15, 75.72], Rohtak: [28.9, 76.61], Sonipat: [28.99, 77.02],
  Shimla: [31.1, 77.17], Dharamshala: [32.22, 76.32], Solan: [30.9, 77.1], Mandi: [31.71, 76.93], Manali: [32.24, 77.19],
  Ranchi: [23.34, 85.31], Jamshedpur: [22.8, 86.2], Dhanbad: [23.8, 86.43], Bokaro: [23.67, 86.15],
  Bengaluru: [12.97, 77.59], Mysuru: [12.3, 76.64], Mangaluru: [12.91, 74.86], Hubballi: [15.36, 75.12], Belagavi: [15.85, 74.5], Davanagere: [14.46, 75.92], Udupi: [13.34, 74.75],
  Kochi: [9.93, 76.27], Thiruvananthapuram: [8.52, 76.94], Kozhikode: [11.26, 75.78], Thrissur: [10.53, 76.21], Kollam: [8.89, 76.61], Kannur: [11.87, 75.37],
  Indore: [22.72, 75.86], Bhopal: [23.26, 77.41], Jabalpur: [23.18, 79.99], Gwalior: [26.22, 78.18], Ujjain: [23.18, 75.78], Sagar: [23.84, 78.74],
  Mumbai: [19.08, 72.88], Pune: [18.52, 73.86], Nagpur: [21.15, 79.09], Thane: [19.22, 72.98], "Navi Mumbai": [19.03, 73.03], Nashik: [20.0, 73.79], Aurangabad: [19.88, 75.34], Kolhapur: [16.7, 74.24], Solapur: [17.66, 75.91],
  Imphal: [24.82, 93.94], Shillong: [25.58, 91.89], Aizawl: [23.73, 92.72], Kohima: [25.67, 94.11], Dimapur: [25.91, 93.73],
  Bhubaneswar: [20.3, 85.82], Cuttack: [20.46, 85.88], Rourkela: [22.26, 84.85], Berhampur: [19.31, 84.79], Puri: [19.81, 85.83],
  Ludhiana: [30.9, 75.86], Amritsar: [31.63, 74.87], Jalandhar: [31.33, 75.58], Patiala: [30.34, 76.39], Mohali: [30.7, 76.72], Bathinda: [30.21, 74.95],
  Jaipur: [26.91, 75.79], Jodhpur: [26.24, 73.02], Udaipur: [24.59, 73.71], Kota: [25.18, 75.83], Ajmer: [26.45, 74.64], Bikaner: [28.02, 73.31], Alwar: [27.55, 76.6],
  Gangtok: [27.33, 88.61],
  Chennai: [13.08, 80.27], Coimbatore: [11.02, 76.96], Madurai: [9.93, 78.12], Tiruchirappalli: [10.79, 78.7], Salem: [11.66, 78.15], Tiruppur: [11.11, 77.34], Vellore: [12.92, 79.13],
  Hyderabad: [17.39, 78.49], Warangal: [17.97, 79.59], Karimnagar: [18.44, 79.13], Nizamabad: [18.67, 78.09], Secunderabad: [17.44, 78.5],
  Agartala: [23.83, 91.29],
  Lucknow: [26.85, 80.95], Noida: [28.54, 77.39], "Greater Noida": [28.47, 77.5], Ghaziabad: [28.67, 77.45], Kanpur: [26.45, 80.33], Agra: [27.18, 78.01], Varanasi: [25.32, 82.97], Prayagraj: [25.44, 81.85], Meerut: [28.98, 77.71], Bareilly: [28.37, 79.43], Aligarh: [27.88, 78.08], Gorakhpur: [26.76, 83.37],
  Dehradun: [30.32, 78.03], Haridwar: [29.95, 78.16], Rishikesh: [30.09, 78.27], Haldwani: [29.22, 79.51], Roorkee: [29.85, 77.89],
  Kolkata: [22.57, 88.36], Howrah: [22.59, 88.31], Durgapur: [23.52, 87.31], Siliguri: [26.73, 88.4], Asansol: [23.67, 86.95],
  "Port Blair": [11.62, 92.73], Chandigarh: [30.73, 76.78], Daman: [20.41, 72.83], Silvassa: [20.27, 73.01],
  "New Delhi": [28.61, 77.21], Delhi: [28.7, 77.1], Srinagar: [34.08, 74.8], Jammu: [32.73, 74.86], Leh: [34.15, 77.58], Kavaratti: [10.57, 72.64], Puducherry: [11.94, 79.81],
};

const BY_SLUG = new Map(Object.entries(CITY).map(([k, v]) => [slugify(k), v]));

export type LatLng = { lat: number; lng: number };

export function cityCoords(citySlug?: string | null): LatLng | null {
  const c = citySlug ? BY_SLUG.get(citySlug) : undefined;
  return c ? { lat: c[0], lng: c[1] } : null;
}

/** Exact location if the gym shared it, otherwise its city centre. */
export function placeCoords(p: { lat?: number | null; lng?: number | null; citySlug?: string | null }): LatLng | null {
  if (p.lat != null && p.lng != null) return { lat: p.lat, lng: p.lng };
  return cityCoords(p.citySlug);
}

/** Great-circle distance in km. */
export function distanceKm(a: LatLng, b: LatLng) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatKm(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m away` : km < 10 ? `${km.toFixed(1)} km away` : `${Math.round(km)} km away`;
}

/** Parse ?lat=&lng= from the URL; returns null if missing or outside India's rough bounding box. */
export function parseLatLng(lat?: string, lng?: string): LatLng | null {
  const a = Number(lat), b = Number(lng);
  if (!Number.isFinite(a) || !Number.isFinite(b) || !lat || !lng) return null;
  if (a < 5 || a > 38 || b < 67 || b > 98) return null;
  return { lat: a, lng: b };
}

/** Sorts items nearest first (items without coordinates go last) and attaches the distance in km. */
export function sortByDistance<T>(items: T[], coords: (x: T) => LatLng | null, origin: LatLng | null): (T & { km: number | null })[] {
  const withKm = items.map((x) => {
    const c = origin ? coords(x) : null;
    return { ...x, km: c && origin ? distanceKm(origin, c) : null };
  });
  if (!origin) return withKm;
  return withKm.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
}
