import { DRG_AGENTS } from '@/data/drgComments'

const AGENT_BIOS = {
  ryan:    "Ryan specializes in luxury downtown condos and high-rise living. 12+ years in Minneapolis real estate with a focus on investment and lifestyle buyers.",
  sarah:   "Sarah's expertise in buyer representation makes the process seamless from first showing to closing day. She's closed 200+ downtown transactions.",
  mike:    "Mike knows every block of the North Loop and Mill District. If a neighborhood has character, he can tell you exactly why — and what it's worth.",
  jessica: "Jessica leads the DRG listings team. Her market knowledge and staging expertise consistently deliver above-ask results for sellers.",
}

const AGENT_FACTS = {
  ryan:    ['Vikings fan', 'Home cook', 'Cold plunge devotee', 'Coffee snob'],
  sarah:   ['Dog mom × 2', 'Avid hiker', 'Brunch regular', 'True crime podcast fan'],
  mike:    ['Craft beer nerd', 'Cyclists', 'Farmers market every Saturday', 'Wolves fan'],
  jessica: ['Wine collector', 'Interior design obsessed', 'Marathon runner', 'Early riser'],
}

export default function TeamTab() {
  return (
    <div className="team-tab">

      <div className="around-header">
        <p className="section-eyebrow">DRG</p>
        <h2 className="section-title">Our Team</h2>
      </div>

      <p className="team-intro">
        Meet the Downtown Resource Group agents who live and breathe Minneapolis real estate.
      </p>

      <div className="team-grid">
        {Object.entries(DRG_AGENTS).map(([key, agent]) => (
          <div key={key} className="team-agent-card">
            <div className="team-agent-avatar" style={{ background: agent.color }}>
              {agent.initials}
            </div>
            <div className="team-agent-info">
              <span className="team-agent-name">{agent.name}</span>
              <span className="team-agent-title">{agent.title}</span>
              <p className="team-agent-bio">{AGENT_BIOS[key]}</p>
              <div className="team-agent-facts">
                {AGENT_FACTS[key]?.map(fact => (
                  <span key={fact} className="team-fact-pill">{fact}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
