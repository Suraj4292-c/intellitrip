import { useEffect, useState } from 'react';
import { adminService } from '../../services/userService';
import { useToast } from '../../context/ToastContext';

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState(null);

  const load = () => adminService.listUsers({ limit: 50 }).then((res) => setUsers(res.data.items));
  useEffect(() => { load(); }, []);

  const toggleActive = async (u) => {
    try {
      await adminService.updateUserStatus(u.id, { isActive: !u.isActive });
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-slate-900">Users</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Verified</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {users?.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-slate-800">{u.fullName}</td>
                <td className="px-4 py-3 text-slate-500">{u.email}</td>
                <td className="px-4 py-3"><span className="badge bg-slate-100 text-slate-600">{u.role}</span></td>
                <td className="px-4 py-3">
                  <span className={`badge ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{u.isActive ? 'Active' : 'Disabled'}</span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-400">{u.isEmailVerified ? '✓ Email' : '✗ Email'} / {u.isMobileVerified ? '✓ Mobile' : '✗ Mobile'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleActive(u)} className="text-xs font-medium text-brand-600 hover:underline">
                    {u.isActive ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
