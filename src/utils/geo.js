const EARTH_RADIUS_KM = 6371;
const KM_PER_DEGREE = 111.32;

const toRadians = (degrees) => (degrees * Math.PI) / 180;

// Great-circle distance between two points, in kilometres (rounded to 2 decimals).
const distanceKm = (lat1, lng1, lat2, lng2) => {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  const km = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
  return Math.round(km * 100) / 100;
};

// A rectangle around a point, used to cut down candidates in the database query
// before the exact distance is calculated in code.
const boundingBox = (lat, lng, radiusKm) => {
  const latDelta = radiusKm / KM_PER_DEGREE;
  const lngDelta = radiusKm / (KM_PER_DEGREE * Math.max(Math.cos(toRadians(lat)), 0.01));
  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLng: lng - lngDelta,
    maxLng: lng + lngDelta,
  };
};

module.exports = { distanceKm, boundingBox };
