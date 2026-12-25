import { motion } from 'framer-motion';
import { Star, MapPin, Bookmark, Plus, ShieldQuestion } from 'lucide-react';
import { formatInr } from '../utils/format';

export default function PlaceCard({ place, onSave, onAddToTrip, saved, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (index % 6) * 0.05 }}
      className="card group overflow-hidden"
    >
      <div className="relative h-40 overflow-hidden bg-slate-100">
        <img
          src={place.imageUrl || `https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=600`}
          alt={place.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute left-3 top-3">
          {place.type === 'HIDDEN_GEM' ? (
            <span className="badge-hidden">💎 Hidden Gem</span>
          ) : (
            <span className="badge-popular">⭐ Popular</span>
          )}
        </div>
        <button
          onClick={() => onSave?.(place)}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur transition ${
            saved ? 'bg-brand-600 text-white' : 'bg-white/80 text-slate-600 hover:bg-white'
          }`}
        >
          <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="p-4">
        <h3 className="mb-1 font-semibold text-slate-900">{place.name}</h3>
        <p className="mb-2 line-clamp-2 text-xs text-slate-500">{place.description}</p>

        <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {place.destination?.name}
          </span>
          {place.rating ? (
            <span className="flex items-center gap-1 text-amber-600">
              <Star className="h-3.5 w-3.5 fill-current" /> {place.rating.toFixed?.(1) ?? place.rating}
            </span>
          ) : (
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldQuestion className="h-3.5 w-3.5" /> Unrated
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-brand-700">{place.avgCostInr ? formatInr(place.avgCostInr) : 'Free'}</span>
          <button onClick={() => onAddToTrip?.(place)} className="btn-secondary !px-3 !py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add to Trip
          </button>
        </div>
      </div>
    </motion.div>
  );
}
