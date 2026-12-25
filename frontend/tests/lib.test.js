import { describe, expect, test, vi } from 'vitest';
import { api, setToken } from '../src/lib/api';
import { addDays, dayCount, formatDateRange, formatInr } from '../src/lib/format';
import { partnersFor } from '../src/lib/partners';

describe('format', () => {
  test('uses Indian digit grouping', () => expect(formatInr(1250000)).toBe('₹12,50,000'));
  test('counts both the first and last day', () => {
    expect(dayCount('2027-01-08', '2027-01-08')).toBe(1);
    expect(dayCount('2027-01-08T00:00:00.000Z', '2027-01-11')).toBe(4);
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  });
  test('shows the year once when it is the same', () => {
    expect(formatDateRange('2027-01-08', '2027-01-11').match(/2027/g)).toHaveLength(1);
    expect(formatDateRange('2026-12-30', '2027-01-02')).toContain('2026');
  });
});

describe('booking links', () => {
  test('carry the search, safely encoded', () => {
    const [flights] = partnersFor('FLIGHT', { from: 'Pune', to: 'Goa & more', start: '2027-01-08', end: '' });
    expect(new URL(flights.href).searchParams.get('q')).toBe('Flights from Pune to Goa & more on 2027-01-08');
    const airbnb = partnersFor('HOTEL', { to: '../evil', start: '', end: '', guests: '2' }).find((p) => p.name === 'Airbnb');
    expect(airbnb.href).toContain('/s/..%2Fevil/homes?adults=2');
  });
});

describe('api', () => {
  const reply = (status, body) => vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status }));

  test('sends the session and leaves out empty filters', async () => {
    const fetch = reply(200, { data: { items: [] } });
    setToken('abc');
    await api.get('/places', { search: '', type: 'POPULAR' });
    expect(fetch.mock.calls[0][0]).toBe('/api/places?type=POPULAR');
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
  });
  test('turns a rejected form into messages by field', async () => {
    reply(400, { message: 'Enter a name', details: [{ path: 'name', message: 'Enter a name' }] });
    await expect(api.post('/x', {})).rejects.toMatchObject({ status: 400, fields: { name: 'Enter a name' } });
  });
  test('explains a lost connection', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('failed'));
    await expect(api.get('/x')).rejects.toMatchObject({ message: 'No connection. Check your internet and try again.' });
  });
});
