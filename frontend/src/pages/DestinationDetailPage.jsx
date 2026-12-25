import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Calendar, IndianRupee, Star } from 'lucide-react';
import { destinationService } from '../services/destinationService';
import WeatherWidget from '../components/WeatherWidget';
import MapCanvas from '../components/map/MapCanvas';
import PlaceCard from '../components/PlaceCard';
import AddToTripModal from '../components/AddToTripModal';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { placeService } from '../services/destinationService';
import { formatInr } from '../utils/format';

export default function DestinationDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [destination, setDestination] = useState(null);
  const [error, setError] = useState(null);
  const [modalPlace, setModalPlace] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());

  useEffect(() => {
    setDestination(null);
    destinationService
      .getBySlug(slug)
      .then((res) => setDestination(res.data.destination))
      .catch((err) => setError(err.message));
  }, [slug]);

  if (error) return <div className="container-page py-16"><ErrorState message={error} /></div>;
  if (!destination) return <PageLoader />;

  const popular = destination.places.filter((p) => p.type === 'POPULAR');
  const hiddenGems = destination.places.filter((p) => p.type === 'HIDDEN_GEM');

  const markers = destination.places.map((p) => ({ id: p.id, lat: p.latitude, lng: p.longitude, label: p.name, type: p.type === 'HIDDEN_GEM' ? 'hidden_gem' : 'popular' }));

  const handleSave = async (place) => {
    if (!user) return showToast('Please log in to save places.', 'info');
    try {
      await placeService.save(place.id);
      setSavedIds((prev) => new Set(prev).add(place.id));
      showToast('Saved!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <section className="relative h-[46vh] min-h-[320px] overflow-hidden">
        <img src={destination.heroImageUrl || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600'} alt={destination.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
        <div className="container-page relative flex h-full flex-col justify-end pb-10 text-white">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="mb-2 flex items-center gap-1.5 text-sm text-white/80"><MapPin className="h-4 w-4" /> {destination.state}, {destination.country}</p>
            <h1 className="font-display text-4xl font-bold sm:text-5xl">{destination.name}</h1>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-white/90">
              {destination.bestSeason && <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Best: {destination.bestSeason}</span>}
              {destination.avgDailyBudgetInr && <span className="flex items-center gap-1.5"><IndianRupee className="h-4 w-4" /> ~{formatInr(destination.avgDailyBudgetInr)}/day</span>}
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4" /> {destination.places.length} curated places</span>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container-page grid grid-cols-1 gap-8 py-12 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <p className="leading-relaxed text-slate-600">{destination.description}</p>

          {popular.length > 0 && (
            <div>
              <h2 className="mb-4 font-display text-xl font-bold text-slate-900">Popular Attractions</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {popular.map((p, i) => (
                  <PlaceCard key={p.id} place={{ ...p, destination }} index={i} saved={savedIds.has(p.id)} onSave={handleSave} onAddToTrip={setModalPlace} />
                ))}
              </div>
            </div>
          )}

          {hiddenGems.length > 0 && (
            <div>
              <h2 className="mb-4 font-display text-xl font-bold text-slate-900">Hidden Gems</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {hiddenGems.map((p, i) => (
                  <PlaceCard key={p.id} place={{ ...p, destination }} index={i} saved={savedIds.has(p.id)} onSave={handleSave} onAddToTrip={setModalPlace} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <WeatherWidget lat={destination.latitude} lng={destination.longitude} />
          <div>
            <h3 className="mb-3 font-semibold text-slate-900">Map</h3>
            <MapCanvas center={{ lat: destination.latitude, lng: destination.longitude }} markers={markers} />
          </div>
        </div>
      </div>

      <AddToTripModal place={modalPlace} onClose={() => setModalPlace(null)} />
    </div>
  );
}
