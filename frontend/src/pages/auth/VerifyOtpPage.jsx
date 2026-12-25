import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Smartphone, ShieldCheck, Info } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const { showToast } = useToast();

  const { email, mobile } = location.state || {};
  const [step, setStep] = useState('email'); // 'email' -> 'mobile' -> done
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastToken, setLastToken] = useState(null);

  if (!email || !mobile) {
    return (
      <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <Info className="h-8 w-8 text-slate-300" />
        <p className="text-slate-500">No pending verification found. Please register first.</p>
      </div>
    );
  }

  const destination = step === 'email' ? email : mobile;
  const channel = step === 'email' ? 'EMAIL' : 'MOBILE';

  const onVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.verifyOtp({ destination, channel, code });
      if (res.data.accessToken) setLastToken(res.data.accessToken);
      setCode('');
      if (step === 'email') {
        showToast('Email verified!', 'success');
        setStep('mobile');
      } else {
        showToast('Mobile verified! You are all set.', 'success');
        const token = res.data.accessToken || lastToken;
        if (token) {
          loginWithToken(token, res.data.user);
          navigate('/planner');
        } else {
          navigate('/login');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    try {
      if (step === 'email') await authService.sendEmailOtp(email, 'REGISTRATION');
      else await authService.sendMobileOtp(mobile, 'REGISTRATION');
      showToast('A new code has been sent (check server console in development mode).', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-glow">
          {step === 'email' ? <Mail className="h-6 w-6" /> : <Smartphone className="h-6 w-6" />}
        </span>
        <h1 className="font-display text-xl font-bold text-slate-900">
          {step === 'email' ? 'Verify your email' : 'Verify your mobile number'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          We sent a 6-digit code to <span className="font-medium text-slate-700">{destination}</span>
        </p>

        <div className="badge-dev mx-auto mt-3 inline-flex">
          <Info className="h-3 w-3" /> Development Mode: check the backend server console/logs for the code
        </div>

        {error && <div className="mt-4 rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</div>}

        <form onSubmit={onVerify} className="mt-6 space-y-4">
          <input
            required
            maxLength={6}
            inputMode="numeric"
            placeholder="••••••"
            className="input text-center text-2xl tracking-[0.5em]"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          />
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Verifying...' : (<><ShieldCheck className="h-4 w-4" /> Verify</>)}
          </button>
        </form>

        <button onClick={resend} className="mt-4 text-sm text-brand-600 hover:underline">
          Resend code
        </button>

        <div className="mt-6 flex items-center justify-center gap-2">
          <span className={`h-1.5 w-8 rounded-full ${step === 'email' ? 'bg-brand-600' : 'bg-brand-200'}`} />
          <span className={`h-1.5 w-8 rounded-full ${step === 'mobile' ? 'bg-brand-600' : 'bg-slate-200'}`} />
        </div>
      </motion.div>
    </div>
  );
}
