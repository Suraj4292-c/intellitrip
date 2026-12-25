/**
 * Development seed data for IntelliTrip.
 * Run with: npx prisma db seed  (or `npm run prisma:seed`)
 *
 * Populates: place categories, a handful of curated Indian destinations
 * with real-world coordinates and a mix of POPULAR / HIDDEN_GEM places
 * (used by the RAG retrieval service), a demo admin user and a demo
 * traveler user with preferences, so the app is usable immediately
 * after `npm install && npx prisma migrate dev && npx prisma db seed`.
 */
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Beaches', slug: 'beaches', icon: 'waves' },
  { name: 'Mountains', slug: 'mountains', icon: 'mountain' },
  { name: 'Adventure', slug: 'adventure', icon: 'compass' },
  { name: 'Nature', slug: 'nature', icon: 'leaf' },
  { name: 'Food', slug: 'food', icon: 'utensils' },
  { name: 'History', slug: 'history', icon: 'landmark' },
  { name: 'Shopping', slug: 'shopping', icon: 'shopping-bag' },
  { name: 'Family', slug: 'family', icon: 'users' },
  { name: 'Photography', slug: 'photography', icon: 'camera' },
  { name: 'Spiritual', slug: 'spiritual', icon: 'sparkles' },
  { name: 'Nightlife', slug: 'nightlife', icon: 'moon' },
  { name: 'Hidden Gems', slug: 'hidden-gems', icon: 'gem' },
];

