import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, Check, Compass, Globe, LayoutDashboard, LogOut, Menu, Phone, User, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../lib/auth';
import { LANGUAGES } from '../lib/i18n';
import { api } from '../lib/api';
import { initials } from '../lib/format';
import { useFeatures } from '../lib/hooks';
import ErrorBoundary from './ErrorBoundary';
import { PageLoader } from './ui';

const LINKS = [
  ['/', 'Home'],
  ['/explore', 'Explore'],
  ['/planner', 'AI Planner'],
  ['/trips', 'My Trips'],
  ['/bookings', 'Bookings'],
];

/** A button's menu: closes on Escape, on a click elsewhere and on moving to another page. */
function useMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.key === 'Escape' || (e.type === 'pointerdown' && !ref.current?.contains(e.target))) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  return { open, setOpen, ref };
}

export function Logo({ small = false }) {
  return (
    <span className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
      <span className={`flex items-center justify-center bg-brand-600 text-white ${small ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl shadow-glow'}`}>
        <Compass aria-hidden className={small ? 'h-4 w-4' : 'h-5 w-5'} />
      </span>
      IntelliTrip
    </span>
  );
}

function LanguageSelector() {
  const { t, i18n } = useTranslation();
  const { user, setUser } = useAuth();
  const { open, setOpen, ref } = useMenu();
  const change = async (language) => {
    setOpen(false);
    i18n.changeLanguage(language);
    if (user) {
      // The page has already changed; saving it to the account can fail quietly.
      const saved = await api.put('/users/profile', { language }).catch(() => null);
      if (saved) setUser(saved.user);
    }
  };
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-label={t('Language')} aria-expanded={open} onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100">
        <Globe aria-hidden className="h-4 w-4" />
        {LANGUAGES.find((l) => l.code === i18n.resolvedLanguage)?.label}
      </button>
      {open && (
        <div className="absolute left-0 z-50 mt-2 w-36 overflow-hidden rounded-xl border border-slate-100 bg-white py-1 shadow-card lg:left-auto lg:right-0">
          {LANGUAGES.map((l) => (
            <button key={l.code} type="button" lang={l.code} onClick={() => change(l.code)} className="flex w-full items-center justify-between px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
              {l.label}
              {l.code === i18n.resolvedLanguage && <Check aria-hidden className="h-3.5 w-3.5 text-brand-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** What an account can open, for the desktop menu and the phone menu. */
function accountLinks(user) {
  return [
    ['/profile', 'Profile', User],
    ['/saved', 'Saved places', Bookmark],
    ['/emergency', 'Emergency help', Phone],
    ...(user.role === 'ADMIN' ? [['/admin', 'Admin', LayoutDashboard]] : []),
  ];
}

function AccountMenu({ onLogOut }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { open, setOpen, ref } = useMenu();
  const premium = user.plan.tier === 'PREMIUM';
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-label={t('Account')} aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
        {initials(user.fullName)}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-100 bg-white py-1 shadow-card">
          <div className="px-4 py-2">
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            {premium && <span className="badge mt-1 bg-sunset-500/10 text-sunset-600">{t('Premium')}</span>}
          </div>
          {accountLinks(user).map(([to, label, Icon]) => (
            <Link key={to} to={to} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
              <Icon aria-hidden className="h-4 w-4" /> {t(label)}
            </Link>
          ))}
          <button type="button" onClick={onLogOut} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50">
            <LogOut aria-hidden className="h-4 w-4" /> {t('Log out')}
          </button>
        </div>
      )}
    </div>
  );
}

function Navbar() {
  const { t } = useTranslation();
  const { user, loading, logOut } = useAuth();
  const navigate = useNavigate();
  const { open, setOpen, ref } = useMenu();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const leave = () => {
    navigate('/');
    logOut();
  };

  const mobileItem = 'rounded-lg px-3 py-2.5 text-left text-sm font-medium';
  return (
    <header ref={ref} className={`sticky top-0 z-50 transition-all duration-300 ${scrolled || open ? 'glass border-b border-slate-100 shadow-card' : 'bg-transparent'}`}>
      <nav aria-label={t('Main')} className="container-page flex h-16 items-center justify-between">
        <Link to="/"><Logo /></Link>

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              {t(label)}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSelector />
          {!loading && (user ? <AccountMenu onLogOut={leave} /> : (
            <>
              <Link to="/login" className="btn-ghost">{t('Log in')}</Link>
              <Link to="/register" className="btn-primary">{t('Register')}</Link>
            </>
          ))}
        </div>

        <button type="button" aria-label={t('Menu')} aria-expanded={open} className="flex h-11 w-11 items-center justify-center lg:hidden" onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden className="h-6 w-6" /> : <Menu aria-hidden className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-100 bg-white/90 px-4 pb-4 lg:hidden">
          <div className="flex flex-col gap-1 pt-2">
            {[...LINKS, ...(user ? accountLinks(user) : [['/emergency', 'Emergency help']])].map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `${mobileItem} ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100'}`}>{t(label)}</NavLink>
            ))}
            <div className="my-2 h-px bg-slate-100" />
            <LanguageSelector />
            {user ? (
              <button type="button" onClick={leave} className={`${mobileItem} text-rose-600 hover:bg-rose-50`}>{t('Log out')}</button>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" className="btn-secondary flex-1">{t('Log in')}</Link>
                <Link to="/register" className="btn-primary flex-1">{t('Register')}</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function VerifyBanner() {
  const { t } = useTranslation();
  const features = useFeatures();
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!features?.emailCodes || !user || user.isEmailVerified || pathname === '/verify') return null;
  return (
    <p className="bg-brand-50 px-4 py-2.5 text-center text-sm text-brand-900">
      {t('Your email address is not verified yet.')} <Link to="/verify" className="link">{t('Verify email')}</Link>
    </p>
  );
}

const FOOTER = [
  ['Product', [['/explore', 'Explore Destinations'], ['/planner', 'AI Trip Planner'], ['/bookings', 'Bookings']]],
  ['Company', [['/about', 'About IntelliTrip'], ['/privacy', 'Privacy Policy']]],
  ['On the road', [['/emergency', 'Emergency help'], ['/saved', 'Saved places']]],
];

function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-24 border-t border-slate-100 bg-white">
      <div className="container-page grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo small />
          <p className="mt-3 text-sm text-slate-500">{t('AI-driven travel planning, built for the modern Indian traveler.')}</p>
        </div>
        {FOOTER.map(([title, links]) => (
          <div key={title}>
            <h2 className="mb-3 text-sm font-semibold">{t(title)}</h2>
            <ul className="space-y-2 text-sm text-slate-500">
              {links.map(([to, label]) => <li key={to}><Link to={to} className="hover:text-brand-600">{t(label)}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-500">© {new Date().getFullYear()} IntelliTrip</div>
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
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">
        {t('Skip to content')}
      </a>
      <Navbar />
      <VerifyBanner />
      <main id="content" className="flex-1">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
