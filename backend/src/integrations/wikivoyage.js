/** Travel guide articles from Wikivoyage (CC BY-SA 4.0). Needs no key. */
const axios = require('axios');
const { haversineKm } = require('./geo');

const API_URL = 'https://en.wikivoyage.org/w/api.php';
const NEARBY_KM = 100;
const MAX_ARTICLES = 5;

async function query(params) {
  const { data } = await axios.get(API_URL, {
    timeout: 8000,
    params: { action: 'query', format: 'json', formatversion: 2, ...params },
    headers: { 'User-Agent': 'travel-planner-web-app/2.0' },
  });
  return data.query?.pages || [];
}

const inIndia = ({ latitude, longitude }) => latitude > 6 && latitude < 37.5 && longitude > 68 && longitude < 97.5;

/**
 * Finds the articles about a destination and the area around it. `near` is where the
 * destination is, when we know; otherwise the best match in India decides.
 */
async function findArticles(name, near) {
  const pages = await query({ generator: 'search', gsrsearch: name, gsrlimit: 10, prop: 'coordinates|info', colimit: 50, inprop: 'url' });
  const located = pages
    .filter((p) => p.coordinates?.length)
    .sort((a, b) => a.index - b.index)
    .map((p) => ({ title: p.title, url: p.fullurl, latitude: p.coordinates[0].lat, longitude: p.coordinates[0].lon }));
  const centre = near || located.find(inIndia);
  if (!centre) return [];

  const chosen = located.filter((p) => haversineKm(centre, p) <= NEARBY_KM).slice(0, MAX_ARTICLES);
  // The API returns one full text per request.
  const articles = await Promise.all(
    chosen.map(async ({ title, url }) => {
      const [page] = await query({ prop: 'extracts', explaintext: 1, exsectionformat: 'wiki', titles: title });
      return { title, url, text: page?.extract || '' };
    })
  );
  return articles.filter((a) => a.text);
}

module.exports = { findArticles };
