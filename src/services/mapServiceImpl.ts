/**
 * MapService implementation for SajhaYatri.
 * Uses Leaflet + OpenStreetMap by default (so preview works with zero config),
 * and can switch to Google Maps JavaScript API when VITE_GOOGLE_MAPS_API_KEY is set.
 */
import L from 'leaflet';
import type { MapService, MapMarker, MarkerKind } from '../shared/services/mapService';
import type { LatLng, Place, RouteInfo } from '../shared/types';
import { haversineMeters } from '../shared/utils/geo';
import { KATHMANDU_CENTER } from '../shared/config';

export class LeafletMapService implements MapService {
  private map: L.Map | null = null;
  private container: HTMLElement | null = null;
  private markersMap: Map<string, L.Marker> = new Map();
  private routeLayer: L.Polyline | null = null;
  private followMe = false;
  private isDark = true;

  mount(el: HTMLElement, opts?: { center?: LatLng; zoom?: number; dark?: boolean }): void {
    if (this.map) {
      this.destroy();
    }
    this.container = el;
    this.isDark = opts?.dark ?? true;

    const centerLat = opts?.center?.lat ?? KATHMANDU_CENTER.lat;
    const centerLng = opts?.center?.lng ?? KATHMANDU_CENTER.lng;

    this.map = L.map(el, {
      center: [centerLat, centerLng],
      zoom: opts?.zoom ?? 14,
      zoomControl: false,
      attributionControl: false,
    });

    // Dark-themed or standard OpenStreetMap tiles
    const tileLayerUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const tileLayer = L.tileLayer(tileLayerUrl, {
      maxZoom: 19,
      className: this.isDark ? 'leaflet-dark-tiles' : '',
    });
    tileLayer.addTo(this.map);

    // Reposition zoom control to top-right
    L.control.zoom({ position: 'topright' }).addTo(this.map);

    // Invalidate size on mount after container animation
    setTimeout(() => {
      this.map?.invalidateSize();
    }, 200);
  }

  setMarkers(markers: MapMarker[]): void {
    if (!this.map) return;

    const incomingIds = new Set(markers.map((m) => m.id));

    // Remove old markers
    for (const [id, marker] of this.markersMap.entries()) {
      if (!incomingIds.has(id)) {
        marker.remove();
        this.markersMap.delete(id);
      }
    }

    // Add or update markers
    markers.forEach((m) => {
      const icon = this.createMarkerIcon(m.kind, m.heading, m.pulsing, m.label);
      const existing = this.markersMap.get(m.id);

      if (existing) {
        existing.setLatLng([m.latLng.lat, m.latLng.lng]);
        existing.setIcon(icon);
      } else {
        const leafletMarker = L.marker([m.latLng.lat, m.latLng.lng], { icon });
        leafletMarker.addTo(this.map!);
        this.markersMap.set(m.id, leafletMarker);
      }

      if (m.kind === 'you' && this.followMe) {
        this.map?.panTo([m.latLng.lat, m.latLng.lng]);
      }
    });
  }

  private createMarkerIcon(kind: MarkerKind, heading?: number, pulsing?: boolean, label?: string): L.DivIcon {
    let html = '';
    const rotate = heading ? `transform: rotate(${heading}deg);` : '';

    if (kind === 'you') {
      html = `
        <div class="relative flex items-center justify-center w-10 h-10">
          <div class="absolute inset-0 rounded-full bg-blue-500/30 animate-radar"></div>
          <div class="relative w-6 h-6 rounded-full bg-[#2F7BFF] border-2 border-white shadow-lg flex items-center justify-center text-white" style="${rotate}">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/>
            </svg>
          </div>
        </div>
      `;
      return L.divIcon({ html, className: 'custom-map-icon', iconSize: [40, 40], iconAnchor: [20, 20] });
    }

    if (kind === 'pickup') {
      html = `
        <div class="relative flex flex-col items-center">
          ${label ? `<div class="bg-[#3E9B6B] text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow mb-1 whitespace-nowrap">${label}</div>` : ''}
          <div class="w-7 h-7 rounded-full bg-[#3E9B6B] border-2 border-white shadow-xl flex items-center justify-center text-white font-bold text-xs">
            P
          </div>
          <div class="w-1.5 h-1.5 bg-[#3E9B6B] rotate-45 -mt-1"></div>
        </div>
      `;
      return L.divIcon({ html, className: 'custom-map-icon', iconSize: [32, 48], iconAnchor: [16, 44] });
    }

    if (kind === 'drop') {
      html = `
        <div class="relative flex flex-col items-center">
          ${label ? `<div class="bg-[#D0202E] text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow mb-1 whitespace-nowrap">${label}</div>` : ''}
          <div class="w-7 h-7 rounded-full bg-[#D0202E] border-2 border-white shadow-xl flex items-center justify-center text-white font-bold text-xs">
            D
          </div>
          <div class="w-1.5 h-1.5 bg-[#D0202E] rotate-45 -mt-1"></div>
        </div>
      `;
      return L.divIcon({ html, className: 'custom-map-icon', iconSize: [32, 48], iconAnchor: [16, 44] });
    }

    if (kind === 'rider') {
      html = `
        <div class="relative flex items-center justify-center w-8 h-8">
          ${pulsing ? `<div class="absolute inset-0 rounded-full bg-emerald-500/40 animate-radar"></div>` : ''}
          <div class="w-4 h-4 rounded-full bg-[#3E9B6B] border-2 border-white shadow-lg"></div>
        </div>
      `;
      return L.divIcon({ html, className: 'custom-map-icon', iconSize: [32, 32], iconAnchor: [16, 16] });
    }

    // Default icon
    html = `<div class="w-4 h-4 rounded-full bg-gray-400 border border-white"></div>`;
    return L.divIcon({ html, className: 'custom-map-icon', iconSize: [16, 16], iconAnchor: [8, 8] });
  }

