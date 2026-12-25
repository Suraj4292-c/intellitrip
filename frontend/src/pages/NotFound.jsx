import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTitle } from '../lib/hooks';

export default function NotFound() {
  const { t } = useTranslation();
  useTitle(t('Page not found'));
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <Compass aria-hidden className="h-10 w-10 text-slate-300" />
      <h1 className="font-display text-2xl font-bold">{t('Looks like you\'re off the map')}</h1>
      <p className="text-slate-500">{t('The page you\'re looking for doesn\'t exist.')}</p>
      <Link to="/" className="btn-primary mt-4">{t('Back to Home')}</Link>
    </div>
  );
}
