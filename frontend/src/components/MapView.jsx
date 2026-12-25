import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { useTranslation } from 'react-i18next';

const COLOURS = { popular: '#0081d1', hidden_gem: '#f24405', custom: '#64748b' };

/** A round marker in the colour of its kind of place. The label is always our own text. */
function pinIcon(type, label) {
  const size = label ? 26 : 18;
  const pin = document.createElement('div');
  pin.style.cssText = `display:grid;place-items:center;width:${size}px;height:${size}px;border:2px solid #fff;border-radius:50%;background:${COLOURS[type] || COLOURS.custom};color:#fff;font-weight:700;font-size:12px;line-height:1;box-shadow:0 2px 6px rgba(15,23,42,.35)`;
  pin.textContent = label;
  return L.divIcon({ html: pin, className: '', iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2] });
}

function FitToPoints({ points }) {
  const map = useMap();
  const key = points.map((p) => `${p.latitude},${p.longitude}`).join(';');
  useEffect(() => {
    if (points.length === 1) map.setView([points[0].latitude, points[0].longitude], 13, { animate: false });
    else if (points.length) map.fitBounds(points.map((p) => [p.latitude, p.longitude]), { padding: [36, 36], maxZoom: 14, animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for the points
  }, [key, map]);
  return null;
}

/**
 * Points are { latitude, longitude, name, type, label }. `route` joins them in order, and
 * `revealCount` shows only the first few, for drawing a new trip step by step.
 */
export default function MapView({ points, route = false, revealCount = Infinity, className = 'h-[420px]' }) {
  const { t } = useTranslation();
  const located = points.filter((p) => p.latitude != null && p.longitude != null);
  if (!located.length) return null;
  const visible = located.slice(0, Math.max(1, revealCount));
  return (
    <div role="region" aria-label={t('Map')} className={`overflow-hidden rounded-2xl border border-slate-100 shadow-card ${className}`}>
      <MapContainer center={[located[0].latitude, located[0].longitude]} zoom={11} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
        {route && <Polyline positions={visible.map((p) => [p.latitude, p.longitude])} pathOptions={{ color: '#0081d1', weight: 4, opacity: 0.9 }} />}
        {visible.map((p, i) => (
          <Marker key={`${p.name}-${i}`} position={[p.latitude, p.longitude]} icon={pinIcon(p.type, p.label || '')} title={p.name} alt={p.name}>
            <Popup>
              <strong>{p.name}</strong>
              <br />
              <a href={`https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}`} target="_blank" rel="noreferrer">{t('Open in Google Maps')}</a>
            </Popup>
          </Marker>
        ))}
        <FitToPoints points={located} />
      </MapContainer>
    </div>
  );
}

export function MapLegend() {
  const { t } = useTranslation();
  return (
    <ul className="flex flex-wrap gap-3 text-xs text-slate-500">
      {[['popular', 'Popular'], ['hidden_gem', 'Hidden Gem'], ['custom', 'Suggested']].map(([type, label]) => (
        <li key={type} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLOURS[type] }} /> {t(label)}</li>
      ))}
    </ul>
  );
}
