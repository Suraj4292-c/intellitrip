/** Finds the lead photos of Wikipedia articles, with the credit their licences ask for. */
const axios = require('axios');

const client = axios.create({ timeout: 20000, headers: { 'User-Agent': 'travel-guide-seed/2.0' } });
const BATCH = 25; // the API accepts 50 titles, but long file names make the address too long
const stripTags = (html) => (html || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

async function get(params, attempt = 1) {
  try {
    const { data } = await client.get('https://en.wikipedia.org/w/api.php', { params: { action: 'query', format: 'json', formatversion: 2, redirects: 1, ...params } });
    return data.query || {};
  } catch (err) {
    if (attempt >= 4) throw err;
    const seconds = Math.min(Number(err.response?.headers?.['retry-after']) || attempt * 5, 30);
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    return get(params, attempt + 1);
  }
}

/** The page for each title that was asked for, following the API's own renames and redirects. */
async function pagesByTitle(titles, params) {
  const found = new Map();
  for (let i = 0; i < titles.length; i += BATCH) {
    const batch = titles.slice(i, i + BATCH);
    const { pages = [], normalized = [], redirects = [] } = await get({ titles: batch.join('|'), ...params });
    const renames = new Map([...normalized, ...redirects].map((r) => [r.from, r.to]));
    for (const title of batch) {
      let name = title;
      for (let hops = 0; renames.has(name) && hops < 5; hops += 1) name = renames.get(name);
      const page = pages.find((p) => p.title === name);
      if (page) found.set(title, page);
    }
  }
  return found;
}

/** Takes article titles or "File:" names. Returns a Map from each to { url, credit, sourceUrl }, without those that have no free photo. */
async function findPhotos(titles) {
  const files = [...new Set(titles)].filter((t) => t.startsWith('File:'));
  const articles = await pagesByTitle([...new Set(titles)].filter((t) => !t.startsWith('File:')), { prop: 'pageimages', piprop: 'name', pilicense: 'free', pilimit: BATCH });
  const fileOf = new Map(files.map((name) => [name, name]));
  for (const [title, { pageimage }] of articles) {
    if (pageimage && !/\.(svg|png|gif)$/i.test(pageimage)) fileOf.set(title, `File:${pageimage.replace(/_/g, ' ')}`);
  }
  const details = await pagesByTitle([...new Set(fileOf.values())], { prop: 'imageinfo', iiprop: 'url|extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName', iiurlwidth: 1280 });

  const photos = new Map();
  for (const [title, file] of fileOf) {
    const info = details.get(file)?.imageinfo?.[0];
    if (!info) continue;
    const { Artist, LicenseShortName } = info.extmetadata || {};
    photos.set(title, {
      url: (info.thumburl || info.url).split('?')[0],
      credit: [stripTags(Artist?.value).slice(0, 120) || 'Unknown author', LicenseShortName?.value].filter(Boolean).join(', '),
      sourceUrl: info.descriptionurl,
    });
  }
  return photos;
}

module.exports = { findPhotos };
