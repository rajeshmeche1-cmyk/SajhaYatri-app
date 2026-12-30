/**
 * LocationTracker implementation for SajhaYatri Captain.
 * Supports:
 * 1. Live browser Geolocation watchPosition
 * 2. Demo simulation along Kathmandu routes (Thamel -> Airport)
 */
import type { LocationTracker, GpsQuality } from '../shared/services/mapService';
import type { LatLng, LiveLocation } from '../shared/types';
import { DEMO_PLACES } from '../shared/config';

export class DeviceLocationTracker implements LocationTracker {
  start(
    onUpdate: (l: Omit<LiveLocation, 'userId' | 'role'>) => void,
    onQuality: (q: GpsQuality) => void,
  ): () => void {
    if (!navigator.geolocation) {
      onQuality('off');
      return () => {};
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const accuracy = pos.coords.accuracy;
        if (accuracy < 25) onQuality('strong');
        else if (accuracy < 100) onQuality('weak');
        else onQuality('weak');

        onUpdate({
          latLng: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          },
          heading: pos.coords.heading ?? undefined,
          speed: pos.coords.speed ?? undefined,
          accuracy: pos.coords.accuracy,
          updatedAt: new Date().toISOString(),
        });
      },
      (_err) => {
        onQuality('off');
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 10000,
      },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }

  simulate(
    path: LatLng[],
    speedMps = 7.5, // ~27 km/h motorbike speed
    onUpdate: (l: Omit<LiveLocation, 'userId' | 'role'>) => void,
  ): () => void {
    const route = path.length >= 2 ? path : [DEMO_PLACES.thamel, DEMO_PLACES.baneshwor, DEMO_PLACES.airport];
    let currentIndex = 0;
    let progress = 0; // 0 to 1 between points
    const stepDurationMs = 1500;

    const interval = setInterval(() => {
      const from = route[currentIndex];
      const nextIndex = (currentIndex + 1) % route.length;
      const to = route[nextIndex];

      progress += 0.08;
      if (progress >= 1) {
        progress = 0;
        currentIndex = nextIndex;
      }

      const lat = from.lat + (to.lat - from.lat) * progress;
      const lng = from.lng + (to.lng - from.lng) * progress;

      // Calculate bearing / heading in degrees
      const dLng = (to.lng - from.lng) * (Math.PI / 180);
      const y = Math.sin(dLng) * Math.cos(to.lat * (Math.PI / 180));
      const x =
        Math.cos(from.lat * (Math.PI / 180)) * Math.sin(to.lat * (Math.PI / 180)) -
        Math.sin(from.lat * (Math.PI / 180)) * Math.cos(to.lat * (Math.PI / 180)) * Math.cos(dLng);
      const brng = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;

      onUpdate({
        latLng: { lat, lng },
        heading: Math.round(brng),
        speed: speedMps,
        accuracy: 8,
        updatedAt: new Date().toISOString(),
      });
    }, stepDurationMs);

    return () => clearInterval(interval);
  }
}
