const EARTH_RADIUS_METERS = 6371000;

function toRadians(value) {
  return (Number(value) * Math.PI) / 180;
}

export function distanceMeters(from, to) {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const deltaLat = toRadians(to.latitude - from.latitude);
  const deltaLon = toRadians(to.longitude - from.longitude);

  const a = Math.sin(deltaLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return Math.round(EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function isInsideRadius(position, location, radiusMeters) {
  const distance = distanceMeters(position, location);
  return { allowed: distance <= Number(radiusMeters), distance };
}

export function getBrowserPosition() {
  if (!globalThis.navigator?.geolocation) {
    return Promise.reject(new Error("Geolocalizacao nao disponivel neste navegador."));
  }

  return new Promise((resolve, reject) => {
    globalThis.navigator.geolocation.getCurrentPosition(
      (result) => resolve({
        latitude: result.coords.latitude,
        longitude: result.coords.longitude,
        accuracy: result.coords.accuracy
      }),
      () => reject(new Error("Permita acesso a localizacao para registrar presenca.")),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  });
}
