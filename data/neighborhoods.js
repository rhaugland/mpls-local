// Active neighborhoods — only include ones with real content on condoguide.drgmpls.com
// Add East Town / Old Town here once their pages are live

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
]
