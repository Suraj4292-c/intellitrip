import { ApiError, api } from './api';

const loadScript = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => reject(new ApiError(0, 'The payment page could not open. Check your internet and try again.'));
    document.head.append(script);
  });

/** Opens Razorpay to buy Premium. Resolves with the updated account, or null if it was closed. */
export async function buyPremium(user) {
  const order = await api.post('/payments/premium/order');
  await loadScript();
  const paid = await new Promise((resolve) => {
    new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amountInr * 100,
      currency: 'INR',
      name: 'IntelliTrip',
      description: 'Premium',
      prefill: { name: user.fullName, email: user.email, contact: user.mobile || '' },
      theme: { color: '#0081d1' },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    }).open();
  });
  if (!paid) return null;
  const { user: updated } = await api.post('/payments/premium/confirm', {
    orderId: paid.razorpay_order_id,
    paymentId: paid.razorpay_payment_id,
    signature: paid.razorpay_signature,
  });
  return updated;
}
