/**
 * MapService — wrapper so the map provider can change without touching screens.
 * Implementation order: GoogleMapsService (when VITE_GOOGLE_MAPS_API_KEY is set),
 * otherwise LeafletService (OpenStreetMap) so AI Studio previews still work.
 */
import type { LatLng, LiveLocation, Place, RouteInfo } from '../types';

export type MarkerKind = 'you' | 'captain' | 'rider' | 'pickup' | 'drop' | 'stop';

export interface MapMarker {
  id: string;
  kind: MarkerKind;
  latLng: LatLng;
  heading?: number;
  label?: string;
  pulsing?: boolean;
  vehicleType?: 'bike' | 'car' | 'ev';
}

export type GpsQuality = 'strong' | 'weak' | 'off';

export interface MapService {
  mount(el: HTMLElement, opts?: { center?: LatLng; zoom?: number; dark?: boolean }): void;
  setMarkers(markers: MapMarker[]): void;
  drawRoute(route: RouteInfo | null, color?: string): void;
  fitTo(points: LatLng[]): void;
  recenter(on: LatLng): void;
  setFollowMe(follow: boolean): void;
  /** "Drag the map under a fixed center pin" picker. Returns the chosen Place. */
  enablePinPicker(onPick: (p: Pick<Place, 'latLng' | 'addressText'>) => void): () => void;
  reverseGeocode(l: LatLng): Promise<string>;
  getRoute(from: LatLng, to: LatLng, via?: LatLng[]): Promise<RouteInfo>;
  destroy(): void;
}

export interface LocationTracker {
  /** Wraps navigator.geolocation.watchPosition(enableHighAccuracy). */
  start(onUpdate: (l: Omit<LiveLocation, 'userId' | 'role'>) => void, onQuality: (q: GpsQuality) => void): () => void;
  /** Demo Mode: move along a route instead of real GPS. */
  simulate(path: LatLng[], speedMps: number, onUpdate: (l: Omit<LiveLocation, 'userId' | 'role'>) => void): () => void;
}
