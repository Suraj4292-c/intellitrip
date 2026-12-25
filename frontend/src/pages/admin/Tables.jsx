import { useState } from 'react';
import { useToast } from '../../components/Toast';
import { Button, LoadError, Loading } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { formatDate, formatDateRange } from '../../lib/format';
import { useFetch } from '../../lib/hooks';

const LIMIT = 20;

function Table({ head, children }) {
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full min-w-[42rem] text-left">
        <thead className="border-b border-line"><tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

function Pages({ page, total, onChange }) {
  const last = Math.max(1, Math.ceil(total / LIMIT));
  if (last === 1) return null;
  return (
    <div className="mt-4 flex items-center gap-3">
      <Button variant="plain" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
      <span>Page {page} of {last}</span>
      <Button variant="plain" disabled={page >= last} onClick={() => onChange(page + 1)}>Next</Button>
    </div>
  );
}

export function UsersTable() {
  const toast = useToast();
  const { user: me } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, error, loading, reload } = useFetch('/admin/users', { page, search, limit: LIMIT });
  const update = async (user, patch) => {
    try {
      await api.patch(`/admin/users/${user.id}`, patch);
      reload();
      toast('Account updated');
    } catch (err) {
      toast(err.message, { error: true });
    }
  };
  return (
    <>
      <input type="search" aria-label="Search accounts" placeholder="Name or email" className="input mb-4 max-w-sm" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {loading && <Loading />}
      {error && <LoadError error={error} onRetry={reload} />}
      {data && (
        <>
          <Table head={['Name', 'Joined', 'Plan', 'Role', 'Access']}>
            {data.items.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3"><p className="font-semibold">{u.fullName}</p><p className="text-base text-muted">{u.email}{!u.isEmailVerified && ' (not verified)'}</p></td>
                <td className="whitespace-nowrap px-4 py-3">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <Button variant="plain" className="whitespace-nowrap px-3" onClick={() => update(u, { isPremium: u.plan.tier !== 'PREMIUM' })}>{u.plan.tier === 'PREMIUM' ? 'Remove Premium' : 'Give Premium'}</Button>
                </td>
                <td className="px-4 py-3">{u.role === 'ADMIN' ? 'Admin' : 'Traveller'}</td>
                <td className="px-4 py-3">
                  {u.id === me.id ? 'You' : <Button variant="plain" className="px-3" onClick={() => update(u, { isActive: !u.isActive })}>{u.isActive ? 'Deactivate' : 'Reactivate'}</Button>}
                </td>
              </tr>
            ))}
          </Table>
          <Pages page={page} total={data.total} onChange={setPage} />
        </>
      )}
    </>
  );
}

export function TripsTable() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useFetch('/admin/trips', { page, limit: LIMIT });
  if (loading) return <Loading />;
  if (error) return <LoadError error={error} onRetry={reload} />;
  return (
    <>
      <Table head={['Trip', 'Traveller', 'Dates', 'People', 'Made with']}>
        {data.items.map((x) => (
          <tr key={x.id}>
            <td className="px-4 py-3"><p className="font-semibold">{x.title}</p>{x.destination && <p className="text-base text-muted">{x.destination.name}</p>}</td>
            <td className="px-4 py-3">{x.user.fullName}</td>
            <td className="whitespace-nowrap px-4 py-3">{formatDateRange(x.startDate, x.endDate)}</td>
            <td className="px-4 py-3">{x.travelers}</td>
            <td className="px-4 py-3">{x.isAiGenerated ? 'AI' : 'Guides or by hand'}</td>
          </tr>
        ))}
      </Table>
      <Pages page={page} total={data.total} onChange={setPage} />
    </>
  );
}
