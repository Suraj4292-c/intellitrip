import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Milestone from '../components/Milestone';
import { useTitle } from '../lib/hooks';

export default function NotFound() {
  const { t } = useTranslation();
  useTitle(t('Page not found'));
  return (
    <div className="page flex flex-col items-center gap-4 py-16 text-center">
      <Milestone number="404" size="md" cap="black" className="!w-28" />
      <h1>{t('This road goes nowhere')}</h1>
      <p className="max-w-md text-muted">{t('The page may have moved, or the link may be wrong.')}</p>
      <Link to="/" className="btn btn-primary">{t('Go to the home page')}</Link>
    </div>
  );
}
