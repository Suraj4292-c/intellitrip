import { useTranslation } from 'react-i18next';
import { useTitle } from '../lib/hooks';

const SECTIONS = [
  ['What we keep', 'Your name, email, optional mobile number, and what you add: trips, bookings, expenses, saved places, preferences and emergency contacts. Your password is stored only in scrambled form.'],
  ['What we share', 'When you plan with AI, your trip request and travel preferences are sent to Google Gemini. Your name, email and phone number are not. Map images come from OpenStreetMap, which sees your IP address, as any website does.'],
  ['Your location', 'It is used only when you ask for hospitals and police stations near you. The search goes to OpenStreetMap\'s Overpass service, and we do not save it.'],
  ['Payments', 'If you buy Premium, Razorpay handles the payment. We never see your card or UPI details.'],
  ['On your device', 'We store your login and language in your browser. There are no advertising or tracking cookies.'],
  ['Deleting your data', 'You can delete your account from your profile at any time. Everything in it is removed straight away.'],
];

export default function Privacy() {
  const { t } = useTranslation();
  useTitle(t('Privacy Policy'));
  return (
    <div className="container-page max-w-3xl space-y-7 py-12">
      <h1 className="font-display text-3xl font-bold">{t('Privacy Policy')}</h1>
      {SECTIONS.map(([title, text]) => <section key={title}><h2 className="font-semibold">{t(title)}</h2><p className="mt-1 leading-relaxed text-slate-600">{t(text)}</p></section>)}
    </div>
  );
}
