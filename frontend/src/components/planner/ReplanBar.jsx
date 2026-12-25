import { useState } from 'react';
import { Wand2, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const SUGGESTIONS = [
  'Make it cheaper',
  'Add more hidden places',
  'Remove shopping',
  'Add adventure',
  'Make it family friendly',
  'Add local food',
  'Reduce walking',
  'Make the trip luxurious',
];

export default function ReplanBar({ onSubmit, loading }) {
  const { t } = useTranslation();
  const [value, setValue] = useState('');

  const submit = (text) => {
    const instruction = (text ?? value).trim();
    if (!instruction || loading) return;
    onSubmit(instruction);
    setValue('');
  };

  return (
    <div className="card sticky bottom-4 p-4 shadow-glow">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Wand2 className="h-4 w-4 text-brand-600" /> Refine your trip with AI
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            disabled={loading}
            onClick={() => submit(s)}
            className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex gap-2"
      >
        <input
          className="input"
          placeholder={t('planner.replanPlaceholder')}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !value.trim()} className="btn-primary !px-4">
          {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send className="h-4 w-4" />}
        </button>
      </form>
    </div>
  );
}