const DESTINATIONS = [
  {
    name: 'Goa',
    slug: 'goa',
    state: 'Goa',
    description:
      'India\'s beach capital: golden coastlines, Portuguese heritage, buzzing nightlife and laid-back shacks side by side.',
    heroImageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200',
    latitude: 15.2993,
    longitude: 74.124,
    bestSeason: 'November to February',
    avgDailyBudgetInr: 3500,
    tags: ['beaches', 'nightlife', 'food'],
    isFeatured: true,
    places: [
      { name: 'Baga Beach', type: 'POPULAR', lat: 15.5553, lng: 73.7517, cost: 0, cats: ['beaches', 'nightlife'], desc: 'Iconic, lively beach lined with shacks, water sports and sunset parties.' },
      { name: 'Fort Aguada', type: 'POPULAR', lat: 15.4925, lng: 73.7738, cost: 100, cats: ['history', 'photography'], desc: '17th-century Portuguese fort overlooking the Arabian Sea with a working lighthouse.' },
      { name: 'Anjuna Flea Market', type: 'POPULAR', lat: 15.5738, lng: 73.7405, cost: 0, cats: ['shopping', 'food'], desc: 'Wednesday flea market with handicrafts, textiles and street food stalls.' },
      { name: 'Kakolem Beach', type: 'HIDDEN_GEM', lat: 15.0965, lng: 74.0193, cost: 0, cats: ['beaches', 'hidden-gems'], desc: 'A secluded, near-empty cove reachable by a short forest trail — locals call it Palm Beach.' },
      { name: 'Cotigao Wildlife Sanctuary', type: 'HIDDEN_GEM', lat: 14.9667, lng: 74.15, cost: 50, cats: ['nature', 'hidden-gems'], desc: 'Quiet forest reserve with a canopy walk, far from the coastal crowds.' },
      { name: 'Mango Hill View Point', type: 'HIDDEN_GEM', lat: 15.5951, lng: 73.7361, cost: 0, cats: ['photography', 'hidden-gems'], desc: 'Little-known sunset viewpoint above Vagator with panoramic coastline views.' },
    ],
  },
  {
    name: 'Manali',
    slug: 'manali',
    state: 'Himachal Pradesh',
    description:
      'Himalayan hill town of pine forests, snow-capped peaks, adventure sports and Old Manali\'s cafe culture.',
    heroImageUrl: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200',
    latitude: 32.2432,
    longitude: 77.1892,
    bestSeason: 'March to June, October to February for snow',
    avgDailyBudgetInr: 2800,
    tags: ['mountains', 'adventure'],
    isFeatured: true,
    places: [
      { name: 'Solang Valley', type: 'POPULAR', lat: 32.317, lng: 77.1569, cost: 500, cats: ['adventure', 'mountains'], desc: 'Paragliding, skiing and zorbing against a backdrop of snow peaks.' },
      { name: 'Hadimba Temple', type: 'POPULAR', lat: 32.2496, lng: 77.1738, cost: 0, cats: ['spiritual', 'history'], desc: 'Ancient wooden cave temple set inside a cedar forest.' },
      { name: 'Old Manali Cafes', type: 'POPULAR', lat: 32.2565, lng: 77.1738, cost: 400, cats: ['food', 'nightlife'], desc: 'Riverside lane of cafes and live-music bars popular with backpackers.' },
      { name: 'Jana Waterfall', type: 'HIDDEN_GEM', lat: 32.13, lng: 77.10, cost: 0, cats: ['nature', 'hidden-gems'], desc: 'Rarely-visited waterfall near a quiet village, an hour past the tourist circuit.' },
      { name: 'Shuru Village Trail', type: 'HIDDEN_GEM', lat: 32.29, lng: 77.15, cost: 0, cats: ['nature', 'hidden-gems'], desc: 'A short, uncrowded trek through apple orchards with valley views.' },
    ],
  },
  {
    name: 'Jaipur',
    slug: 'jaipur',
    state: 'Rajasthan',
    description:
      'The Pink City: majestic forts, royal palaces, bustling bazaars and some of India\'s richest Rajputana heritage.',
    heroImageUrl: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200',
    latitude: 26.9124,
    longitude: 75.7873,
    bestSeason: 'October to March',
    avgDailyBudgetInr: 2500,
    tags: ['history', 'shopping'],
    isFeatured: true,
    places: [
      { name: 'Amber Fort', type: 'POPULAR', lat: 26.9855, lng: 75.8513, cost: 200, cats: ['history', 'photography'], desc: 'Hilltop Rajput fort of mirrored halls and courtyards overlooking Maota Lake.' },
      { name: 'Hawa Mahal', type: 'POPULAR', lat: 26.9239, lng: 75.8267, cost: 50, cats: ['history', 'photography'], desc: 'Five-storey pink sandstone facade with 953 latticed windows.' },
      { name: 'Johari Bazaar', type: 'POPULAR', lat: 26.9186, lng: 75.8267, cost: 0, cats: ['shopping'], desc: 'Historic jewellery and textile market in the walled city.' },
      { name: 'Nahargarh Stepwell', type: 'HIDDEN_GEM', lat: 26.9373, lng: 75.8153, cost: 0, cats: ['history', 'hidden-gems'], desc: 'A restored stepwell below Nahargarh Fort, largely bypassed by tour groups.' },
      { name: 'Panna Meena Ka Kund', type: 'HIDDEN_GEM', lat: 26.9852, lng: 75.8497, cost: 0, cats: ['photography', 'hidden-gems'], desc: 'Symmetrical 16th-century stepwell near Amber, stunning at sunrise with few visitors.' },
    ],
  },
  {
    name: 'Munnar',
    slug: 'munnar',
    state: 'Kerala',
    description:
      'Rolling tea plantations, misty Western Ghats and cool climate make Munnar Kerala\'s signature hill station.',
    heroImageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200',
    latitude: 10.0889,
    longitude: 77.0595,
    bestSeason: 'September to March',
    avgDailyBudgetInr: 2600,
    tags: ['nature', 'mountains'],
    isFeatured: false,
    places: [
      { name: 'Tea Museum & Plantations', type: 'POPULAR', lat: 10.0833, lng: 77.0602, cost: 150, cats: ['nature', 'history'], desc: 'Working tea estate and museum tracing Munnar\'s colonial tea history.' },
      { name: 'Eravikulam National Park', type: 'POPULAR', lat: 10.1631, lng: 77.0508, cost: 125, cats: ['nature', 'adventure'], desc: 'Shola grasslands home to the endangered Nilgiri Tahr.' },
      { name: 'Kolukkumalai Sunrise Point', type: 'HIDDEN_GEM', lat: 10.1897, lng: 77.2214, cost: 0, cats: ['photography', 'hidden-gems'], desc: 'World\'s highest organic tea estate; a jeep-track sunrise few tourists attempt.' },
      { name: 'Lockhart Gap Viewpoint', type: 'HIDDEN_GEM', lat: 10.0952, lng: 77.0331, cost: 0, cats: ['nature', 'hidden-gems'], desc: 'Cloud-level viewpoint on the Munnar-Top Station road, usually empty on weekdays.' },
    ],
  },
  {
    name: 'Rishikesh',
    slug: 'rishikesh',
    state: 'Uttarakhand',
    description:
      'Yoga capital of the world on the banks of the Ganges, with white-water rafting and Himalayan foothill treks.',
    heroImageUrl: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1200',
    latitude: 30.0869,
    longitude: 78.2676,
    bestSeason: 'September to April',
    avgDailyBudgetInr: 2000,
    tags: ['spiritual', 'adventure'],
    isFeatured: true,
    places: [
      { name: 'Laxman Jhula & Ram Jhula', type: 'POPULAR', lat: 30.1246, lng: 78.3282, cost: 0, cats: ['spiritual', 'photography'], desc: 'Iconic suspension bridges over the Ganges lined with temples and ashrams.' },
      { name: 'Ganga Aarti at Triveni Ghat', type: 'POPULAR', lat: 30.0966, lng: 78.2957, cost: 0, cats: ['spiritual'], desc: 'Evening river ceremony with floating diyas and devotional chanting.' },
      { name: 'White-water Rafting (16km stretch)', type: 'POPULAR', lat: 30.1408, lng: 78.3339, cost: 700, cats: ['adventure'], desc: 'Grade II-III rapids on the Ganges, most-booked adventure activity in town.' },
      { name: 'Neer Garh Waterfall', type: 'HIDDEN_GEM', lat: 30.1341, lng: 78.3453, cost: 20, cats: ['nature', 'hidden-gems'], desc: 'A short forest hike above Laxman Jhula leading to a quiet multi-tier waterfall.' },
      { name: 'Kunjapuri Temple Sunrise', type: 'HIDDEN_GEM', lat: 30.1584, lng: 78.3167, cost: 0, cats: ['spiritual', 'hidden-gems'], desc: 'Hilltop temple with a 360-degree Himalayan sunrise view, reached before dawn.' },
    ],
  },
];

