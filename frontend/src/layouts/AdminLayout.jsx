import { NavLink, Outlet, Link } from 'react-router-dom';
import { Compass, LayoutDashboard, Users, MapPin, Briefcase, Ticket } from 'lucide-react';

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/trips', label: 'Trips', icon: Briefcase },
  { to: '/admin/bookings', label: 'Bookings', icon: Ticket },
  { to: '/admin/places', label: 'Destinations & Places', icon: MapPin },
];

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-5 lg:flex">
        <Link to="/" className="mb-8 flex items-center gap-2 font-display text-lg font-bold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Compass className="h-5 w-5" />
          </span>
          IntelliTrip <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">ADMIN</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <l.icon className="h-4 w-4" /> {l.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="mt-auto text-xs text-slate-400 hover:text-brand-600">
          ← Back to main site
        </Link>
      </aside>
      <main className="flex-1 p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
