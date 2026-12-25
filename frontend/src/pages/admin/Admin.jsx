/** The administration area is in English only. */
import { useSearchParams } from 'react-router-dom';
import { Briefcase, Gem, LayoutDashboard, MapPin, Sparkles, Ticket, Users } from 'lucide-react';
import { LoadError, Loading } from '../../components/ui';
import { useFetch, useTitle } from '../../lib/hooks';
import Guides from './Guides';
import { TripsTable, UsersTable } from './Tables';

const COUNTS = [['users', 'Accounts', Users], ['trips', 'Trips', Briefcase], ['aiTrips', 'Planned with AI', Sparkles], ['bookings', 'Saved bookings', Ticket], ['destinations', 'Destinations', MapPin], ['places', 'Places', Gem]];

function Overview() {
  const { data, error, reload } = useFetch('/admin/analytics');
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading rows={1} />;
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {COUNTS.map(([key, label, Icon]) => (
        <div key={key} className="card p-4">
          <Icon aria-hidden className="mb-2 h-4 w-4 text-brand-600" />
          <div className="flex flex-col-reverse"><dt className="text-xs text-slate-500">{label}</dt><dd className="font-display text-xl font-bold tabular-nums">{data[key].toLocaleString('en-IN')}</dd></div>
        </div>
      ))}
    </dl>
  );
}

const TABS = { overview: ['Overview', Overview, LayoutDashboard], users: ['Accounts', UsersTable, Users], trips: ['Trips', TripsTable, Briefcase], guides: ['Destinations & Places', Guides, MapPin] };

export default function Admin() {
  const [params, setParams] = useSearchParams();
  const tab = Object.hasOwn(TABS, params.get('tab')) ? params.get('tab') : 'overview';
  const [title, View] = TABS[tab];
  useTitle('Admin');
  return (
    <div className="container-page grid grid-cols-1 gap-8 py-12 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto lg:flex-col">
        {Object.entries(TABS).map(([key, [label, , Icon]]) => (
          <button key={key} type="button" aria-current={tab === key ? 'page' : undefined} onClick={() => setParams({ tab: key })} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${tab === key ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}>
            <Icon aria-hidden className="h-4 w-4" /> {label}
          </button>
        ))}
      </nav>
      <div>
        <h1 className="mb-6 font-display text-2xl font-bold">{title}</h1>
        <View />
      </div>
    </div>
  );
}
