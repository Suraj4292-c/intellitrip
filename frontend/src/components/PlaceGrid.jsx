import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useFetch } from '../lib/hooks';
import AddToTrip from './AddToTrip';
import PlaceCard from './PlaceCard';
import { useToast } from './Toast';

/** Place cards with working save and add-to-trip buttons. Visitors are sent to log in first. */
export default function PlaceGrid({ places, columns = 3, destinationId, onUnsave }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { data } = useFetch(user && '/places/saved');
  const [saved, setSaved] = useState(new Set());
  const [adding, setAdding] = useState(null);
  useEffect(() => {
    if (data) setSaved(new Set(data.items.map((p) => p.id)));
  }, [data]);

  const signedIn = (action) => (place) =>
    user ? action(place) : navigate('/login', { state: { from: location.pathname + location.search } });

  const mark = (id, on) =>
    setSaved((old) => {
      const next = new Set(old);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const toggleSave = async (place) => {
    const on = !saved.has(place.id);
    mark(place.id, on);
    try {
      await (on ? api.put : api.delete)(`/places/saved/${place.id}`);
      toast(on ? 'Place saved' : 'Place removed from saved');
      if (!on) onUnsave?.(place);
    } catch (err) {
      mark(place.id, !on);
      toast(err.message, { error: true });
    }
  };

  return (
    <>
      <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''}`}>
        {places.map((place, i) => (
          <PlaceCard key={place.id} place={place} index={i} saved={saved.has(place.id)} onToggleSave={signedIn(toggleSave)} onAdd={signedIn(setAdding)} />
        ))}
      </div>
      {adding && <AddToTrip place={adding} destinationId={destinationId || adding.destinationId} onClose={() => setAdding(null)} />}
    </>
  );
}
