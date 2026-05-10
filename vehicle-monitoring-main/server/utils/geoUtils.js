// Haversine distance between two points in km
const haversineDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Generate waypoints between two points
const generateWaypoints = (start, end, numPoints = 10) => {
  const points = [];
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const lat = start.lat + (end.lat - start.lat) * t + (Math.random() - 0.5) * 0.2;
    const lng = start.lng + (end.lng - start.lng) * t + (Math.random() - 0.5) * 0.2;
    points.push([lat, lng]);
  }
  return points;
};

// Estimate duration based on distance (avg 50 km/h)
const estimateDuration = (distanceKm) => Math.round(distanceKm / 50 * 60);

module.exports = { haversineDistance, generateWaypoints, estimateDuration };
