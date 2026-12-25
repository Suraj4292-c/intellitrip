import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Mail, Phone, Globe, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials } from '../utils/format';

const BUDGET_STYLES = ['BUDGET', 'MODERATE', 'LUXURY'];
const INTERESTS = ['beaches', 'mountains', 'adventure', 'nature', 'food', 'history', 'shopping', 'family', 'photography', 'spiritual', 'nightlife', 'hidden-gems'];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { i18n } = useTranslation();
  const { showToast } = useToast();

  const [preferences, setPreferences] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [language, setLanguage] = useState(user?.language || 'en');

  useEffect(() => {
    userService.getProfile().then((res) => setPreferences(res.data.user.preferences || {}));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await userService.updateProfile({ fullName, language });
      updateUser(res.data.user);
      i18n.changeLanguage(language);
      showToast('Profile updated', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleInterest = (i) => {
    setPreferences((p) => ({ ...p, interests: p.interests?.includes(i) ? p.interests.filter((x) => x !== i) : [...(p.interests || []), i] }));
  };

  const savePreferences = async () => {
    setSavingPrefs(true);
    try {
      await userService.updatePreferences(preferences);
      showToast('Preferences updated — future AI plans will use these', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <div className="container-page py-12">
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-xl font-bold text-brand-700">{initials(user?.fullName)}</div>
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">{user?.fullName}</h1>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="card space-y-4 p-6">
          <h2 className="mb-2 font-semibold text-slate-900">Account Details</h2>
          <div>
            <label className="label"><User className="mr-1 inline h-3.5 w-3.5" /> Full Name</label>
            <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <label className="label"><Mail className="mr-1 inline h-3.5 w-3.5" /> Email</label>
            <input className="input" value={user?.email} disabled />
          </div>
          <div>
            <label className="label"><Phone className="mr-1 inline h-3.5 w-3.5" /> Mobile</label>
            <input className="input" value={user?.mobile} disabled />
          </div>
          <div>
            <label className="label"><Globe className="mr-1 inline h-3.5 w-3.5" /> Preferred Language</label>
            <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </div>
          <button disabled={savingProfile} className="btn-primary w-full">{savingProfile ? 'Saving...' : 'Save Changes'}</button>

          <Link to="/emergency" className="flex items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-100">
            <ShieldAlert className="h-4 w-4" /> Manage Emergency Contacts
          </Link>
        </form>

        <div className="card space-y-5 p-6">
          <h2 className="font-semibold text-slate-900">Travel Preferences</h2>
          <p className="text-xs text-slate-500">These influence every itinerary the AI planner generates for you.</p>

          <div>
            <label className="label">Budget Style</label>
            <div className="flex gap-2">
              {BUDGET_STYLES.map((s) => (
                <button
                  key={s}
                  onClick={() => setPreferences((p) => ({ ...p, budgetStyle: s }))}
                  className={`flex-1 rounded-xl border py-2 text-sm font-medium capitalize transition ${preferences?.budgetStyle === s ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500'}`}
                >
                  {s.toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Interests</label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i}
                  onClick={() => toggleInterest(i)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition ${preferences?.interests?.includes(i) ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                >
                  {i.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Travel Style</label>
            <input className="input" placeholder="e.g. relaxed, packed, spontaneous" value={preferences?.travelStyle || ''} onChange={(e) => setPreferences((p) => ({ ...p, travelStyle: e.target.value }))} />
          </div>

          <button onClick={savePreferences} disabled={savingPrefs} className="btn-primary w-full">{savingPrefs ? 'Saving...' : 'Save Preferences'}</button>
        </div>
      </div>
    </div>
  );
}
