'use client'

import { useState, useEffect } from 'react'
import LocationBar from '@/components/LocationBar'
import BottomNav from '@/components/BottomNav'
import EventsTab from '@/components/tabs/EventsTab'
import HappyHourTab from '@/components/tabs/HappyHourTab'
import NewsTab from '@/components/tabs/NewsTab'
import DealsTab from '@/components/tabs/DealsTab'

const DEFAULT_LOCATION = { lat: 44.9778, lng: -93.2650 }

export default function Home() {
  const [tab, setTab] = useState('news')
  const [location, setLocation] = useState(null)
  const [locating, setLocating] = useState(true)

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation(DEFAULT_LOCATION)
      setLocating(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      () => {
        setLocation(DEFAULT_LOCATION)
        setLocating(false)
      },
      { timeout: 6000, maximumAge: 60000 }
    )
  }, [])

  return (
    <div className="app">
      <LocationBar locating={locating} />
      <main className="main-content">
        {tab === 'news' && <NewsTab />}
        {tab === 'events' && <EventsTab location={location} locating={locating} />}
        {tab === 'happyhour' && <HappyHourTab location={location} locating={locating} />}
        {tab === 'deals' && <DealsTab location={location} locating={locating} />}
      </main>
      <BottomNav active={tab} setTab={setTab} />
    </div>
  )
}
