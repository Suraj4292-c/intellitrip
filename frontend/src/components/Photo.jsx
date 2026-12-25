import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const SKIES = [['#def2ff', '#75d4ff'], ['#ffe4d6', '#ff8a5c'], ['#eff9ff', '#2cbeff'], ['#fff1e8', '#ffb08f']];

/** Drawn hills, for places we have no photo of. */
function Hills({ seed }) {
  const n = [...seed].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const [from, to] = SKIES[n % SKIES.length];
  return (
    <div aria-hidden className="h-full w-full" style={{ background: `linear-gradient(${from}, ${to})` }}>
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
        <circle cx={70 + (n % 5) * 60} cy="74" r="24" fill="#fff" opacity=".8" />
        <path d={`M0 160 ${90 + (n % 40)} 84 180 150 ${260 + (n % 30)} 70 400 150V240H0Z`} fill="#0067a9" opacity=".55" />
        <path d={`M0 200Q${80 + (n % 60)} 140 200 184T400 168V240H0Z`} fill="#054974" />
      </svg>
    </div>
  );
}

/** A photo with its credit, or drawn hills when there is none or it will not load. Zooms inside a `group`. */
export default function Photo({ src, credit, sourceUrl, name, className = '', eager = false }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const shown = src && !failed;
  return (
    <div className={`overflow-hidden bg-slate-100 ${className}`}>
      <div className="h-full w-full transition-transform duration-500 group-hover:scale-110">
        {shown ? <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} className="h-full w-full object-cover" /> : <Hills seed={name} />}
      </div>
      {shown && credit && (
        <a href={sourceUrl || src} target="_blank" rel="noreferrer" className="absolute bottom-0 right-0 z-10 max-w-[60%] truncate rounded-tl-lg bg-slate-950/60 px-2 py-0.5 text-[10px] text-white/90 hover:underline">
          {t('Photo: {{credit}}', { credit })}
        </a>
      )}
    </div>
  );
}
