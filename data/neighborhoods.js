export const NEIGHBORHOODS = [
  {
    id: 'downtown',
    name: 'Downtown',
    slug: 'downtown',
    tagline: 'Live at the center of everything.',
    description:
      'The commercial and cultural core of Minneapolis. 80 city blocks connected by 9.5 miles of climate-controlled Skyways, anchored by Nicollet Mall, Target Center, and a dense network of restaurants and entertainment.',
    tags: ['Walkable', 'Transit-Friendly', 'Nightlife', 'Arts', 'Foodie'],
    coords: { lat: 44.9778, lng: -93.265 },
    stats: {
      walkScore: 93,
      transitScore: 90,
      buildings: 7,
      medianPsf: '$168',
    },
    condoGuideUrl: 'https://condoguide.drgmpls.com/Neighborhood?slug=downtown',
  },
  {
    id: 'north-loop',
    name: 'North Loop',
    slug: 'north-loop',
    tagline: "Minneapolis's trendiest warehouse district.",
    description:
      "Converted warehouses turned boutique apartments, acclaimed restaurants, and the city's best independent retail. The North Loop draws young professionals who want nightlife within walking distance and Target Field next door.",
    tags: ['Trendy', 'Foodie', 'Boutique Shopping', 'Nightlife', 'Dog-Friendly'],
    coords: { lat: 44.9865, lng: -93.281 },
    stats: {
      walkScore: 90,
      transitScore: 84,
      buildings: 8,
      medianPsf: '$245',
    },
    condoGuideUrl: 'https://condoguide.drgmpls.com/Neighborhood?slug=north-loop',
  },
  {
    id: 'mill-district',
    name: 'Mill District',
    slug: 'mill-district',
    tagline: 'Historic mills, modern living.',
    description:
      'Nestled along the Mississippi River with stunning Stone Arch Bridge views. The Mill District blends historic character with modern amenities — farmers markets, US Bank Stadium, and easy trail access to the riverfront.',
    tags: ['Riverfront', 'Historic', 'Active', 'Arts', 'Sports'],
    coords: { lat: 44.9757, lng: -93.252 },
    stats: {
      walkScore: 88,
      transitScore: 82,
      buildings: 5,
      medianPsf: '$198',
    },
    condoGuideUrl: 'https://condoguide.drgmpls.com/Neighborhood?slug=mill-district',
  },
  {
    id: 'east-town',
    name: 'East Town',
    slug: 'east-town',
    tagline: "Minneapolis's fastest-growing riverfront district.",
    description:
      "East Town sits at the intersection of sports, culture, and urban living — anchored by US Bank Stadium, the Guthrie Theater, and direct light rail access. New residential towers are reshaping this stretch of the east riverfront.",
    tags: ['Riverfront', 'Sports District', 'Light Rail', 'Modern', 'Active'],
    coords: { lat: 44.9754, lng: -93.247 },
    stats: {
      walkScore: 85,
      transitScore: 80,
      buildings: 4,
      medianPsf: '$210',
    },
    condoGuideUrl: 'https://condoguide.drgmpls.com/Neighborhood?slug=east-town',
  },
  {
    id: 'old-town',
    name: 'Old Town',
    slug: 'old-town',
    tagline: 'Established character, walkable city living.',
    description:
      "Old Town offers some of Minneapolis's most established residential buildings — quiet blocks near Loring Park, easy access to the Convention Center and Nicollet Mall, with the kind of neighborhood character that newer developments can't replicate.",
    tags: ['Historic', 'Walkable', 'Quiet', 'Green Space', 'Character'],
    coords: { lat: 44.9710, lng: -93.278 },
    stats: {
      walkScore: 86,
      transitScore: 79,
      buildings: 3,
      medianPsf: '$182',
    },
    condoGuideUrl: 'https://condoguide.drgmpls.com/Neighborhood?slug=old-town',
  },
]
