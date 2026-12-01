// DRG team profiles — used for comment attribution
export const DRG_AGENTS = {
  ryan: {
    name: 'Ryan H.',
    title: 'Senior Agent',
    initials: 'RH',
    color: '#0C1B2E',
  },
  sarah: {
    name: 'Sarah M.',
    title: "Buyer's Specialist",
    initials: 'SM',
    color: '#E5512A',
  },
  mike: {
    name: 'Mike T.',
    title: 'Neighborhood Expert',
    initials: 'MT',
    color: '#059669',
  },
  jessica: {
    name: 'Jessica L.',
    title: 'Listings Director',
    initials: 'JL',
    color: '#7C3AED',
  },
}

// Comments keyed by lowercase place name.
// Add menuUrl to link directly to a menu page instead of the homepage.
// Add entries here and redeploy to publish.
export const DRG_COMMENTS = {

  // ── Restaurants ──────────────────────────────────────────
  'spoon and stable': {
    text: "One of our go-to client dinner spots. Book at least 2 weeks out. Ask for the bar seating upstairs — better energy than the main floor.",
    agent: 'ryan',
    menuUrl: 'https://www.spoonandstable.com/menus',
  },
  'bar la grassa': {
    text: "Best pasta in the city, full stop. The burrata is non-negotiable. Perfect for celebrating a closing or impressing out-of-town clients.",
    agent: 'sarah',
    menuUrl: 'https://www.barlagrassa.com/menus',
  },
  'bachelor farmer': {
    text: "Classic North Loop institution. The aquavit cocktails are worth the trip alone. Great way to show off the neighborhood's character.",
    agent: 'mike',
    menuUrl: 'https://www.thebachelorfarmer.com/menu',
  },
  "manny's steakhouse": {
    text: "Classic power dinner room. If you're closing a deal, this is where you do it. Valet is easy off 7th Street.",
    agent: 'ryan',
    menuUrl: 'https://www.mannyssteakhouse.com/menus',
  },
  'young joni': {
    text: "Incredible pizza and a natural wine list that changes constantly. The back patio in summer is one of the best spots in the city.",
    agent: 'mike',
    menuUrl: 'https://www.youngjoni.com/menu',
  },
  "giovani's": {
    text: "Underrated gem on the edge of downtown. The handmade pasta rivals anywhere in the North Loop. Great for a low-key but impressive dinner.",
    agent: 'jessica',
  },
  'fika': {
    text: "Perfect for a quick bite before a showing. Swedish-inspired, light menu, and the coffee is exceptional.",
    agent: 'sarah',
    menuUrl: 'https://www.fikampls.com/menu',
  },
  'borough': {
    text: "Great spot for a working lunch — good food, not too loud, and right in the North Loop. The burger is quietly the best in the neighborhood.",
    agent: 'mike',
    menuUrl: 'https://www.boroughmpls.com/menus',
  },
  'merchant': {
    text: "Solid all-day spot. We use it for client lunches regularly — the room is comfortable and the menu has something for everyone.",
    agent: 'jessica',
    menuUrl: 'https://www.merchantmpls.com/menus',
  },
  'zen box izakaya': {
    text: "Best late-night spot after a long showing day. The ramen is outstanding and they're open late. A hidden gem right downtown.",
    agent: 'ryan',
    menuUrl: 'https://www.zenbox.com/menu',
  },

  // ── Coffee ───────────────────────────────────────────────
  'birchwood cafe': {
    text: "Perfect pre-showing meeting spot. Quiet enough to talk, great coffee, and parking is easy on the weekends.",
    agent: 'sarah',
    menuUrl: 'https://www.birchwoodcafe.com/menu',
  },
  'bull run coffee': {
    text: "Our go-to for morning client meetings downtown. Reliable espresso, good seating, and they know how to handle a crowd.",
    agent: 'ryan',
    menuUrl: 'https://www.bullruncoffee.com/menu',
  },
  'currency coffee': {
    text: "New North Loop spot with great vibes. Single-origin focus, interesting rotating menu. Worth the detour.",
    agent: 'jessica',
  },
  'milkjam creamery': {
    text: "Not just for ice cream — the coffee program is legit. Great energy, especially on weekends when the North Loop is buzzing.",
    agent: 'mike',
    menuUrl: 'https://www.milkjamcreamery.com/menu',
  },
  'spyhouse coffee': {
    text: "Classic Minneapolis coffee culture. Good wifi, long tables, easy to settle in for a working session between showings.",
    agent: 'sarah',
    menuUrl: 'https://www.spyhousecoffee.com/menus',
  },

  // ── Nightlife ────────────────────────────────────────────
  "brit's pub": {
    text: "Rooftop lawn bowling is a genuinely great client activity. Book the green in advance for summer — it fills up fast.",
    agent: 'sarah',
    menuUrl: 'https://www.britspub.com/food-drinks',
  },
  'the local': {
    text: "Great for large groups after a building tour. Easy to get to from anywhere downtown, full bar, and they handle crowds well.",
    agent: 'mike',
    menuUrl: 'https://www.thelocalmpls.com/food-and-drink',
  },
  'monte carlo': {
    text: "Old-school downtown institution. Dark wood booths, strong pours, and low-key energy. Great for a wind-down after a long day.",
    agent: 'ryan',
    menuUrl: 'https://www.montecarlompls.com/menus',
  },
  'prohibition bar': {
    text: "Speakeasy-style bar with one of the best cocktail lists downtown. Great for a first impression with a client who appreciates craft drinks.",
    agent: 'jessica',
  },
  'wx bar': {
    text: "Rooftop views of the skyline are hard to beat. Best at golden hour on a weeknight when it's not too crowded.",
    agent: 'ryan',
  },
  'lacroix': {
    text: "Intimate wine bar in the North Loop. If your client is into natural wine, this is the move. The charcuterie board is excellent.",
    agent: 'sarah',
  },
  'day block brewing': {
    text: "Mill District staple. Good local beer, outdoor patio right near the ballpark, and very relaxed. Easy first-meeting energy.",
    agent: 'mike',
    menuUrl: 'https://www.dayblockbrewing.com/menu',
  },

  // ── Entertainment ────────────────────────────────────────
  'target field': {
    text: "One of the best ballparks in the country. Easy to walk to from most downtown buildings — a huge selling point we highlight on tours.",
    agent: 'ryan',
  },
  'us bank stadium': {
    text: "Walking distance from several of our listings. The neighborhood energy on game day is something clients genuinely get excited about.",
    agent: 'mike',
  },
  'the dakota jazz club': {
    text: "World-class jazz in an intimate room. We've used this for client appreciation events — always gets rave reviews.",
    agent: 'jessica',
    menuUrl: 'https://www.dakotacooks.com/menus',
  },
  'minnesota history center': {
    text: "Great rainy-day option when showing clients the Mill District. Puts the neighborhood's history in context in a compelling way.",
    agent: 'sarah',
  },

  // ── Shopping ─────────────────────────────────────────────
  'city center': {
    text: "Convenient for clients settling into downtown. Skyway-connected, easy to access, and covers most day-to-day needs.",
    agent: 'ryan',
  },
  'askov finlayson': {
    text: "Great North Loop boutique. If you want to show clients the neighborhood retail scene, this is the first stop.",
    agent: 'jessica',
  },

  // ── Essentials ───────────────────────────────────────────
  'lunds & byerlys': {
    text: "Best grocery option near downtown. We always mention proximity to this on tours — buyers care more about grocery access than most people expect.",
    agent: 'sarah',
  },
  'lifetime fitness': {
    text: "Premium gym with skyway access. A real amenity for residents who don't want to go outside in January.",
    agent: 'mike',
  },
}