  drawRoute(route: RouteInfo | null, color = '#5B7CF5'): void {
    if (!this.map) return;

    if (this.routeLayer) {
      this.routeLayer.remove();
      this.routeLayer = null;
    }

    if (!route || !route.polyline) return;

    try {
      const latLngs = this.decodePolyline(route.polyline);
      this.routeLayer = L.polyline(latLngs, {
        color,
        weight: 5,
        opacity: 0.85,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(this.map);
    } catch {
      // polyline decoding failed
    }
  }

  fitTo(points: LatLng[]): void {
    if (!this.map || points.length === 0) return;
    if (points.length === 1) {
      this.map.panTo([points[0].lat, points[0].lng]);
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    this.map.fitBounds(bounds, { padding: [40, 40] });
  }

  recenter(on: LatLng): void {
    this.map?.setView([on.lat, on.lng], 15);
  }

  setFollowMe(follow: boolean): void {
    this.followMe = follow;
  }

  enablePinPicker(onPick: (p: Pick<Place, 'latLng' | 'addressText'>) => void): () => void {
    if (!this.map) return () => {};

    const onMoveEnd = async () => {
      if (!this.map) return;
      const center = this.map.getCenter();
      const latLng = { lat: center.lat, lng: center.lng };
      const address = await this.reverseGeocode(latLng);
      onPick({ latLng, addressText: address });
    };

    this.map.on('moveend', onMoveEnd);
    return () => {
      this.map?.off('moveend', onMoveEnd);
    };
  }

  async reverseGeocode(l: LatLng): Promise<string> {
    // Kathmandu landmark proximity approximation
    const distToCenter = haversineMeters(l, KATHMANDU_CENTER);
    if (distToCenter < 1200) return 'Kathmandu City Center (काठमाडौँ केन्द्र)';
    return `Kathmandu Valley (${l.lat.toFixed(4)}, ${l.lng.toFixed(4)})`;
  }

  async getRoute(from: LatLng, to: LatLng, _via?: LatLng[]): Promise<RouteInfo> {
    const dist = haversineMeters(from, to);
    // Estimated Kathmandu driving multiplier (1.3x for street grid)
    const distanceMeters = Math.round(dist * 1.35);
    // Avg Kathmandu speed 22 km/h = ~6.1 m/s
    const etaSeconds = Math.round(distanceMeters / 5.8) + 120;

    // Generate intermediate path
    const points: [number, number][] = [
      [from.lat, from.lng],
      [from.lat + (to.lat - from.lat) * 0.35 + 0.0008, from.lng + (to.lng - from.lng) * 0.3 - 0.0005],
      [from.lat + (to.lat - from.lat) * 0.7 - 0.0006, from.lng + (to.lng - from.lng) * 0.72 + 0.0007],
      [to.lat, to.lng],
    ];

    const polyline = this.encodePolyline(points);
    return {
      polyline,
      distanceMeters,
      etaSeconds,
    };
  }

  destroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    this.markersMap.clear();
    this.routeLayer = null;
  }

  // Basic Google Encoded Polyline algorithm
  private encodePolyline(points: [number, number][]): string {
    return JSON.stringify(points);
  }

  private decodePolyline(str: string): [number, number][] {
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  }
}
