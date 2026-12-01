'use client'

import { useState, useEffect } from 'react'

const PLACES = [
  // ── Outdoors ──────────────────────────────────
  {
    id: 'bwca',
    category: 'outdoors',
    name: 'Boundary Waters',
    location: 'Ely, MN',
    desc: 'Over a million acres of pristine wilderness with 1,200 miles of canoe routes. Some of the darkest skies in the lower 48.',
    photoQuery: 'boundary waters canoe wilderness Minnesota lake',
    lat: 47.9992, lng: -91.5667,
  },
  {
    id: 'duluth',
    category: 'outdoors',
    name: 'Duluth & Canal Park',
    location: 'Duluth, MN',
    desc: 'The Aerial Lift Bridge, Lake Superior shoreline, craft breweries, and the North Shore all within reach.',
    photoQuery: 'Duluth Minnesota aerial lift bridge Lake Superior harbor',
    lat: 46.7867, lng: -92.1005,
  },
  {
    id: 'northshore',
    category: 'outdoors',
    name: 'North Shore Drive',
    location: 'Hwy 61 · Two Harbors to Grand Portage',
    desc: 'The most scenic road trip in the Midwest. Waterfalls, birch forests, and rocky shoreline — best in September.',
    photoQuery: 'Lake Superior rocky shoreline Minnesota North Shore fall',
    lat: 47.0247, lng: -91.6734,
  },
  {
    id: 'lutsen',
    category: 'outdoors',
    name: 'Lutsen Mountains',
    location: 'Cook County, MN',
    desc: "The Midwest's best ski resort. 95 runs across four mountains with views of Lake Superior that'll make you forget you're not in Colorado.",
    photoQuery: 'ski resort slopes snow skiing winter mountain',
    lat: 47.6553, lng: -90.6948,
  },
  {
    id: 'itasca',
    category: 'outdoors',
    name: 'Itasca State Park',
    location: 'Park Rapids, MN',
    desc: "Step across the Mississippi River where it begins as a 20-foot stream. Minnesota's oldest state park with 32,000 acres of old-growth forest.",
    photoQuery: 'Minnesota state park old growth pine forest river headwaters',
    lat: 47.1958, lng: -95.1858,
  },
  {
    id: 'minnehaha',
    category: 'outdoors',
    name: 'Minnehaha Falls',
    location: 'Minneapolis, MN',
    desc: 'A 53-foot waterfall right inside city limits. Free to visit, and in winter it freezes into a stunning ice curtain.',
    photoQuery: 'Minnehaha Falls Minneapolis waterfall park',
    lat: 44.9152, lng: -93.2111,
  },
  {
    id: 'stillwater',
    category: 'outdoors',
    name: 'Stillwater',
    location: 'St. Croix River, MN',
    desc: "Minnesota's most charming small city. Historic main street, antique shops, river views, and a lift bridge. Perfect day trip from Minneapolis.",
    photoQuery: 'Stillwater Minnesota St Croix river historic downtown',
    lat: 45.0566, lng: -92.8064,
  },

  // ── Food & Drink ──────────────────────────────
  {
    id: 'mattsbar',
    category: 'food',
    name: "Matt's Bar",
    location: 'South Minneapolis, MN',
    desc: "Home of the original Juicy Lucy — cheese stuffed inside the patty since the 1950s. Order it, let it cool, then take the first bite carefully.",
    photoQuery: 'juicy lucy cheeseburger stuffed cheese patty',
    lat: 44.9178, lng: -93.2983,
  },
  {
    id: 'surly',
    category: 'food',
    name: 'Surly Brewing',
    location: 'Minneapolis, MN',
    desc: "The brewery that changed Minnesota liquor laws. Destination brewery with a full restaurant, beer hall, and beer garden. Try the Furious IPA.",
    photoQuery: 'craft brewery taproom beer pints IPA',
    lat: 44.9731, lng: -93.2178,
  },
  {
    id: 'statefair',
    category: 'food',
    name: 'Minnesota State Fair',
    location: 'Falcon Heights, MN · Late Aug–Labor Day',
    desc: "The Great Minnesota Get-Together. Largest state fair in the US by daily attendance. 500+ foods on sticks, 12 days, 2 million visitors.",
    photoQuery: 'state fair food on a stick carnival fairground crowds',
    lat: 44.9828, lng: -93.1677,
  },

  // ── Arts & Culture ────────────────────────────
  {
    id: 'walker',
    category: 'arts',
    name: 'Walker Art Center',
    location: 'Lowry Hill, Minneapolis',
    desc: "World-class contemporary art with the adjacent Minneapolis Sculpture Garden — home to the iconic Spoonbridge and Cherry. Free Thursdays.",
    photoQuery: 'spoonbridge cherry sculpture garden Minneapolis art museum',
    lat: 44.9683, lng: -93.2888,
  },
  {
    id: 'firstave',
    category: 'arts',
    name: 'First Avenue',
    location: 'Downtown Minneapolis',
    desc: "Prince made it famous in Purple Rain. Still one of the best small venues in the country. The stars outside represent every headliner.",
    photoQuery: 'First Avenue Minneapolis concert venue music hall night',
    lat: 44.9794, lng: -93.2765,
  },
  {
    id: 'paisley',
    category: 'arts',
    name: 'Paisley Park',
    location: 'Chanhassen, MN',
    desc: "Prince's private studio and home, now open for tours daily. His ashes rest in the atrium. One of the most unique music pilgrimages anywhere.",
    photoQuery: 'Prince Paisley Park music studio purple Minneapolis',
    lat: 44.8619, lng: -93.5311,
  },
  {
    id: 'mia',
    category: 'arts',
    name: 'Minneapolis Institute of Art',
    location: 'Whittier, Minneapolis',
    desc: "90,000+ works spanning 5,000 years, completely free. One of the top encyclopedic art museums in the country.",
    photoQuery: 'art museum gallery interior fine art collection classical',
    lat: 44.9583, lng: -93.2733,
  },
]

