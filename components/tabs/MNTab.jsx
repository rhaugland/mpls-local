'use client'

import { useState } from 'react'

const ITEMS = [
  // ── Outdoors ──────────────────────────────────
  {
    id: 'bwca',
    category: 'outdoors',
    name: 'Boundary Waters',
    sub: 'Ely, MN',
    desc: 'Over a million acres of pristine wilderness, 1,200 miles of canoe routes, and some of the darkest skies in the lower 48. The BWCA is Minnesota\'s crown jewel.',
    tags: ['Canoeing', 'Camping', 'Dark Skies'],
    color: '#1E4D3B',
  },
  {
    id: 'duluth',
    category: 'outdoors',
    name: 'Duluth',
    sub: 'Lake Superior',
    desc: 'Canal Park, Aerial Lift Bridge, craft breweries, and the North Shore all within reach. Duluth hits different — especially in fall when the leaves are peak.',
    tags: ['Lake Superior', 'Hiking', 'Breweries'],
    color: '#1A3A5C',
  },
  {
    id: 'lutsen',
    category: 'outdoors',
    name: 'Lutsen Mountains',
    sub: 'Cook County',
    desc: 'The Midwest\'s best ski resort sits above Lake Superior with 95 runs, four mountains, and views that make you forget you\'re not in Colorado.',
    tags: ['Skiing', 'Snowboarding', 'Fall Foliage'],
    color: '#2D4A6B',
  },
  {
    id: 'itasca',
    category: 'outdoors',
    name: 'Itasca State Park',
    sub: 'Headwaters of the Mississippi',
    desc: 'Step across the Mississippi River where it begins as a 20-foot-wide stream. Minnesota\'s oldest state park, 32,000 acres of old-growth forest.',
    tags: ['History', 'Old-Growth Forest', 'Headwaters'],
    color: '#2E5934',
  },
  {
    id: 'northshore',
    category: 'outdoors',
    name: 'North Shore Drive',
    sub: 'Hwy 61 · Two Harbors to Grand Portage',
    desc: 'The most scenic drive in the Midwest. Waterfalls, birch forests, rocky shoreline, and small towns every 20 miles. Best in September.',
    tags: ['Road Trip', 'Waterfalls', 'Fall Colors'],
    color: '#3B2A1E',
  },
  {
    id: 'minnehaha',
    category: 'outdoors',
    name: 'Minnehaha Falls',
    sub: 'Minneapolis',
    desc: '53-foot waterfall right inside city limits. Longfellow wrote about it. In winter it freezes into an ice curtain you can walk behind.',
    tags: ['Waterfall', 'City Park', 'Free'],
    color: '#0C3B5E',
  },

  // ── Food & Drink ──────────────────────────────
  {
    id: 'juicylucy',
    category: 'food',
    name: 'The Juicy Lucy',
    sub: 'South Minneapolis',
    desc: 'The burger where the cheese is stuffed inside the patty. Matt\'s Bar and 5-8 Club have been feuding over who invented it since the 1950s. Try both.',
    tags: ['Icon', 'Matt\'s Bar', '5-8 Club'],
    color: '#8B1A1A',
  },
  {
    id: 'walleye',
    category: 'food',
    name: 'Walleye',
    sub: 'State Fish',
    desc: 'The unofficial state religion. Pan-fried walleye is on every supper club menu north of St. Cloud. If you haven\'t had it, you haven\'t been to Minnesota.',
    tags: ['Supper Club', 'Fishing', 'Classic MN'],
    color: '#5C4A1E',
  },
  {
    id: 'surly',
    category: 'food',
    name: 'Surly Brewing',
    sub: 'Minneapolis',
    desc: 'The brewery that changed Minnesota liquor laws. Furious is the flagship IPA that started it all. The destination brewery has a full restaurant and beer garden.',
    tags: ['Craft Beer', 'Beer Garden', 'Destination'],
    color: '#1A1A2E',
  },
  {
    id: 'statefair',
    category: 'food',
    name: 'The Minnesota State Fair',
    sub: 'Late Aug – Labor Day',
    desc: 'The Great Minnesota Get-Together. Largest state fair in the US by daily attendance. 500+ foods on sticks, 12 days, 2 million visitors. Plan around it.',
    tags: ['Annual', 'Food on Sticks', 'Iconic'],
    color: '#7A3B1E',
  },
  {
    id: 'hotdish',
    category: 'food',
    name: 'Hotdish',
    sub: 'Every church basement',
    desc: 'Tater tot hotdish is the ultimate Minnesota comfort food. Ground beef, cream of mushroom, frozen corn, tater tots. Brought to every potluck, ever.',
    tags: ['Comfort Food', 'Iconic', 'Potluck'],
    color: '#5C3D2E',
  },
  {
    id: 'caribou',
    category: 'food',
    name: 'Caribou Coffee',
    sub: 'Born in MN',
    desc: 'Founded in 1992 on a road trip inspiration from Alaska. Minnesota\'s answer to Starbucks — and locals will tell you it\'s better. 600+ locations, still HQ\'d here.',
    tags: ['Coffee', 'Local Chain', 'MN Original'],
    color: '#3B2A1A',
  },

  // ── Arts & Culture ────────────────────────────
  {
    id: 'walker',
    category: 'arts',
    name: 'Walker Art Center',
    sub: 'Lowry Hill, Minneapolis',
    desc: 'World-class contemporary art museum with the adjacent Minneapolis Sculpture Garden — home to the iconic Spoonbridge and Cherry. Free Thursdays.',
    tags: ['Contemporary Art', 'Free Thursdays', 'Sculpture Garden'],
    color: '#2C2C2C',
  },
  {
    id: 'firstave',
    category: 'arts',
    name: 'First Avenue',
    sub: 'Downtown Minneapolis',
    desc: 'Prince made it famous in Purple Rain. Still one of the best small venues in the country. The stars on the exterior are every artist who\'s headlined.',
    tags: ['Prince', 'Live Music', 'Legendary'],
    color: '#1A0A2E',
  },
  {
    id: 'mia',
    category: 'arts',
    name: 'Minneapolis Institute of Art',
    sub: 'Free Admission',
    desc: 'Over 90,000 works spanning 5,000 years, completely free. One of the top encyclopedic art museums in the country. The armor gallery alone is worth the trip.',
    tags: ['Free', 'World Class', 'All Ages'],
    color: '#1E1E3A',
  },
  {
    id: 'paisley',
    category: 'arts',
    name: 'Paisley Park',
    sub: 'Chanhassen',
    desc: 'Prince\'s private studio, home, and creative sanctuary. Tours run daily. His ashes are in the atrium. One of the most unique music pilgrimages in the world.',
    tags: ['Prince', 'Studio Tour', 'Pilgrimage'],
    color: '#4A0E6B',
  },
  {
    id: 'guthrie',
    category: 'arts',
    name: 'Guthrie Theater',
    sub: 'Mill District',
    desc: 'The Endless Bridge cantilevered over the Mississippi is worth seeing even if you\'re not catching a show. One of America\'s great regional theaters.',
    tags: ['Theater', 'Architecture', 'Mill District'],
    color: '#0A2240',
  },

  // ── Sports ────────────────────────────────────
  {
    id: 'vikings',
    category: 'sports',
    name: 'Minnesota Vikings',
    sub: 'US Bank Stadium',
    desc: 'The purple and gold. US Bank Stadium opened in 2016 and is one of the most impressive indoor venues in the NFL. The atmosphere on a cold January playoff game is unmatched.',
    tags: ['NFL', 'US Bank Stadium', 'Purple & Gold'],
    color: '#4F2683',
  },
  {
    id: 'twins',
    category: 'sports',
    name: 'Minnesota Twins',
    sub: 'Target Field',
    desc: 'Target Field is one of the best ballparks in MLB — open air, great food, and views of the Minneapolis skyline. Even better on a warm summer evening.',
    tags: ['MLB', 'Target Field', 'Summer'],
    color: '#002B5C',
  },
  {
    id: 'wolves',
    category: 'sports',
    name: 'Timberwolves',
    sub: 'Target Center',
    desc: 'The Wolves are building something real. Target Center is in the heart of downtown — walkable from almost anywhere in the neighborhoods we cover.',
    tags: ['NBA', 'Target Center', 'Downtown'],
    color: '#236192',
  },
  {
    id: 'wild',
    category: 'sports',
    name: 'Minnesota Wild',
    sub: 'Xcel Energy Center · St. Paul',
    desc: 'Hockey is religion here. The Xcel Energy Center in St. Paul is considered the best hockey atmosphere in the NHL. The State of Hockey is not a slogan.',
    tags: ['NHL', 'St. Paul', 'State of Hockey'],
    color: '#154734',
  },
]

