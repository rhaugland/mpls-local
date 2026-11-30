import './globals.css'

export const metadata = {
  title: 'MPLS',
  description: 'Minneapolis local events, happy hours, news & deals',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
