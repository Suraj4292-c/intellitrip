jest.mock('../src/integrations/razorpay', () => ({ ...jest.requireActual('../src/integrations/razorpay'), createOrder: jest.fn() }));

const crypto = require('crypto');
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/utils/prisma');
const razorpay = require('../src/integrations/razorpay');
const { createClient, cleanUp } = require('./helpers/testUser');

afterAll(cleanUp);

const tier = async (client) => (await client.get('/auth/me')).body.data.user.plan.tier;
const sign = (orderId, paymentId) => crypto.createHmac('sha256', 'razorpay_test_secret').update(`${orderId}|${paymentId}`).digest('hex');

describe('buying Premium', () => {
  test('works only for the buyer, with a genuine signature', async () => {
    const [buyer, thief] = [await createClient(), await createClient()];
    const orderId = `order_${crypto.randomUUID()}`;
    razorpay.createOrder.mockResolvedValue({ id: orderId });
    expect((await buyer.post('/payments/premium/order')).body.data).toMatchObject({ orderId, amountInr: 499 });

    const genuine = { orderId, paymentId: 'pay_1', signature: sign(orderId, 'pay_1') };
    expect((await buyer.post('/payments/premium/confirm', { ...genuine, signature: 'a'.repeat(64) })).status).toBe(400);
    expect((await thief.post('/payments/premium/confirm', genuine)).status).toBe(404);
    expect(await tier(buyer)).toBe('FREE');

    expect((await buyer.post('/payments/premium/confirm', genuine)).status).toBe(200);
    expect(await tier(buyer)).toBe('PREMIUM');
    expect(await tier(thief)).toBe('FREE');
    expect((await buyer.post('/payments/premium/order')).status).toBe(400);
  });
});

describe('bookings', () => {
  test('can be saved, listed, cancelled and deleted by their owner only', async () => {
    const [owner, stranger] = [await createClient(), await createClient()];
    const created = await owner.post('/bookings', { category: 'TRAIN', title: 'Konkan Kanya', provider: 'IRCTC', reference: '1234567890', amountInr: 850, startDate: '2027-01-05' });
    expect(created.status).toBe(201);
    const { id } = created.body.data.booking;
    expect((await stranger.get('/bookings')).body.data.items).toHaveLength(0);
    expect((await stranger.delete(`/bookings/${id}`)).status).toBe(404);
    expect((await stranger.patch(`/bookings/${id}`, { status: 'CANCELLED' })).status).toBe(404);
    expect((await owner.patch(`/bookings/${id}`, { status: 'CANCELLED' })).body.data.booking.status).toBe('CANCELLED');
    expect((await owner.delete(`/bookings/${id}`)).status).toBe(200);

    const trip = (await owner.post('/trips', { title: 'T', startDate: '2027-01-05', endDate: '2027-01-07' })).body.data.trip;
    expect((await stranger.post('/bookings', { category: 'CAB', title: 'Cab', tripId: trip.id })).status).toBe(404);
  });
});

describe('administration', () => {
  test('is closed to travellers and to unverified listed addresses', async () => {
    const traveller = await createClient();
    const unverified = await createClient({ email: 'boss@example.com', isEmailVerified: false });
    expect((await traveller.get('/admin/analytics')).status).toBe(403);
    expect((await unverified.get('/admin/analytics')).status).toBe(403);
    await prisma.user.update({ where: { id: unverified.user.id }, data: { isEmailVerified: true } });
    expect((await unverified.get('/admin/analytics')).status).toBe(200);
  });

  test('can grant Premium, deactivate accounts and edit guides', async () => {
    const [admin, traveller] = [await createClient({ role: 'ADMIN' }), await createClient()];
    await admin.patch(`/admin/users/${traveller.user.id}`, { isPremium: true });
    expect(await tier(traveller)).toBe('PREMIUM');
    await admin.patch(`/admin/users/${traveller.user.id}`, { isActive: false });
    expect((await traveller.get('/auth/me')).status).toBe(401);
    expect((await admin.patch(`/admin/users/${admin.user.id}`, { isActive: false })).status).toBe(400);

    const guide = { name: 'Adminpur', slug: `adminpur-${Date.now()}`, description: 'A place for tests', latitude: 20, longitude: 75 };
    const { id } = (await admin.post('/admin/destinations', guide)).body.data.destination;
    const place = { destinationId: id, name: 'Lake', description: 'A small calm lake', type: 'POPULAR', latitude: 20, longitude: 75 };
    expect((await admin.post('/admin/places', place)).status).toBe(201);
    expect((await admin.post('/admin/places', { ...place, imageUrl: 'javascript:alert(1)' })).status).toBe(400);
    expect((await request(app).get(`/api/destinations/${guide.slug}`)).body.data.destination.places).toHaveLength(1);
    expect((await admin.delete(`/admin/destinations/${id}`)).status).toBe(200);
  });
});

test('preferences, emergency contacts and account deletion work', async () => {
  const client = await createClient();
  expect((await client.put('/users/preferences', { interests: ['food'], travelStyle: null })).status).toBe(200);
  const contact = await client.post('/emergency/contacts', { name: 'Ma', phone: '+91 98765 43210' });
  expect(contact.body.data.contact.phone).toBe('+919876543210');
  expect((await client.delete(`/emergency/contacts/${contact.body.data.contact.id}`)).status).toBe(200);
  expect((await client.delete('/users/me')).status).toBe(200);
  expect((await client.get('/auth/me')).status).toBe(401);
});

test('odd search input never breaks the public pages', async () => {
  for (const path of ['/destinations?search[]=a&page=-1', '/places?type=NOPE', '/destinations?limit=abc', '/places?destinationId=1']) {
    expect((await request(app).get(`/api${path}`)).status).toBeLessThan(500);
  }
});
