/** The administration area is in English only. */
import { useSearchParams } from 'react-router-dom';
import { LoadError, Loading } from '../../components/ui';
import { useFetch, useTitle } from '../../lib/hooks';
import Guides from './Guides';
import { TripsTable, UsersTable } from './Tables';

const COUNTS = [['users', 'Accounts'], ['trips', 'Trips'], ['aiTrips', 'Planned with AI'], ['bookings', 'Saved bookings'], ['destinations', 'Destinations'], ['places', 'Places']];

function Overview() {
  const { data, error, reload } = useFetch('/admin/analytics');
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading rows={1} />;
  return (
    <dl className="panel grid grid-cols-2 gap-6 p-6 md:grid-cols-3">
      {COUNTS.map(([key, label]) => (
        <div key={key} className="flex flex-col-reverse"><dt className="text-muted">{label}</dt><dd className="text-3xl font-extrabold tabular-nums">{data[key].toLocaleString('en-IN')}</dd></div>
      ))}
    </dl>
  );
}

const TABS = { overview: ['Overview', Overview], users: ['Accounts', UsersTable], trips: ['Trips', TripsTable], guides: ['Guides', Guides] };

export default function Admin() {
  const [params, setParams] = useSearchParams();
  const tab = Object.hasOwn(TABS, params.get('tab')) ? params.get('tab') : 'overview';
  const View = TABS[tab][1];
  useTitle('Admin');
  return (
    <div className="page">
      <h1>Admin</h1>
      <nav aria-label="Admin sections" className="mb-8 mt-4 flex overflow-x-auto border-b border-line">
        {Object.entries(TABS).map(([key, [label]]) => (
          <button key={key} type="button" aria-current={tab === key ? 'page' : undefined} onClick={() => setParams({ tab: key })} className={`-mb-px min-h-[48px] border-b-4 px-4 font-semibold -outline-offset-2 ${tab === key ? 'border-highway' : 'border-transparent text-muted hover:text-ink'}`}>
            {label}
          </button>
        ))}
      </nav>
      <View />
    </div>
  );
}
