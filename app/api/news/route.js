import { NextResponse } from 'next/server'

function extract(str, tag) {
  const cdataMatch = str.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]>`, 'i'))
  if (cdataMatch) return cdataMatch[1].trim()
  const plainMatch = str.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'))
  return plainMatch ? plainMatch[1].trim() : ''
}

function extractImage(itemXml) {
  // Try media:content url
  const mediaSrc = itemXml.match(/url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1]
  if (mediaSrc) return mediaSrc
  // Try enclosure
  const enclosure = itemXml.match(/<enclosure[^>]+url="([^"]+)"/i)?.[1]
  if (enclosure && /\.(jpg|jpeg|png|webp)/i.test(enclosure)) return enclosure
  // Try img src in description
  const imgSrc = itemXml.match(/<img[^>]+src="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1]
  if (imgSrc) return imgSrc
  return ''
}

function parseRSS(xml, source) {
  const items = []
  const regex = /<item>([\s\S]*?)<\/item>/gi
  let match

  while ((match = regex.exec(xml)) !== null) {
    const raw = match[1]
    const title = extract(raw, 'title')
    const link = extract(raw, 'link') || raw.match(/<link\s*\/?>(.*?)<\/link>/i)?.[1] || ''
    const pubDate = extract(raw, 'pubDate')
    const rawDesc = extract(raw, 'description')
    const description = rawDesc.replace(/<[^>]+>/g, '').trim().slice(0, 200)
    const image = extractImage(raw)

    if (title && link) {
      items.push({ title, link, pubDate, description, image, source })
    }
  }

  return items
}

const FEEDS = [
  { url: 'https://www.minnpost.com/feed/', source: 'MinnPost' },
  { url: 'https://kstp.com/feed/', source: 'KSTP 5' },
]

export async function GET() {
  try {
    const fetches = FEEDS.map(({ url, source }) =>
      fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        },
        next: { revalidate: 1800 },
      })
        .then(r => r.text())
        .then(xml => parseRSS(xml, source))
        .catch(() => [])
    )

    const results = await Promise.all(fetches)
    const allItems = results.flat()

    allItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))

    return NextResponse.json(
      { articles: allItems.slice(0, 30) },
      { headers: { 'Cache-Control': 's-maxage=1800, stale-while-revalidate=3600' } }
    )
  } catch (err) {
    return NextResponse.json({ error: `Failed to fetch news: ${err.message}` }, { status: 500 })
  }
}
