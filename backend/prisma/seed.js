/**
 * Adds the destination guides. Safe to run on every deployment: a guide that is
 * already in the database keeps the changes administrators made to it.
 */
const { PrismaClient } = require('@prisma/client');
const { CATEGORIES, DESTINATIONS } = require('./guides');
const { findPhotos } = require('./wikiPhoto');

const prisma = new PrismaClient();

async function addGuides() {
  const categoryIds = {};
  for (const [name, slug] of CATEGORIES) {
    const category = await prisma.placeCategory.upsert({ where: { slug }, update: {}, create: { name, slug } });
    categoryIds[slug] = category.id;
  }
  for (const { places, wiki, ...destination } of DESTINATIONS) {
    if (await prisma.destination.findUnique({ where: { slug: destination.slug } })) continue;
    await prisma.destination.create({
      data: {
        ...destination,
        places: {
          create: places.map(({ wiki: article, categories, ...place }) => ({
            ...place,
            categories: { create: categories.map((slug) => ({ categoryId: categoryIds[slug] })) },
          })),
        },
      },
    });
    console.log(`Added the ${destination.name} guide`);
  }
}

// An earlier deployment stored a locator map as the photo of one island.
const needsPhoto = (url) => !url || /\/Location_of_/.test(url);

/** Fills in missing photos. Without the network the site still works and shows its own artwork. */
async function addPhotos() {
  const wanted = [];
  for (const { slug, wiki, places } of DESTINATIONS) {
    const destination = await prisma.destination.findUnique({ where: { slug }, include: { places: true } });
    if (!destination) continue;
    if (needsPhoto(destination.heroImageUrl)) wanted.push({ article: wiki, model: 'destination', id: destination.id, field: 'heroImageUrl' });
    for (const place of destination.places.filter((p) => needsPhoto(p.imageUrl))) {
      const article = places.find((p) => p.name === place.name)?.wiki;
      if (article) wanted.push({ article, model: 'place', id: place.id, field: 'imageUrl' });
    }
  }
  if (!wanted.length) return;

  let photos;
  try {
    photos = await findPhotos(wanted.map((w) => w.article));
  } catch (err) {
    console.warn(`Photos were skipped this time: ${err.message}`);
    return;
  }
  for (const { article, model, id, field } of wanted) {
    const photo = photos.get(article);
    if (photo) await prisma[model].update({ where: { id }, data: { [field]: photo.url, imageCredit: photo.credit, imageSourceUrl: photo.sourceUrl } });
  }
  const missing = wanted.filter((w) => !photos.has(w.article)).map((w) => w.article);
  console.log(`Added ${wanted.length - missing.length} photos${missing.length ? `. No photo found for: ${missing.join('; ')}` : ''}`);
}

addGuides()
  .then(addPhotos)
  .catch((err) => {
    console.error('Adding the guides failed:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
