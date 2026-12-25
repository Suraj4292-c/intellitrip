import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Compass, Languages, Luggage, Map, Phone, Ticket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../lib/auth';
import { LANGUAGES } from '../lib/i18n';
import { api } from '../lib/api';
import { useFeatures } from '../lib/hooks';
import ErrorBoundary from './ErrorBoundary';
import { Loading } from './ui';

const LINKS = [
  ['/explore', 'Explore', Compass],
  ['/planner', 'Plan', Map],
  ['/trips', 'Trips', Luggage],
  ['/bookings', 'Bookings', Ticket],
  ['/emergency', 'Emergency', Phone],
];

function Logo() {
  return (
    <Link to="/" className="flex min-h-[44px] items-center gap-2 text-xl font-extrabold [font-stretch:112%]">
      <img src="/favicon.svg" alt="" className="h-8 w-8" />
      IntelliTrip
    </Link>
  );
}

function LanguagePicker() {
  const { t, i18n } = useTranslation();
  const { user, setUser } = useAuth();
  const change = async (language) => {
    i18n.changeLanguage(language);
    if (user) {
      // The page has already changed; saving it to the account can fail quietly.
      const saved = await api.put('/users/profile', { language }).catch(() => null);
      if (saved) setUser(saved.user);
    }
  };
  return (
    <div className="relative flex items-center">
      <Languages aria-hidden className="pointer-events-none absolute left-2 h-5 w-5 text-muted" />
      <select
        aria-label={t('Language')}
        value={i18n.resolvedLanguage}
        onChange={(e) => change(e.target.value)}
        className="h-11 cursor-pointer rounded-md bg-transparent pl-9 pr-1 hover:bg-ink/5"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </div>
  );
}

function AccountMenu() {
  const { t } = useTranslation();
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.key === 'Escape' || (e.type === 'pointerdown' && !ref.current.contains(e.target))) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const item = 'flex min-h-[44px] w-full items-center px-4 text-left hover:bg-paper';
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 items-center gap-1 rounded-md px-2 font-semibold hover:bg-ink/5">
        <span className="max-w-[7rem] truncate">{user.fullName.split(' ')[0]}</span>
        <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-lg border border-line bg-white py-2 shadow-lg">
          <Link to="/profile" className={item}>{t('Profile')}</Link>
          <Link to="/saved" className={item}>{t('Saved places')}</Link>
          {user.role === 'ADMIN' && <Link to="/admin" className={item}>{t('Admin')}</Link>}
          <button type="button" className={`${item} mt-2 border-t border-line`} onClick={() => { navigate('/'); logOut(); }}>
            {t('Log out')}
          </button>
        </div>
      )}
    </div>
  );
}

function Header() {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-page items-center gap-2 px-4 sm:px-6">
        <Logo />
        <nav aria-label={t('Main')} className="ml-6 hidden md:flex">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex h-16 items-center border-b-4 px-3 font-semibold lg:px-4 ${isActive ? 'border-highway' : 'border-transparent text-muted hover:text-ink'}`}>
              {t(label)}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <LanguagePicker />
          {!loading && (user ? <AccountMenu /> : (
            <Link to="/login" className="btn btn-plain ml-1 whitespace-nowrap px-4">{t('Log in')}</Link>
          ))}
        </div>
      </div>
    </header>
  );
}

function TabBar() {
  const { t } = useTranslation();
  return (
    <nav aria-label={t('Main')} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {LINKS.map(([to, label, Icon]) => (
        <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-[60px] flex-col items-center justify-center gap-0.5 border-t-4 text-[13px] font-semibold leading-none ${isActive ? 'border-highway text-ink' : 'border-transparent text-muted'}`}>
          <Icon aria-hidden className="h-6 w-6" />
          {t(label)}
        </NavLink>
      ))}
    </nav>
  );
}

function VerifyBanner() {
  const { t } = useTranslation();
  const features = useFeatures();
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!features?.emailCodes || !user || user.isEmailVerified || pathname === '/verify') return null;
  return (
    <div className="border-b border-highway bg-highway-light">
      <p className="mx-auto max-w-page px-4 py-2 sm:px-6">
        {t('Your email address is not verified yet.')} <Link to="/verify" className="link">{t('Verify email')}</Link>
      </p>
    </div>
  );
}

function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-auto bg-board pb-[calc(60px+env(safe-area-inset-bottom))] text-white md:pb-0">
      <div className="mx-auto flex max-w-page flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{t('IntelliTrip plans trips across India.')}</p>
        <nav aria-label={t('More')} className="flex flex-wrap gap-x-6">
          {[['/about', 'About'], ['/privacy', 'Privacy'], ['/emergency', 'Emergency numbers']].map(([to, label]) => (
            <Link key={to} to={to} className="flex min-h-[44px] items-center font-semibold underline-offset-4 hover:underline">{t(label)}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        {t('Skip to content')}
      </a>
      <Header />
      <VerifyBanner />
      <main id="content" className="flex-1">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<div className="page"><Loading /></div>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <TabBar />
    </div>
  );
}
