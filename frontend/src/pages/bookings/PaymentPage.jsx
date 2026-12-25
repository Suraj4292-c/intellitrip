import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Smartphone, CheckCircle2, XCircle, Info, ShieldCheck } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { paymentService } from '../../services/bookingService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { formatInr } from '../../utils/format';

const UPI_APPS = [
  { key: 'gpay', label: 'Google Pay', emoji: '🟢' },
  { key: 'phonepe', label: 'PhonePe', emoji: '🟣' },
  { key: 'paytm', label: 'Paytm', emoji: '🔵' },
  { key: 'other', label: 'Other UPI App', emoji: '💳' },
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [selectedApp, setSelectedApp] = useState('gpay');
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | processing | success | failed
  const [initiating, setInitiating] = useState(false);

  useEffect(() => {
    bookingService.getById(id).then((res) => setBooking(res.data.booking)).catch((err) => showToast(err.message, 'error'));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const startPayment = async () => {
    setInitiating(true);
    try {
      const res = await paymentService.initiate({ bookingId: id, method: 'UPI', upiApp: selectedApp });
      setOrder(res.data);

      if (res.data.checkoutMode === 'razorpay') {
        const loaded = await loadRazorpayScript();
        if (!loaded) return showToast('Could not load Razorpay checkout script.', 'error');
        const rzp = new window.Razorpay({
          key: res.data.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: booking.totalAmountInr * 100,
          currency: 'INR',
          name: 'IntelliTrip',
          description: booking.items?.[0]?.name,
          order_id: res.data.order.orderId,
          method: { upi: true },
          handler: async (response) => {
            setStatus('processing');
            try {
              await paymentService.verify({
                paymentRecordId: res.data.payment.id,
                providerOrderId: response.razorpay_order_id,
                providerPaymentId: response.razorpay_payment_id,
                providerSignature: response.razorpay_signature,
              });
              setStatus('success');
            } catch (err) {
              setStatus('failed');
            }
          },
          prefill: { name: user?.fullName, email: user?.email, contact: user?.mobile },
          theme: { color: '#0081d1' },
        });
        rzp.open();
      } else {
        setStatus('mock-ready');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setInitiating(false);
    }
  };

  const simulateOutcome = async (outcome) => {
    setStatus('processing');
    try {
      await paymentService.mockComplete({ paymentRecordId: order.payment.id, outcome });
      setStatus(outcome === 'success' ? 'success' : 'failed');
    } catch (err) {
      showToast(err.message, 'error');
      setStatus('mock-ready');
    }
  };

  if (!booking) return null;

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-md p-8">
        {status === 'success' ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-500" />
            <h2 className="font-display text-xl font-bold text-slate-900">Booking Confirmed!</h2>
            <p className="mt-1 text-sm text-slate-500">{order?.order?.provider === 'mock' ? 'This was a simulated Development Mode payment — no real money was charged.' : 'Your payment was successful.'}</p>
            <button onClick={() => navigate('/bookings')} className="btn-primary mt-6 w-full">View My Bookings</button>
          </div>
        ) : status === 'failed' ? (
          <div className="text-center">
            <XCircle className="mx-auto mb-4 h-14 w-14 text-rose-500" />
            <h2 className="font-display text-xl font-bold text-slate-900">Payment Failed</h2>
            <p className="mt-1 text-sm text-slate-500">Please try again or choose a different payment method.</p>
            <button onClick={() => { setStatus('idle'); setOrder(null); }} className="btn-primary mt-6 w-full">Try Again</button>
          </div>
        ) : (
          <>
            <div className="mb-6 text-center">
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-glow">
                <Smartphone className="h-6 w-6" />
              </span>
              <h2 className="font-display text-xl font-bold text-slate-900">Pay via UPI</h2>
              <p className="mt-1 text-sm text-slate-500">{booking.items?.[0]?.name}</p>
              <p className="mt-2 font-display text-3xl font-bold text-brand-700">{formatInr(booking.totalAmountInr)}</p>
            </div>

            {status === 'mock-ready' ? (
              <div>
                <div className="badge-dev mb-4 w-full justify-center py-2"><Info className="h-3.5 w-3.5" /> Development Mode: no real payment gateway configured — simulate an outcome below</div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => simulateOutcome('success')} className="btn-primary">Simulate Success</button>
                  <button onClick={() => simulateOutcome('failure')} className="btn-secondary !text-rose-600 !border-rose-200">Simulate Failure</button>
                </div>
              </div>
            ) : status === 'processing' ? (
              <div className="py-6 text-center text-sm text-slate-500">Verifying payment...</div>
            ) : (
              <>
                <div className="mb-6 grid grid-cols-2 gap-3">
                  {UPI_APPS.map((app) => (
                    <button
                      key={app.key}
                      onClick={() => setSelectedApp(app.key)}
                      className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${selectedApp === app.key ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}
                    >
                      <span>{app.emoji}</span> {app.label}
                    </button>
                  ))}
                </div>
                <button onClick={startPayment} disabled={initiating} className="btn-sunset w-full">
                  {initiating ? 'Preparing checkout...' : `Pay ${formatInr(booking.totalAmountInr)}`}
                </button>
                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> Secured checkout powered by Razorpay
                </p>
              </>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
