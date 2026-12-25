import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const SKIES = ['#cfe3ea', '#f3dfb5', '#d9e4d2', '#e6d8e0'];

/** Drawn hills, for places we have no photo of. */
function Hills({ seed }) {
  const n = [...seed].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return (
    <svg aria-hidden viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
      <rect width="400" height="240" fill={SKIES[n % SKIES.length]} />
      <circle cx={70 + (n % 5) * 60} cy="74" r="26" fill="#f5b800" />
      <path d={`M0 160 ${90 + (n % 40)} 84 180 150 ${260 + (n % 30)} 70 400 150V240H0Z`} fill="#6f9c86" />
      <path d={`M0 200Q${80 + (n % 60)} 140 200 184T400 168V240H0Z`} fill="#0f6b47" />
    </svg>
  );
}

/** A photo with its credit, or drawn hills when there is none or it will not load. */
export default function Photo({ src, credit, sourceUrl, name, className = '', eager = false }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const shown = src && !failed;
  return (
    <div className={`relative overflow-hidden bg-board-light ${className}`}>
      {shown ? (
        <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <Hills seed={name} />
      )}
      {shown && credit && (
        <a href={sourceUrl || src} target="_blank" rel="noreferrer" className="absolute bottom-0 right-0 z-10 max-w-full truncate bg-ink/75 px-2 py-0.5 text-xs text-white hover:underline">
          {t('Photo: {{credit}}', { credit })}
        </a>
      )}
    </div>
  );
}