const CATEGORIES = [
  { id: 'all',      label: 'All'          },
  { id: 'outdoors', label: 'Outdoors'     },
  { id: 'food',     label: 'Food & Drink' },
  { id: 'arts',     label: 'Arts'         },
]

function directionsUrl(lat, lng) {
  const dest = `${lat},${lng}`
  const isIOS = typeof navigator !== 'undefined' && /iPhone|iPad|iPod/.test(navigator.userAgent)
  return isIOS
    ? `maps://maps.apple.com/?daddr=${dest}`
    : `https://www.google.com/maps/dir/?api=1&destination=${dest}`
}

function PlaceCard({ place, photoUrl }) {
  const bg = photoUrl ? `url(${photoUrl})` : null

  return (
    <div className="mn-place-card">
      <div className="mn-place-img-wrap">
        <div
          className={`mn-place-img${bg ? '' : ' mn-place-img-placeholder'}`}
          style={bg ? { backgroundImage: bg } : {}}
        />
        <span className="mn-place-category-badge">
          {CATEGORIES.find(c => c.id === place.category)?.label || place.category}
        </span>
      </div>
      <div className="mn-place-body">
        <div className="mn-place-top">
          <p className="mn-place-name">{place.name}</p>
          <p className="mn-place-location">{place.location}</p>
        </div>
        <p className="mn-place-desc">{place.desc}</p>
        <a
          href={directionsUrl(place.lat, place.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="mn-directions-btn"
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <circle cx="6.5" cy="4.5" r="1.8" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M6.5 1.5C4.3 1.5 2.5 3.3 2.5 4.5C2.5 7 6.5 11 6.5 11C6.5 11 10.5 7 10.5 4.5C10.5 3.3 8.7 1.5 6.5 1.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
          </svg>
          Get Directions
        </a>
      </div>
    </div>
  )
}

export default function MNTab() {
  const [cat,    setCat]    = useState('all')
  const [photos, setPhotos] = useState({}) // id → url

  // Fetch one photo per place via API route (cached 24h on server)
  useEffect(() => {
    PLACES.forEach(place => {
      fetch(`/api/pexels-photo?q=${encodeURIComponent(place.photoQuery)}`)
        .then(r => r.json())
        .then(data => {
          if (data.url) setPhotos(prev => ({ ...prev, [place.id]: data.url }))
        })
        .catch(() => {})
    })
  }, [])

  const filtered = cat === 'all' ? PLACES : PLACES.filter(p => p.category === cat)

  return (
    <div className="mn-tab">

      <div className="around-header">
        <p className="section-eyebrow">Explore</p>
        <h2 className="section-title">Explore MN</h2>
      </div>

      <p className="mn-intro">
        The best of Minnesota — from the Boundary Waters to First Avenue.
      </p>

      <div className="cat-strip-wrap">
        <div className="cat-strip">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              className={`cat-tab${cat === c.id ? ' active' : ''}`}
              onClick={() => setCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mn-places-grid">
        {filtered.map(place => (
          <PlaceCard key={place.id} place={place} photoUrl={photos[place.id] || null} />
        ))}
      </div>

    </div>
  )
}
