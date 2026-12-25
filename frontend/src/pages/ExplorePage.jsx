import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { placeService, destinationService } from '../services/destinationService';
import PlaceCard from '../components/PlaceCard';
import AddToTripModal from '../components/AddToTripModal';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ExplorePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [places, setPlaces] = useState(null);
  const [error, setError] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [modalPlace, setModalPlace] = useState(null);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const destinationId = searchParams.get('destinationId') || '';
  const type = searchParams.get('type') || '';

  useEffect(() => {
    destinationService.categories().then((res) => setCategories(res.data.categories)).catch(() => {});
    destinationService.list({ limit: 50 }).then((res) => setDestinations(res.data.items)).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      placeService
        .listSaved()
        .then((res) => setSavedIds(new Set(res.data.items.map((s) => s.placeId))))
        .catch(() => {});
    }
  }, [user]);

  const fetchPlaces = () => {
    setPlaces(null);
    setError(null);
    placeService
      .list({ search: search || undefined, category: category || undefined, destinationId: destinationId || undefined, type: type || undefined, limit: 30 })
      .then((res) => setPlaces(res.data.items))
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    fetchPlaces();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, destinationId, type]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const handleSave = async (place) => {
    if (!user) return showToast('Please log in to save places.', 'info');
    try {
      if (savedIds.has(place.id)) {
        await placeService.unsave(place.id);
        setSavedIds((prev) => { const next = new Set(prev); next.delete(place.id); return next; });
      } else {
        await placeService.save(place.id);
        setSavedIds((prev) => new Set(prev).add(place.id));
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddToTrip = (place) => {
    if (!user) return showToast('Please log in to add places to a trip.', 'info');
    setModalPlace(place);
  };

  const categoryChips = useMemo(() => categories, [categories]);

  return (
    <div className="container-page py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-slate-900">Explore Destinations & Places</h1>
        <p className="mt-1 text-slate-500">Search real curated attractions and hidden gems across India.</p>
      </div>

      <div className="card mb-6 flex flex-col gap-4 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Search places, e.g. beaches, forts, waterfalls..."
            defaultValue={search}
            onKeyDown={(e) => e.key === 'Enter' && updateParam('search', e.currentTarget.value)}
            onBlur={(e) => updateParam('search', e.currentTarget.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <select className="input !w-auto" value={destinationId} onChange={(e) => updateParam('destinationId', e.target.value)}>
            <option value="">All destinations</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <select className="input !w-auto" value={type} onChange={(e) => updateParam('type', e.target.value)}>
            <option value="">All types</option>
            <option value="POPULAR">Popular</option>
            <option value="HIDDEN_GEM">Hidden Gems</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => updateParam('category', '')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${category === '' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            All Categories
          </button>
          {categoryChips.map((c) => (
            <button
              key={c.id}
              onClick={() => updateParam('category', c.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${category === c.slug ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {places === null && !error && <SkeletonGrid count={9} />}
      {error && <ErrorState message={error} onRetry={fetchPlaces} />}
      {places?.length === 0 && <EmptyState title="No places found" description="Try a different search term, category or destination." />}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {places?.map((place, i) => (
          <PlaceCard key={place.id} place={place} index={i} saved={savedIds.has(place.id)} onSave={handleSave} onAddToTrip={handleAddToTrip} />
        ))}
      </div>

      <AddToTripModal place={modalPlace} onClose={() => setModalPlace(null)} />
    </div>
  );
}