const CATEGORIES = [
  { id: 'all',     label: 'All'          },
  { id: 'outdoors', label: 'Outdoors'    },
  { id: 'food',    label: 'Food & Drink' },
  { id: 'arts',    label: 'Arts'         },
  { id: 'sports',  label: 'Sports'       },
]

function ItemCard({ item }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className={`mn-card${expanded ? ' expanded' : ''}`} onClick={() => setExpanded(e => !e)}>
      <div className="mn-card-accent" style={{ background: item.color }} />
      <div className="mn-card-body">
        <div className="mn-card-top">
          <div>
            <p className="mn-card-name">{item.name}</p>
            <p className="mn-card-sub">{item.sub}</p>
          </div>
          <svg
            className="mn-card-chevron"
            width="16" height="16" viewBox="0 0 16 16" fill="none"
            style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        {expanded && (
          <>
            <p className="mn-card-desc">{item.desc}</p>
            <div className="mn-card-tags">
              {item.tags.map(t => <span key={t} className="mn-tag">{t}</span>)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function MNTab() {
  const [cat, setCat] = useState('all')

  const filtered = cat === 'all' ? ITEMS : ITEMS.filter(i => i.category === cat)

  return (
    <div className="mn-tab">

      <div className="around-header">
        <p className="section-eyebrow">Minnesota</p>
        <h2 className="section-title">Minnesota, Eh</h2>
      </div>

      <p className="mn-intro">
        The stuff that makes Minnesota, Minnesota — from the Boundary Waters to the Juicy Lucy.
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

      <div className="mn-list">
        {filtered.map(item => <ItemCard key={item.id} item={item} />)}
      </div>

    </div>
  )
}
