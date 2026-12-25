import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, MapPin, Calendar, Users, Wallet } from 'lucide-react';

const INTERESTS = ['beaches', 'mountains', 'adventure', 'nature', 'food', 'history', 'shopping', 'family', 'photography', 'spiritual', 'nightlife', 'hidden-gems'];
const TRIP_TYPES = ['Leisure', 'Adventure', 'Romantic', 'Family', 'Solo', 'Friends Group', 'Business + Leisure'];

const initialForm = {
  destination: '',
  startLocation: '',
  startDate: '',
  endDate: '',
  travelers: 2,
  budgetInr: '',
  tripType: 'Leisure',
  interests: [],
  foodPreferences: [],
  accommodationPreferences: [],
  activityPreferences: [],
  travelStyle: '',
  naturalLanguageRequest: '',
};

export default function PlannerForm({ onSubmit, submitting, language }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(initialForm);
  const [mode, setMode] = useState('form'); // 'form' | 'natural'

  const toggleInterest = (i) => {
    setForm((f) => ({ ...f, interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      travelers: Number(form.travelers) || 1,
      budgetInr: form.budgetInr ? Number(form.budgetInr) : undefined,
      language,
      naturalLanguageRequest: mode === 'natural' ? form.naturalLanguageRequest : undefined,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-glow">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{t('planner.title')}</h2>
          <p className="text-sm text-slate-500">Fill the details or just describe your trip in your own words.</p>
        </div>
      </div>

      <div className="mb-6 flex gap-2 rounded-xl bg-slate-100 p-1">
        <button type="button" onClick={() => setMode('form')} className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${mode === 'form' ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500'}`}>
          Structured Form
        </button>
        <button type="button" onClick={() => setMode('natural')} className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${mode === 'natural' ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500'}`}>
          Describe in Words
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label"><MapPin className="mr-1 inline h-3.5 w-3.5" />{t('planner.destination')}</label>
          <input required className="input" placeholder="Goa, Manali, Jaipur..." value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} />
        </div>
        <div>
          <label className="label">{t('planner.startLocation')}</label>
          <input className="input" placeholder="Mumbai" value={form.startLocation} onChange={(e) => setForm({ ...form, startLocation: e.target.value })} />
        </div>
        <div>
          <label className="label"><Users className="mr-1 inline h-3.5 w-3.5" />{t('planner.travelers')}</label>
          <input type="number" min={1} className="input" value={form.travelers} onChange={(e) => setForm({ ...form, travelers: e.target.value })} />
        </div>
        <div>
          <label className="label"><Calendar className="mr-1 inline h-3.5 w-3.5" />{t('planner.startDate')}</label>
          <input required type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        </div>
        <div>
          <label className="label">{t('planner.endDate')}</label>
          <input required type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </div>
        <div>
          <label className="label"><Wallet className="mr-1 inline h-3.5 w-3.5" />{t('planner.budget')}</label>
          <input type="number" min={0} className="input" placeholder="25000" value={form.budgetInr} onChange={(e) => setForm({ ...form, budgetInr: e.target.value })} />
        </div>
        <div>
          <label className="label">{t('planner.tripType')}</label>
          <select className="input" value={form.tripType} onChange={(e) => setForm({ ...form, tripType: e.target.value })}>
            {TRIP_TYPES.map((ty) => <option key={ty} value={ty}>{ty}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label className="label">{t('planner.interests')}</label>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => (
            <button
              type="button"
              key={i}
              onClick={() => toggleInterest(i)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                form.interests.includes(i) ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {i.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      {mode === 'natural' && (
        <div className="mt-5">
          <label className="label">{t('planner.naturalLanguage')}</label>
          <textarea
            rows={4}
            className="input"
            placeholder={t('planner.naturalLanguagePlaceholder')}
            value={form.naturalLanguageRequest}
            onChange={(e) => setForm({ ...form, naturalLanguageRequest: e.target.value })}
          />
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn-sunset mt-7 w-full">
        <Sparkles className="h-4 w-4" /> {t('planner.generate')}
      </button>
    </form>
  );
}
