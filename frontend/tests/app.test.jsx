import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';
import App from '../src/App';
import { ToastProvider } from '../src/components/Toast';
import { AuthProvider } from '../src/lib/auth';
import i18n from '../src/lib/i18n';

const user = (plan) => ({ id: 'u', fullName: 'Asha Rao', email: 'a@example.com', isEmailVerified: true, language: 'en', role: 'TRAVELER', plan });
const FREE = { tier: 'FREE', aiPerDay: 5, maxTripDays: 7 };
const PREMIUM = { tier: 'PREMIUM', aiPerDay: null, maxTripDays: 21 };

/** Answers API calls by path; anything else gets an empty list. */
function serve(routes) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const [status, data] = routes[url.split('?')[0].replace('/api', '')] || [200, { items: [] }];
    return new Response(JSON.stringify(status < 400 ? { data } : data), { status });
  });
}
const open = (path) =>
  render(<MemoryRouter initialEntries={[path]}><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></MemoryRouter>);

beforeEach(() => i18n.changeLanguage('en'));

test('private pages ask visitors to log in, then return to where they were going', async () => {
  serve({ '/auth/login': [200, { user: user(FREE), accessToken: 't' }] });
  open('/planner?destination=Hampi');
  fireEvent.change(await screen.findByLabelText('Email or mobile number'), { target: { value: 'a@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Passw0rd1' } });
  fireEvent.click(screen.getByRole('main').querySelector('button[type=submit]'));
  expect(await screen.findByLabelText('Destination')).toHaveValue('Hampi');
});

test('a failed login says why', async () => {
  serve({ '/auth/login': [401, { message: 'That email or mobile number and password do not match.' }] });
  open('/login');
  fireEvent.click((await screen.findByRole('main')).querySelector('button[type=submit]') || (await screen.findAllByRole('button', { name: 'Log In' }))[0]);
  expect(await screen.findByRole('alert')).toHaveTextContent('do not match');
});

test('the planner stops Free accounts at 7 days and lets Premium go on', async () => {
  const path = '/planner?destination=Goa&startDate=2027-01-01&endDate=2027-01-10';
  localStorage.setItem('intellitrip_token', 't');
  serve({ '/auth/me': [200, { user: user(FREE) }] });
  const { unmount } = open(path);
  expect(await screen.findByRole('button', { name: 'Generate My Trip' })).toBeDisabled();
  unmount();
  serve({ '/auth/me': [200, { user: user(PREMIUM) }] });
  open(path);
  expect(await screen.findByRole('button', { name: 'Generate My Trip' })).toBeEnabled();
  expect(screen.getByText(/You have Premium/)).toBeInTheDocument();
});

test('the admin area is hidden from travellers', async () => {
  localStorage.setItem('intellitrip_token', 't');
  serve({ '/auth/me': [200, { user: user(FREE) }] });
  open('/admin');
  expect(await screen.findByText('Looks like you\'re off the map')).toBeInTheDocument();
});

test('the interface changes language', async () => {
  serve({});
  open('/emergency');
  fireEvent.click(await screen.findByLabelText('Language'));
  fireEvent.click(await screen.findByRole('button', { name: 'मराठी' }));
  expect(await screen.findByRole('heading', { name: 'आपत्काल आणि सुरक्षा' })).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('mr');
});
