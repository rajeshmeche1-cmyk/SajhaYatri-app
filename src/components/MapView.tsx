import React, { useEffect, useRef, useState } from 'react';
import type { LatLng, LiveLocation, Place, RouteInfo } from '../shared/types';
import type { MapMarker } from '../shared/services/mapService';
import { LeafletMapService } from '../services/mapServiceImpl';
import { DEMO_PLACES } from '../shared/config';
import { Navigation2, LocateFixed, Eye } from 'lucide-react';

interface MapViewProps {
  driverLocation?: LiveLocation | null;
  pickup?: Place | null;
  drop?: Place | null;
  customerLiveLocation?: LatLng | null;
  route?: RouteInfo | null;
  showHotspots?: boolean;
  className?: string;
  onRecenter?: () => void;
}

export const MapView: React.FC<MapViewProps> = ({
  driverLocation,
  pickup,
  drop,
  customerLiveLocation,
  route,
  showHotspots = true,
  className = '',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapServiceRef = useRef<LeafletMapService | null>(null);
  const [followMe, setFollowMe] = useState(true);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const service = new LeafletMapService();
    const initialCenter = driverLocation?.latLng || DEMO_PLACES.thamel;

    service.mount(mapContainerRef.current, {
      center: initialCenter,
      zoom: 15,
      dark: true,
    });
    service.setFollowMe(true);
    mapServiceRef.current = service;

    return () => {
      service.destroy();
      mapServiceRef.current = null;
    };
  }, []);

  // Update Markers
  useEffect(() => {
    if (!mapServiceRef.current) return;

    const markers: MapMarker[] = [];

    // Driver location marker
    if (driverLocation) {
      markers.push({
        id: 'driver-marker',
        kind: 'you',
        latLng: driverLocation.latLng,
        heading: driverLocation.heading,
        pulsing: true,
      });
    }

    // Pickup location marker
    if (pickup) {
      markers.push({
        id: 'pickup-marker',
        kind: 'pickup',
        latLng: pickup.latLng,
        label: pickup.landmark || 'Pickup',
      });
    }

    // Drop location marker
    if (drop) {
      markers.push({
        id: 'drop-marker',
        kind: 'drop',
        latLng: drop.latLng,
        label: drop.landmark || 'Destination',
      });
    }

    // Customer live sharing location
    if (customerLiveLocation) {
      markers.push({
        id: 'customer-live-dot',
        kind: 'rider',
        latLng: customerLiveLocation,
        pulsing: true,
        label: 'यात्रुको लोकेसन',
      });
    }

    mapServiceRef.current.setMarkers(markers);
  }, [driverLocation, pickup, drop, customerLiveLocation]);

  // Update Route Polyline
  useEffect(() => {
    if (!mapServiceRef.current) return;
    mapServiceRef.current.drawRoute(route ?? null, '#5B7CF5');

    // If both pickup and driver exist, adjust bounds
    if (pickup && driverLocation) {
      mapServiceRef.current.fitTo([driverLocation.latLng, pickup.latLng]);
    } else if (drop && driverLocation) {
      mapServiceRef.current.fitTo([driverLocation.latLng, drop.latLng]);
    }
  }, [route, pickup, drop, driverLocation]);

  const handleRecenter = () => {
    if (driverLocation && mapServiceRef.current) {
      mapServiceRef.current.recenter(driverLocation.latLng);
      setFollowMe(true);
      mapServiceRef.current.setFollowMe(true);
    }
  };

  const toggleFollowMe = () => {
    const next = !followMe;
    setFollowMe(next);
    mapServiceRef.current?.setFollowMe(next);
  };

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#0B1020] ${className}`}>
      {/* Map canvas container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Demand Hotspots HUD Legend (when online on home map) */}
      {showHotspots && !pickup && (
        <div className="absolute top-4 left-4 z-500 bg-[#161B2E]/90 backdrop-blur-md border border-[#2A3152] rounded-xl px-3 py-2 text-xs shadow-lg max-w-[210px]">
          <div className="flex items-center gap-1.5 font-semibold text-[#E0A33A] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#E0A33A] animate-ping" />
            <span>काठमाडौँ उच्च माग (Peak Demand)</span>
          </div>
          <div className="space-y-1 text-[11px] text-[#98A2BF]">
            <div className="flex justify-between">
              <span>ठमेल (Thamel)</span>
              <span className="text-emerald-400 font-mono font-medium">1.25x</span>
            </div>
            <div className="flex justify-between">
              <span>विमानस्थल (TIA Airport)</span>
              <span className="text-emerald-400 font-mono font-medium">1.20x</span>
            </div>
            <div className="flex justify-between">
              <span>नयाँ बानेश्वर (Baneshwor)</span>
              <span className="text-emerald-400 font-mono font-medium">1.15x</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Map Actions (Recenter & Follow Me) */}
      <div className="absolute bottom-6 right-4 z-500 flex flex-col gap-2.5">
        <button
          onClick={toggleFollowMe}
          title="Follow Me"
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-xl border backdrop-blur-md transition-all active:scale-95 ${
            followMe
              ? 'bg-[#5B7CF5] text-white border-[#5B7CF5]'
              : 'bg-[#161B2E]/90 text-[#98A2BF] border-[#2A3152]'
          }`}
        >
          <Navigation2 className={`w-5 h-5 ${followMe ? 'text-white' : ''}`} />
        </button>

        <button
          onClick={handleRecenter}
          title="Recenter"
          className="w-12 h-12 rounded-full bg-[#161B2E]/90 text-white border border-[#2A3152] flex items-center justify-center shadow-xl backdrop-blur-md active:scale-95"
        >
          <LocateFixed className="w-5 h-5 text-[#5B7CF5]" />
        </button>
      </div>
    </div>
  );
};
