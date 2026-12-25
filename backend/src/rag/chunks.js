/** Cuts travel guide articles into passages small enough to be about one thing. */
const MAX_CHARS = 1000;
const MAX_PER_ARTICLE = 14; // keeps a new destination within the free embedding quota

// The sections that help most in planning a day come first when an article is too long to keep whole.
const SECTIONS = ['See', 'Do', 'Understand', 'Get around', 'Eat', 'Get in', 'Climate', 'Stay safe', 'Buy', 'Drink', 'Sleep'];
const rank = (section) => (SECTIONS.includes(section) ? SECTIONS.indexOf(section) : SECTIONS.length);

/** Splits an article at its main headings: "== See ==". Deeper headings stay in the text as plain lines. */
function sections(text) {
  const parts = text.split(/^==([^=].*?)==\s*$/m);
  const found = [{ name: 'Understand', body: parts[0] }];
  for (let i = 1; i < parts.length; i += 2) found.push({ name: parts[i].trim(), body: parts[i + 1] });
  return found.map(({ name, body }) => ({ name, body: body.replace(/^=+\s*(.*?)\s*=+\s*$/gm, '$1:') }));
}

function passages(body) {
  const lines = body.split('\n').map((l) => l.trim()).filter(Boolean);
  const pieces = lines.flatMap((l) => l.match(new RegExp(`.{1,${MAX_CHARS}}(?:\\s|$)|.{1,${MAX_CHARS}}`, 'g')).map((p) => p.trim()));
  const out = [];
  for (const piece of pieces) {
    const last = out[out.length - 1];
    if (last && last.length + piece.length < MAX_CHARS) out[out.length - 1] = `${last}\n${piece}`;
    else out.push(piece);
  }
  return out.filter((p) => p.length > 60);
}

function chunkArticle({ title, url, text }) {
  return sections(text)
    .flatMap(({ name, body }) => passages(body).map((content) => ({ title: `${title}, ${name}`, content, url, order: rank(name) })))
    .sort((a, b) => a.order - b.order)
    .slice(0, MAX_PER_ARTICLE)
    .map(({ order, ...chunk }) => chunk);
}

/** A place from our own guide, as one passage. */
function chunkPlace(place) {
  const categories = place.categories.join(', ');
  return {
    title: place.name,
    content: `${place.description}${categories ? ` Good for: ${categories}.` : ''}${place.type === 'hidden_gem' ? ' A quiet, less visited place.' : ''}`,
    placeId: place.id,
  };
}

module.exports = { chunkArticle, chunkPlace };