async function main() {
  console.log('Seeding IntelliTrip database...');

  // --- Categories ---
  const categoryBySlug = {};
  for (const cat of CATEGORIES) {
    const created = await prisma.placeCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, icon: cat.icon },
      create: cat,
    });
    categoryBySlug[cat.slug] = created;
  }
  console.log(`  ✔ ${CATEGORIES.length} place categories`);

  // --- Destinations & Places ---
  let placeCount = 0;
  for (const dest of DESTINATIONS) {
    const { places, ...destData } = dest;
    const destination = await prisma.destination.upsert({
      where: { slug: destData.slug },
      update: destData,
      create: destData,
    });

    for (const p of places) {
      const existing = await prisma.place.findFirst({
        where: { destinationId: destination.id, name: p.name },
      });
      const placeData = {
        destinationId: destination.id,
        name: p.name,
        description: p.desc,
        type: p.type,
        latitude: p.lat,
        longitude: p.lng,
        avgCostInr: p.cost,
        isVerified: true,
        rating: p.type === 'POPULAR' ? 4.2 + Math.random() * 0.6 : null,
        ratingSource: p.type === 'POPULAR' ? 'Curated Editorial' : null,
      };
      const place = existing
        ? await prisma.place.update({ where: { id: existing.id }, data: placeData })
        : await prisma.place.create({ data: placeData });

      for (const catSlug of p.cats) {
        const cat = categoryBySlug[catSlug];
        if (!cat) continue;
        await prisma.placeCategoryOnPlace.upsert({
          where: { placeId_categoryId: { placeId: place.id, categoryId: cat.id } },
          update: {},
          create: { placeId: place.id, categoryId: cat.id },
        });
      }
      placeCount += 1;
    }
  }
  console.log(`  ✔ ${DESTINATIONS.length} destinations, ${placeCount} places`);

  // --- Demo users ---
  const passwordHash = await bcrypt.hash('Passw0rd!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@intellitrip.dev' },
    update: {},
    create: {
      fullName: 'IntelliTrip Admin',
      email: 'admin@intellitrip.dev',
      mobile: '+919999900001',
      passwordHash,
      role: 'ADMIN',
      isEmailVerified: true,
      isMobileVerified: true,
    },
  });

  const traveler = await prisma.user.upsert({
    where: { email: 'demo@intellitrip.dev' },
    update: {},
    create: {
      fullName: 'Demo Traveler',
      email: 'demo@intellitrip.dev',
      mobile: '+919999900002',
      passwordHash,
      role: 'TRAVELER',
      isEmailVerified: true,
      isMobileVerified: true,
      preferences: {
        create: {
          budgetStyle: 'MODERATE',
          interests: ['beaches', 'adventure', 'food'],
          foodPreferences: ['local', 'vegetarian-friendly'],
          accommodationPrefs: ['hotel', 'homestay'],
          activityPrefs: ['hiking', 'water-sports'],
          travelStyle: 'balanced',
        },
      },
    },
  });

  await prisma.emergencyContact.upsert({
    where: { id: 'seed-emergency-contact-demo' },
    update: {},
    create: {
      id: 'seed-emergency-contact-demo',
      userId: traveler.id,
      name: 'Family Contact',
      relation: 'Parent',
      phone: '+919999900099',
      isPrimary: true,
    },
  }).catch(() => {}); // ignore if literal id upsert unsupported on first run

  console.log(`  ✔ demo users: admin@intellitrip.dev / demo@intellitrip.dev (password: Passw0rd!)`);
  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
