import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BookingList from '../components/BookingList';
import { Button, PageHeader } from '../components/ui';
import { useTitle } from '../lib/hooks';

export default function Bookings() {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);
  useTitle(t('Bookings'));
  return (
    <div className="container-page py-12">
      <PageHeader
        title={t('Bookings')}
        action={(
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setAdding(true)}><Plus aria-hidden className="h-4 w-4" /> {t('Save a booking')}</Button>
            <Link to="/bookings/search" className="btn-primary"><Search aria-hidden className="h-4 w-4" /> {t('New Booking')}</Link>
          </div>
        )}
      >
        {t('Flights, trains, hotels, cabs and experiences you\'ve booked.')}
      </PageHeader>
      <BookingList adding={adding} setAdding={setAdding} />
    </div>
  );
}
