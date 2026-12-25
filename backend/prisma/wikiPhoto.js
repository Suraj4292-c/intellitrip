/** Finds an article's lead photo on Wikipedia, with the credit its licence asks for. */
const axios = require('axios');

const client = axios.create({ timeout: 15000, headers: { 'User-Agent': 'travel-guide-seed/2.0' } });
const stripTags = (html) => (html || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const firstPage = (data) => Object.values(data.query?.pages || {})[0];

async function findPhoto(title) {
  const query = (params) => client.get('https://en.wikipedia.org/w/api.php', { params: { action: 'query', format: 'json', redirects: 1, ...params } });

  const article = firstPage((await query({ titles: title, prop: 'pageimages', piprop: 'name', pilicense: 'free' })).data);
  if (!article?.pageimage || /\.svg$/i.test(article.pageimage)) return null;

  const file = firstPage(
    (await query({ titles: `File:${article.pageimage}`, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: 1280 })).data
  );
  const info = file?.imageinfo?.[0];
  if (!info) return null;
  const { Artist, LicenseShortName } = info.extmetadata || {};
  return {
    url: info.thumburl || info.url,
    credit: [stripTags(Artist?.value).slice(0, 120) || 'Unknown author', LicenseShortName?.value].filter(Boolean).join(', '),
    sourceUrl: info.descriptionurl,
  };
}

module.exports = { findPhoto };
