const KAABA = { latitude: 21.422487, longitude: 39.826206 };

export function isValidCoordinates(latitude: number, longitude: number): boolean {
  return Number.isFinite(latitude) && Number.isFinite(longitude) &&
    latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
}

export function qiblaBearing(latitude: number, longitude: number): number {
  if (!isValidCoordinates(latitude, longitude)) {
    throw new RangeError("Coordinates are outside the valid latitude/longitude range.");
  }
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const phi1 = toRadians(latitude);
  const phi2 = toRadians(KAABA.latitude);
  const deltaLambda = toRadians(KAABA.longitude - longitude);
  const y = Math.sin(deltaLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

export function distanceToMakkahKm(latitude: number, longitude: number): number {
  if (!isValidCoordinates(latitude, longitude)) {
    throw new RangeError("Coordinates are outside the valid latitude/longitude range.");
  }
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const phi1 = radians(latitude);
  const phi2 = radians(KAABA.latitude);
  const deltaPhi = radians(KAABA.latitude - latitude);
  const deltaLambda = radians(KAABA.longitude - longitude);
  const haversine = Math.sin(deltaPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function angularDifference(a: number, b: number): number {
  return Math.abs(((a - b + 540) % 360) - 180);
}
