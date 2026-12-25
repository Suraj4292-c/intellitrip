import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Compass, UserPlus } from 'lucide-react';
import { authService } from '../../services/authService';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await authService.register(form);
      showToast('Account created! Verification codes sent to your email and mobile.', 'success');
      navigate('/verify', { state: { email: form.email, mobile: form.mobile } });
    } catch (err) {
      setError(err.message);
      if (err.details?.length) setError(err.details.map((d) => d.message).join(' '));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-md p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-glow">
            <Compass className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-bold text-slate-900">{t('auth.registerTitle')}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link to="/login" className="font-medium text-brand-600 hover:underline">
              {t('nav.login')}
            </Link>
          </p>
        </div>

        {error && <div className="mb-4 rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</div>}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label">{t('auth.fullName')}</label>
            <input required className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className="label">{t('auth.email')}</label>
            <input required type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">{t('auth.mobile')}</label>
            <input required placeholder="+919876543210" className="input" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{t('auth.password')}</label>
              <input required type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="label">{t('auth.confirmPassword')}</label>
              <input required type="password" className="input" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
            </div>
          </div>
          <p className="text-xs text-slate-400">Password must be 8+ characters with an uppercase letter and a number.</p>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? t('common.loading') : (<><UserPlus className="h-4 w-4" /> {t('auth.createAccount')}</>)}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
