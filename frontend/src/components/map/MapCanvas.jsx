import { useEffect, useMemo, useRef, useState } from 'react';
import { GoogleMap, Marker, Polyline, useJsApiLoader } from '@react-google-maps/api';
import { MapPin, MapPinOff } from 'lucide-react';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const LIBRARIES = ['places'];

const containerStyle = { width: '100%', height: '100%', borderRadius: '1rem' };

const MAP_STYLES = [
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

/**
 * Reusable Google Map wrapper used by the Explore/Destination pages and the
 * AI Planner's animated route view.
 *
 * markers: [{ id, lat, lng, label, type: 'start'|'destination'|'popular'|'hidden_gem', day }]
 * routePath: [{ lat, lng }, ...] polyline coordinates (already ordered)
 * revealCount: when set, only the first N markers/route-segments are shown
 *   (used to drive the staged reveal animation described in the spec).
 */
export default function MapCanvas({ center, markers = [], routePath = [], revealCount, className = 'h-[420px] w-full' }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'intellitrip-google-map',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY || '',
    libraries: LIBRARIES,
  });

  const visibleMarkers = revealCount != null ? markers.slice(0, revealCount) : markers;
  const visiblePath = revealCount != null ? routePath.slice(0, Math.max(2, revealCount * 2)) : routePath;

  if (!GOOGLE_MAPS_API_KEY) {
    return <DevMapFallback markers={visibleMarkers} center={center} />;
  }

  if (loadError) {
    return <DevMapFallback markers={visibleMarkers} center={center} error="Google Maps failed to load. Check your API key and enabled APIs." />;
  }

  if (!isLoaded) {
    return <div className={`skeleton ${className}`} />;
  }

  return (
    <div className={className}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center || { lat: 20.5937, lng: 78.9629 }}
        zoom={center ? 11 : 5}
        options={{ styles: MAP_STYLES, disableDefaultUI: false, zoomControl: true, streetViewControl: false, mapTypeControl: false }}
      >
        {visibleMarkers.map((m) => (
          <Marker
            key={m.id}
            position={{ lat: m.lat, lng: m.lng }}
            label={m.day ? { text: String(m.day), color: '#fff', fontSize: '11px', fontWeight: '700' } : undefined}
            icon={markerIcon(m.type)}
            title={m.label}
          />
        ))}
        {visiblePath.length > 1 && (
          <Polyline
            path={visiblePath}
            options={{ strokeColor: '#0081d1', strokeOpacity: 0.9, strokeWeight: 4, geodesic: true }}
          />
        )}
      </GoogleMap>
    </div>
  );
}

function markerIcon(type) {
  if (typeof window === 'undefined' || !window.google) return undefined;
  const colors = { start: '#0f172a', destination: '#f24405', popular: '#0081d1', hidden_gem: '#ff6b35', custom: '#64748b' };
  return {
    path: window.google.maps.SymbolPath.CIRCLE,
    fillColor: colors[type] || colors.custom,
    fillOpacity: 1,
    strokeColor: '#ffffff',
    strokeWeight: 2,
    scale: type === 'start' || type === 'destination' ? 10 : 7,
  };
}

/** DEVELOPMENT MODE fallback when no Google Maps API key is configured -
 * shows the same marker data as a clean list instead of a blank/broken map,
 * so the app never silently fails when this optional key is missing. */
function DevMapFallback({ markers, error }) {
  return (
    <div className="flex h-[420px] w-full flex-col rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6">
      <div className="mb-3 flex items-center gap-2 text-slate-400">
        <MapPinOff className="h-5 w-5" />
        <p className="text-sm font-medium">{error || 'Map preview (Development Mode) — add VITE_GOOGLE_MAPS_API_KEY to see the live interactive map'}</p>
      </div>
      <div className="grid flex-1 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
        {markers.map((m) => (
          <div key={m.id} className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs text-slate-600 shadow-sm">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
            <span className="truncate">{m.label}</span>
            <span className="ml-auto shrink-0 text-slate-400">{m.lat?.toFixed(2)}, {m.lng?.toFixed(2)}</span>
          </div>
        ))}
        {!markers.length && <p className="text-xs text-slate-400">No locations to display yet.</p>}
      </div>
    </div>
  );
}
