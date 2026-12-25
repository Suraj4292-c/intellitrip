/**
 * The destination guides. `wiki` is the English Wikipedia article whose photo is
 * used, or a Wikimedia Commons file where the article has no suitable photo.
 * Costs are approximate rupees per person and change over time.
 */
const CATEGORIES = [
  ['Beaches', 'beaches'],
  ['Mountains', 'mountains'],
  ['Adventure', 'adventure'],
  ['Nature', 'nature'],
  ['Food', 'food'],
  ['History', 'history'],
  ['Shopping', 'shopping'],
  ['Family', 'family'],
  ['Photography', 'photography'],
  ['Spiritual', 'spiritual'],
  ['Nightlife', 'nightlife'],
];

const popular = (name, wiki, latitude, longitude, avgCostInr, categories, description) =>
  ({ type: 'POPULAR', name, wiki, latitude, longitude, avgCostInr, categories, description });
const gem = (...args) => ({ ...popular(...args), type: 'HIDDEN_GEM' });

const DESTINATIONS = [
  {
    name: 'Goa', slug: 'goa', state: 'Goa', wiki: 'Palolem Beach', latitude: 15.4909, longitude: 73.8278,
    description: 'Long beaches, Portuguese-era churches and forts, and seafood shacks that stay open late.',
    bestSeason: 'November to February', avgDailyBudgetInr: 3500, tags: ['beaches', 'nightlife', 'food'], isFeatured: true,
    places: [
      popular('Baga Beach', 'File:India - Goa - 010 - Touristy Baga Beach.jpg', 15.5553, 73.7517, 0, ['beaches', 'nightlife'], 'A lively stretch of sand with shacks, water sports and late music.'),
      popular('Fort Aguada', 'Fort Aguada', 15.4925, 73.7738, 50, ['history', 'photography'], 'A 17th-century Portuguese fort and lighthouse above the Arabian Sea.'),
      popular('Basilica of Bom Jesus', 'Basilica of Bom Jesus', 15.5009, 73.9116, 0, ['history', 'spiritual'], 'The Old Goa church that holds the remains of St Francis Xavier.'),
      popular('Anjuna Flea Market', 'Anjuna', 15.5738, 73.7405, 0, ['shopping', 'food'], 'Wednesday market of clothes, crafts and snacks. Runs in the dry season.'),
      popular('Palolem Beach', 'Palolem Beach', 15.01, 74.0232, 0, ['beaches', 'family'], 'A calm, curved bay in the south, good for swimming and kayaking.'),
      gem('Divar Island', 'File:The Church of Our Lady of Compassion is located in the village of Piedade; in Divar island.jpg', 15.5244, 73.9022, 0, ['nature', 'history', 'photography'], 'A quiet river island of old villas and paddy fields, reached by a free ferry from Old Goa.'),
      gem('Cotigao Wildlife Sanctuary', 'Cotigao Wildlife Sanctuary', 14.98, 74.2, 50, ['nature', 'family'], 'Tall forest with walking trails and a treetop watchtower, far from the coast crowds.'),
      gem('Chorao Island', 'File:Mangroves in Sali Ali Bird Sanctuary.jpg', 15.54, 73.87, 100, ['nature', 'photography'], 'Mangrove waterways and the Salim Ali Bird Sanctuary, best early in the morning.'),
    ],
  },
  {
    name: 'Manali', slug: 'manali', state: 'Himachal Pradesh', wiki: 'Manali, Himachal Pradesh', latitude: 32.2432, longitude: 77.1892,
    description: 'A Himalayan town of cedar forest and river valleys, with snow within reach for much of the year.',
    bestSeason: 'March to June, and December to February for snow', avgDailyBudgetInr: 2800, tags: ['mountains', 'adventure'], isFeatured: true,
    places: [
      popular('Solang Valley', 'Solang Valley', 32.3166, 77.1573, 500, ['adventure', 'mountains'], 'Paragliding in summer and skiing in winter, below snow peaks.'),
      popular('Hidimba Devi Temple', 'Hidimba Devi Temple', 32.2483, 77.1809, 0, ['spiritual', 'history'], 'A 16th-century wooden temple with a tiered roof, set among cedars.'),
      popular('Old Manali', 'Manali, Himachal Pradesh', 32.2555, 77.1755, 400, ['food', 'nightlife'], 'A riverside lane of cafes and small guesthouses above the main town.'),
      popular('Rohtang Pass', 'Rohtang Pass', 32.3716, 77.2466, 600, ['mountains', 'photography'], 'A high pass at 3,980 metres. Needs a permit and closes in winter.'),
      gem('Naggar Castle', 'Naggar', 32.1118, 77.1657, 50, ['history', 'photography'], 'A timber and stone castle with wide views over the Kullu valley.'),
      gem('Jogini Falls', 'File:Prateekjain7792, Jogini Waterfall near Manali.jpg', 32.272, 77.189, 0, ['nature', 'adventure'], 'A waterfall at the end of an easy forest walk from Vashisht village.'),
      gem('Sethan Village', null, 32.2374, 77.2246, 0, ['mountains', 'nature'], 'A small village high above Manali, known for quiet snow and stargazing.'),
    ],
  },
  {
    name: 'Jaipur', slug: 'jaipur', state: 'Rajasthan', wiki: 'Jaipur', latitude: 26.9124, longitude: 75.7873,
    description: 'The walled Pink City, ringed by hill forts and packed with bazaars for block prints and jewellery.',
    bestSeason: 'October to March', avgDailyBudgetInr: 2500, tags: ['history', 'shopping'], isFeatured: true,
    places: [
      popular('Amber Fort', 'Amber Fort', 26.9855, 75.8513, 200, ['history', 'photography'], 'A hilltop fort of mirrored halls and courtyards above Maota Lake.'),
      popular('Hawa Mahal', 'Hawa Mahal', 26.9239, 75.8267, 50, ['history', 'photography'], 'The five-storey pink facade with 953 small windows.'),
      popular('City Palace', 'City Palace, Jaipur', 26.9258, 75.8237, 300, ['history', 'family'], 'Courtyards, painted gateways and a museum, part of it still a royal home.'),
      popular('Jantar Mantar', 'Jantar Mantar, Jaipur', 26.9248, 75.8246, 50, ['history', 'family'], 'An 18th-century observatory with the world\'s largest stone sundial.'),
      popular('Johari Bazaar', 'File:Johari Bazar.jpg', 26.9186, 75.8267, 0, ['shopping', 'food'], 'The old city\'s jewellery and textile street, with famous sweet shops.'),
      gem('Panna Meena ka Kund', 'Panna Meena ka Kund', 26.989, 75.8525, 0, ['history', 'photography'], 'A symmetrical stepwell near Amber, quietest just after sunrise.'),
      gem('Nahargarh Fort at sunset', 'Nahargarh Fort', 26.9373, 75.8155, 50, ['history', 'photography'], 'The ridge fort where the whole city lights up below you.'),
      gem('Galtaji', 'Galtaji', 26.9166, 75.8573, 0, ['spiritual', 'nature'], 'Temples and spring-fed pools in a narrow gorge east of the city.'),
    ],
  },
  {
    name: 'Munnar', slug: 'munnar', state: 'Kerala', wiki: 'Munnar', latitude: 10.0889, longitude: 77.0595,
    description: 'Tea hills and cool mist in the Western Ghats, with national parks close to town.',
    bestSeason: 'September to March', avgDailyBudgetInr: 2600, tags: ['nature', 'mountains'], isFeatured: false,
    places: [
      popular('Tea Museum', 'File:Munnar Tea Museum or Kanan Devan Tea plantation building in Munnar 02.jpg', 10.0945, 77.0503, 150, ['history', 'family'], 'How tea is grown and processed, with a tasting at the end.'),
      popular('Eravikulam National Park', 'Eravikulam National Park', 10.15, 77.06, 200, ['nature', 'mountains'], 'High grassland where Nilgiri tahr graze near the path. Closes for calving, usually February and March.'),
      popular('Mattupetty Dam', 'Mattupetty Dam', 10.1063, 77.1239, 100, ['nature', 'family'], 'A lake among tea slopes, with short boat rides.'),
      popular('Top Station', 'File:Munnar Top station.jpg', 10.1237, 77.2457, 50, ['mountains', 'photography'], 'A viewpoint on the Tamil Nadu border, often above the clouds.'),
      gem('Kolukkumalai', 'Kolukkumalai', 10.0746, 77.2214, 500, ['mountains', 'photography'], 'One of the highest tea estates in the world. The sunrise needs an early jeep ride.'),
      gem('Lakkam Waterfalls', 'File:Lakkam Waterfalls IMG 20260627 112743225.jpg', 10.2167, 77.1167, 50, ['nature'], 'A cool forest waterfall on the road to Marayoor.'),
    ],
  },
  {
    name: 'Rishikesh', slug: 'rishikesh', state: 'Uttarakhand', wiki: 'Rishikesh', latitude: 30.1087, longitude: 78.2945,
    description: 'A riverside town of ashrams and evening prayers where the Ganga leaves the mountains.',
    bestSeason: 'September to April', avgDailyBudgetInr: 2000, tags: ['spiritual', 'adventure'], isFeatured: true,
    places: [
      popular('Ram Jhula', 'Ram Jhula', 30.1232, 78.3143, 0, ['spiritual', 'photography'], 'The long footbridge between the ashrams on both banks of the Ganga.'),
      popular('Triveni Ghat evening aarti', 'Triveni Ghat', 30.1034, 78.2996, 0, ['spiritual'], 'Lamps, bells and chanting at the river every evening around sunset.'),
      popular('Ganga rafting from Shivpuri', 'File:Rafting in Rishikesh.jpg', 30.1363, 78.3886, 1000, ['adventure'], 'About 16 km of rapids back to town. Closed during the monsoon.'),
      popular('Beatles Ashram', 'File:Beatles Ashram 01.jpg', 30.1124, 78.3129, 150, ['history', 'photography'], 'The overgrown ashram where the Beatles stayed in 1968, now full of murals.'),
      gem('Neer Garh Waterfall', 'File:Neer Garh Waterfall.jpg', 30.1421, 78.3385, 50, ['nature', 'adventure'], 'A short uphill walk to clear pools a few kilometres past Tapovan.'),
      gem('Kunjapuri Temple sunrise', 'File:Kunjapuri Temple, Rishikesh, Uttarakhand, India (15110748073).jpg', 30.1766, 78.3079, 0, ['spiritual', 'mountains'], 'A hilltop temple with the Himalaya on the horizon at dawn.'),
      gem('Vashishta Gufa', null, 30.1449, 78.4376, 0, ['spiritual', 'nature'], 'A meditation cave beside a white-sand bend in the river.'),
    ],
  },
  {
    name: 'Udaipur', slug: 'udaipur', state: 'Rajasthan', wiki: 'Lake Pichola', latitude: 24.5854, longitude: 73.7125,
    description: 'White palaces around still lakes, with the Aravalli hills behind them.',
    bestSeason: 'October to March', avgDailyBudgetInr: 2800, tags: ['history', 'photography'], isFeatured: true,
    places: [
      popular('City Palace', 'City Palace, Udaipur', 24.5764, 73.6835, 300, ['history', 'photography'], 'A long run of palaces built over four centuries on the lake\'s edge.'),
      popular('Lake Pichola boat ride', 'Lake Pichola', 24.572, 73.679, 500, ['nature', 'family'], 'Boats pass the island palaces. Late afternoon has the best light.'),
      popular('Jagdish Temple', 'Jagdish Temple, Udaipur', 24.5796, 73.6839, 0, ['spiritual', 'history'], 'A carved 17th-century temple in the middle of the old town.'),
      popular('Saheliyon-ki-Bari', 'Saheliyon-ki-Bari', 24.603, 73.686, 50, ['family', 'nature'], 'A garden of fountains, lotus pools and marble elephants.'),
      gem('Badi Lake', 'File:WPC-Badi-Lake.jpg', 24.6163, 73.6267, 0, ['nature', 'photography'], 'A quiet lake outside the city, with a short climb to a ridge viewpoint.'),
      gem('Ahar Cenotaphs', 'Ahar Cenotaphs', 24.5857, 73.7193, 0, ['history'], 'More than 250 white marble memorials to the rulers of Mewar.'),
    ],
  },
  {
    name: 'Varanasi', slug: 'varanasi', state: 'Uttar Pradesh', wiki: 'File:Varanasi 2010 Ahilyabai Ghat.jpg', latitude: 25.3176, longitude: 82.9739,
    description: 'One of the oldest living cities, where narrow lanes open onto the ghats of the Ganga.',
    bestSeason: 'October to March', avgDailyBudgetInr: 2000, tags: ['spiritual', 'food'], isFeatured: true,
    places: [
      popular('Dashashwamedh Ghat aarti', 'Dashashwamedh Ghat', 25.3069, 83.0104, 0, ['spiritual', 'photography'], 'The evening fire ceremony. Come an hour early, or watch from a boat.'),
      popular('Kashi Vishwanath Temple', 'Kashi Vishwanath Temple', 25.3109, 83.0107, 0, ['spiritual', 'history'], 'The city\'s most important Shiva temple. Phones are not allowed inside.'),
      popular('Sarnath', 'Sarnath', 25.3811, 83.0214, 50, ['history', 'spiritual'], 'Where the Buddha first taught, with stupas and a fine museum.'),
      popular('Sunrise boat on the Ganga', 'Ghats in Varanasi', 25.2899, 83.0065, 300, ['photography', 'family'], 'Row past the ghats from Assi as the city wakes up.'),
      gem('Banarasi weavers of Sarai Mohana', 'Banarasi sari', 25.3372, 83.0366, 0, ['shopping', 'history'], 'A weaving quarter where silk saris are still made on handlooms.'),
      gem('Ramnagar Fort', 'Ramnagar Fort', 25.2694, 83.0282, 50, ['history'], 'A sandstone fort across the river with a wonderfully odd royal museum.'),
      gem('Kachori Gali breakfast', null, 25.3108, 83.0122, 100, ['food'], 'An old-city lane for hot kachori sabzi and jalebi in the morning.'),
    ],
  },
  {
    name: 'Hampi', slug: 'hampi', state: 'Karnataka', wiki: 'Hampi', latitude: 15.335, longitude: 76.46,
    description: 'The ruins of the Vijayanagara capital, spread among giant boulders and banana fields.',
    bestSeason: 'October to February', avgDailyBudgetInr: 1800, tags: ['history', 'photography'], isFeatured: false,
    places: [
      popular('Virupaksha Temple', 'Virupaksha Temple, Hampi', 15.3351, 76.4586, 0, ['spiritual', 'history'], 'A tall-towered temple still in daily use after many centuries.'),
      popular('Vittala Temple', 'File:Hampi Garuda stone chariot.jpg', 15.3421, 76.4756, 50, ['history', 'photography'], 'Home of the stone chariot and the hall of musical pillars.'),
      popular('Lotus Mahal and Elephant Stables', 'File:Hampi - Lotus Mahal.jpg', 15.3203, 76.4702, 50, ['history'], 'Elegant arches and domed stables in the royal enclosure.'),
      popular('Matanga Hill', 'Matanga Hill', 15.3328, 76.4683, 0, ['adventure', 'photography'], 'A short, steep climb for sunrise over the whole valley.'),
      gem('Sanapur Lake', 'File:Sanapur Lake.jpg', 15.3577, 76.4256, 300, ['nature', 'adventure'], 'Coracle rides on a reservoir between boulder hills.'),
      gem('Anegundi', 'Anegundi', 15.3503, 76.4917, 0, ['history', 'nature'], 'An older village across the river, with craft workshops and few visitors.'),
    ],
  },
  {
    name: 'Leh', slug: 'leh', state: 'Ladakh', wiki: 'Leh', latitude: 34.1526, longitude: 77.5771,
    description: 'High desert, Buddhist monasteries and very clear skies at 3,500 metres. Rest for two days on arrival.',
    bestSeason: 'May to September', avgDailyBudgetInr: 3500, tags: ['mountains', 'adventure'], isFeatured: true,
    places: [
      popular('Leh Palace', 'Leh Palace', 34.166, 77.5865, 50, ['history', 'photography'], 'A nine-storey 17th-century palace above the old town.'),
      popular('Thiksey Monastery', 'Thikse Monastery', 34.0567, 77.6669, 50, ['spiritual', 'photography'], 'A hillside monastery with morning prayers open to visitors.'),
      popular('Pangong Lake', 'File:Blue Pangong lake, Ladakh.jpg', 33.7595, 78.6674, 400, ['nature', 'photography'], 'A long blue lake at 4,225 metres. A full day trip, and permits are needed.'),
      popular('Shanti Stupa', 'Shanti Stupa, Ladakh', 34.1738, 77.5749, 0, ['spiritual', 'photography'], 'A white stupa with sunset views across the valley.'),
      gem('Stok village', 'File:Stok Palace 01.jpg', 34.0668, 77.5517, 100, ['nature', 'history'], 'Barley fields, farm homestays and a small royal palace museum.'),
      gem('Basgo Monastery', 'File:Basgo Monastery, Ladakh 01.jpg', 34.2217, 77.2747, 50, ['history', 'spiritual'], 'A mud-brick citadel with old murals, passed by most tour cars.'),
    ],
  },
];

module.exports = { CATEGORIES, DESTINATIONS };
