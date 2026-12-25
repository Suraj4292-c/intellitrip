import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { useTranslation } from 'react-i18next';

const PIN = { popular: ['#f5b800', '#1c2321'], hidden_gem: ['#0f6b47', '#fff'], custom: ['#b8430f', '#fff'] };

/** A numbered pin in the colour of its kind of place. The label is always our own text. */
function pinIcon(type, label) {
  const [fill, text] = PIN[type] || PIN.custom;
  const pin = document.createElement('div');
  pin.style.cssText = `display:grid;place-items:center;width:30px;height:34px;border:2px solid #1c2321;border-radius:15px 15px 3px 3px;background:${fill};color:${text};font-weight:800;font-size:15px;line-height:1`;
  pin.textContent = label;
  return L.divIcon({ html: pin, className: '', iconSize: [30, 34], iconAnchor: [15, 34], popupAnchor: [0, -34] });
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

/** Points are { latitude, longitude, name, type, label }. `route` joins them in order. */
export default function MapView({ points, route = false, className = 'h-80' }) {
  const { t } = useTranslation();
  const located = points.filter((p) => p.latitude != null && p.longitude != null);
  if (!located.length) return null;
  return (
    <div role="region" aria-label={t('Map')} className={`overflow-hidden rounded-lg border border-line ${className}`}>
      <MapContainer center={[located[0].latitude, located[0].longitude]} zoom={11} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
        {route && <Polyline positions={located.map((p) => [p.latitude, p.longitude])} pathOptions={{ color: '#1c2321', weight: 3, dashArray: '8 8' }} />}
        {located.map((p, i) => (
          <Marker key={`${p.name}-${i}`} position={[p.latitude, p.longitude]} icon={pinIcon(p.type, p.label ?? String(i + 1))} title={p.name} alt={p.name}>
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
