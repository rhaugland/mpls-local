import './globals.css'
import Providers from '@/components/Providers'

export const metadata = {
  title: 'Downtown Minneapolis Directory — DRG',
  description: 'Explore downtown Minneapolis restaurants, nightlife, coffee, shopping and more. Brought to you by Downtown Resource Group.',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><Providers>{children}</Providers></body>
    </html>
  )
}
