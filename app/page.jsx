import Header from '@/components/Header'
import Hero from '@/components/Hero'
import Directory from '@/components/Directory'
import LeadCapture from '@/components/LeadCapture'

export default function Home() {
  return (
    <div className="page">
      <Header />
      <Hero />
      <Directory />
      <LeadCapture />
      <footer className="site-footer">
        <span>© 2026 Downtown Resource Group</span>
        <a href="https://condoguide.drgmpls.com" target="_blank" rel="noopener noreferrer">
          Full Condo Guide →
        </a>
      </footer>
    </div>
  )
}
