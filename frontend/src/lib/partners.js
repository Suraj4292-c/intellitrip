/** Links that open real booking sites, filled in with the search where the site allows it. */
const url = (base, params) => `${base}?${new URLSearchParams(Object.entries(params).filter(([, v]) => v))}`;

export const CATEGORIES = [
  ['FLIGHT', 'Flights'],
  ['TRAIN', 'Trains'],
  ['HOTEL', 'Stays'],
  ['CAB', 'Cabs'],
  ['EXPERIENCE', 'Things to do'],
];

/** Which inputs each kind of search uses. */
export const SEARCH_FIELDS = {
  FLIGHT: ['from', 'to', 'start', 'end'],
  TRAIN: ['from', 'to', 'start'],
  HOTEL: ['to', 'start', 'end', 'guests'],
  CAB: ['from', 'to'],
  EXPERIENCE: ['to'],
};

const PARTNERS = {
  FLIGHT: ({ from, to, start, end }) => [
    ['Google Flights', url('https://www.google.com/travel/flights', { q: `Flights from ${from} to ${to}${start ? ` on ${start}` : ''}${end ? ` through ${end}` : ''}` }), true],
    ['MakeMyTrip', 'https://www.makemytrip.com/flights/', false],
    ['Skyscanner', 'https://www.skyscanner.co.in/', false],
  ],
  TRAIN: () => [
    ['IRCTC', 'https://www.irctc.co.in/nget/train-search', false],
    ['ixigo', 'https://www.ixigo.com/trains', false],
  ],
  HOTEL: ({ to, start, end, guests }) => [
    ['Booking.com', url('https://www.booking.com/searchresults.html', { ss: to, checkin: start, checkout: end, group_adults: guests, no_rooms: '1' }), true],
    ['Airbnb', url(`https://www.airbnb.co.in/s/${encodeURIComponent(to)}/homes`, { checkin: start, checkout: end, adults: guests }), true],
    ['Google Hotels', url('https://www.google.com/travel/search', { q: `Hotels in ${to}` }), true],
  ],
  CAB: ({ from, to }) => [
    ['Google Maps', url('https://www.google.com/maps/dir/', { api: '1', origin: from, destination: to, travelmode: 'driving' }), true],
    ['Uber', 'https://m.uber.com/', false],
    ['Ola', 'https://www.olacabs.com/', false],
  ],
  EXPERIENCE: ({ to }) => [
    ['GetYourGuide', url('https://www.getyourguide.com/s/', { q: to }), true],
    ['Viator', url('https://www.viator.com/searchResults/all', { text: to }), true],
  ],
};

/** [{ name, href, prefilled }] for one kind of booking. */
export const partnersFor = (category, search) => PARTNERS[category](search).map(([name, href, prefilled]) => ({ name, href, prefilled }));
