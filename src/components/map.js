import { getConfig } from "../config.js";

let googleMapsPromise;

export function loadGoogleMaps() {
  const config = getConfig();
  if (!config.googleMapsApiKey) return Promise.resolve(null);
  if (globalThis.google?.maps) return Promise.resolve(globalThis.google.maps);
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(config.googleMapsApiKey)}`;
    script.async = true;
    script.onload = () => resolve(globalThis.google.maps);
    script.onerror = () => reject(new Error("Falha ao carregar Google Maps."));
    document.head.append(script);
  });
  return googleMapsPromise;
}

export async function renderMap(container, locations, counts, onSelect) {
  const maps = await loadGoogleMaps();
  if (!maps) {
    container.innerHTML = locations.map((location) => `
      <button class="map-fallback-marker" data-location-id="${location.id}" type="button">
        <strong>${location.name}</strong>
        <span>${counts[location.id] || 0} presentes</span>
      </button>
    `).join("");
    container.querySelectorAll("[data-location-id]").forEach((marker) => {
      marker.addEventListener("click", () => onSelect(marker.dataset.locationId));
    });
    return;
  }

  const center = locations[0] || { latitude: -23.55052, longitude: -46.633308 };
  const map = new maps.Map(container, {
    center: { lat: Number(center.latitude), lng: Number(center.longitude) },
    zoom: 13,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false
  });

  locations.forEach((location) => {
    const marker = new maps.Marker({
      map,
      position: { lat: Number(location.latitude), lng: Number(location.longitude) },
      label: String(counts[location.id] || 0),
      title: location.name
    });
    marker.addListener("click", () => onSelect(location.id));
  });
}
