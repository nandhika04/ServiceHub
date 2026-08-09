import { CITY_COORDINATES } from '../constants/cities.js';

export function normalizeCity(city) {
  return String(city || '')
    .trim()
    .toLowerCase();
}

export function calculateDistance(city1, city2) {
  const location1 = CITY_COORDINATES[normalizeCity(city1)];
  const location2 = CITY_COORDINATES[normalizeCity(city2)];

  if (!location1 || !location2) {
    return null;
  }

  const earthRadius = 6371;

  const lat1 = location1.lat * Math.PI / 180;
  const lat2 = location2.lat * Math.PI / 180;

  const deltaLat =
    (location2.lat - location1.lat) * Math.PI / 180;

  const deltaLng =
    (location2.lng - location1.lng) * Math.PI / 180;

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
    Math.cos(lat2) *
    Math.sin(deltaLng / 2) ** 2;

  const c =
    2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Number((earthRadius * c).toFixed(1));
}