/**
 * Adds the destination guides. Safe to run on every deployment: a guide that is
 * already in the database keeps the changes administrators made to it.
 */
const { PrismaClient } = require('@prisma/client');
const { CATEGORIES, DESTINATIONS } = require('./guides');
const { findPhoto } = require('./wikiPhoto');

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

/** Fills in missing photos. Without the network the site still works and shows its own artwork. */
async function addPhotos() {
  const missing = [];
  let failures = 0;
  const lookUp = async (title) => {
    if (failures >= 3) return null;
    try {
      const photo = await findPhoto(title);
      if (!photo) missing.push(title);
      return photo;
    } catch (err) {
      failures += 1;
      missing.push(`${title} (${err.message})`);
      return null;
    }
  };

  for (const { slug, wiki, places } of DESTINATIONS) {
    const destination = await prisma.destination.findUnique({ where: { slug }, include: { places: true } });
    if (!destination) continue;
    if (!destination.heroImageUrl) {
      const photo = await lookUp(wiki);
      if (photo) {
        await prisma.destination.update({
          where: { id: destination.id },
          data: { heroImageUrl: photo.url, imageCredit: photo.credit, imageSourceUrl: photo.sourceUrl },
        });
      }
    }
    for (const place of destination.places.filter((p) => !p.imageUrl)) {
      const article = places.find((p) => p.name === place.name)?.wiki;
      const photo = article && (await lookUp(article));
      if (photo) {
        await prisma.place.update({
          where: { id: place.id },
          data: { imageUrl: photo.url, imageCredit: photo.credit, imageSourceUrl: photo.sourceUrl },
        });
      }
    }
  }
  if (missing.length) console.warn(`No photo found for: ${missing.join('; ')}`);
}

addGuides()
  .then(addPhotos)
  .catch((err) => {
    console.error('Adding the guides failed:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
