export interface LocationPreset {
  slug: string;
  label: string;
  city: string;
  lat: number;
  lng: number;
}

export const QUICK_LOCATION_PRESETS: LocationPreset[] = [
  { slug: "miraflores", label: "Miraflores (Lima)", city: "Lima", lat: -12.1211, lng: -77.0293 },
  { slug: "barranco", label: "Barranco (Lima)", city: "Lima", lat: -12.1489, lng: -77.0218 },
  { slug: "san-isidro", label: "San Isidro (Lima)", city: "Lima", lat: -12.0977, lng: -77.0365 },
  { slug: "surco", label: "Santiago de Surco", city: "Lima", lat: -12.1332, lng: -76.9912 },
  { slug: "surquillo", label: "Surquillo (Lima)", city: "Lima", lat: -12.1116, lng: -77.0185 },
  { slug: "lince", label: "Lince (Lima)", city: "Lima", lat: -12.0846, lng: -77.0342 },
  { slug: "pueblo-libre", label: "Pueblo Libre (Lima)", city: "Lima", lat: -12.0759, lng: -77.0631 },
  { slug: "magdalena", label: "Magdalena del Mar", city: "Lima", lat: -12.0908, lng: -77.0706 },
  { slug: "san-miguel", label: "San Miguel (Lima)", city: "Lima", lat: -12.0772, lng: -77.0825 },
  { slug: "la-molina", label: "La Molina (Lima)", city: "Lima", lat: -12.0794, lng: -76.9426 },
  { slug: "los-olivos", label: "Los Olivos (Lima Norte)", city: "Lima", lat: -11.9914, lng: -77.0715 },
  { slug: "arequipa", label: "Arequipa", city: "Arequipa", lat: -16.3989, lng: -71.535 },
  { slug: "cusco", label: "Cusco", city: "Cusco", lat: -13.5167, lng: -71.9788 },
  { slug: "trujillo", label: "Trujillo", city: "Trujillo", lat: -8.1116, lng: -79.0287 },
  { slug: "piura", label: "Piura", city: "Piura", lat: -5.1945, lng: -80.6328 },
  { slug: "chiclayo", label: "Chiclayo", city: "Chiclayo", lat: -6.7714, lng: -79.8409 },
  { slug: "huancayo", label: "Huancayo", city: "Huancayo", lat: -12.0651, lng: -75.2049 },
  { slug: "iquitos", label: "Iquitos", city: "Iquitos", lat: -3.7491, lng: -73.2538 },
  { slug: "ica", label: "Ica", city: "Ica", lat: -14.0678, lng: -75.7286 },
  { slug: "tacna", label: "Tacna", city: "Tacna", lat: -18.0146, lng: -70.2536 },
];

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function formatDistanceLabel(km: number): string {
  if (!Number.isFinite(km) || km < 0) return "";
  if (km < 0.08) return "A menos de 80 m";
  if (km < 1) {
    const meters = Math.round((km * 1000) / 10) * 10;
    return `A ${meters} m`;
  }
  if (km < 10) {
    return `A ${km.toFixed(1)} km`;
  }
  return `A ${Math.round(km)} km`;
}

export function buildGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function buildGoogleMapsEmbedUrl(lat: number, lng: number, zoom = 15): string {
  return `https://maps.google.com/maps?q=${lat},${lng}&t=m&z=${zoom}&output=embed&hl=es`;
}

export function findNearestPreset(
  lat: number,
  lng: number
): { preset: LocationPreset; distanceKm: number } | null {
  if (QUICK_LOCATION_PRESETS.length === 0) return null;
  let best = QUICK_LOCATION_PRESETS[0];
  let bestDist = calculateDistanceKm(lat, lng, best.lat, best.lng);
  for (let i = 1; i < QUICK_LOCATION_PRESETS.length; i++) {
    const candidate = QUICK_LOCATION_PRESETS[i];
    const d = calculateDistanceKm(lat, lng, candidate.lat, candidate.lng);
    if (d < bestDist) {
      best = candidate;
      bestDist = d;
    }
  }
  return { preset: best, distanceKm: bestDist };
}
