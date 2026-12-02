'use client'

import { useState } from 'react'
import { NEIGHBORHOODS } from '@/data/neighborhoods'

const QUESTIONS = [
  {
    id: 'vibe',
    question: "What's your vibe?",
    options: [
      { label: 'Lively & social',   keys: { lively: 3, nightlife: 2 } },
      { label: 'Creative & artsy',  keys: { artsy: 3 } },
      { label: 'Quiet & peaceful',  keys: { quiet: 3 } },
      { label: 'Active & outdoorsy',keys: { active: 3, bike: 1 } },
    ],
  },
  {
    id: 'transport',
    question: 'How do you get around?',
    options: [
      { label: 'I walk everywhere', keys: { walk: 3 } },
      { label: 'Public transit',    keys: { rail: 3 } },
      { label: 'I bike',            keys: { bike: 3 } },
      { label: 'I drive',           keys: { drive: 3, parking: 2 } },
    ],
  },
  {
    id: 'budget',
    question: "What's your monthly rent budget?",
    options: [
      { label: 'Under $1,200',    keys: { budget1: 3 } },
      { label: '$1,200 – $1,800', keys: { budget2: 3 } },
      { label: '$1,800 – $2,500', keys: { budget3: 3 } },
      { label: '$2,500+',         keys: { budget4: 3 } },
    ],
  },
  {
    id: 'priorities',
    question: 'What matters most nearby?',
    options: [
      { label: 'Great restaurants & bars', keys: { restaurants: 3, nightlife: 1 } },
      { label: 'Riverfront & trails',      keys: { river: 3, active: 1 } },
      { label: 'Shopping & boutiques',     keys: { lively: 2 } },
      { label: 'Dog-friendly parks',       keys: { dogs: 3 } },
    ],
  },
  {
    id: 'work',
    question: "What's your work situation?",
    options: [
      { label: 'Office downtown', keys: { office: 3, walk: 1, rail: 1 } },
      { label: 'Fully remote',    keys: { remote: 3, quiet: 1 } },
      { label: 'Hybrid',          keys: { hybrid: 3 } },
    ],
  },
]

export default function QuizTab() {
  const [step,    setStep]    = useState(0)
  const [answers, setAnswers] = useState({})
  const [done,    setDone]    = useState(false)

  function handleAnswer(keys) {
    const updated = { ...answers }
    Object.entries(keys).forEach(([k, v]) => {
      updated[k] = (updated[k] || 0) + v
    })
    setAnswers(updated)
    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1)
    } else {
      setDone(true)
    }
  }

  function reset() {
    setStep(0)
    setAnswers({})
    setDone(false)
  }

  if (done) {
    const scored = NEIGHBORHOODS.map(n => {
      let score = 0
      Object.entries(answers).forEach(([k, v]) => {
        score += (n.quiz[k] || 0) * v
      })
      return { ...n, score }
    }).sort((a, b) => b.score - a.score)

    const top      = scored[0]
    const maxScore = scored.reduce((s, n) => s + n.score, 0)
    const topPct   = maxScore > 0 ? Math.round((top.score / maxScore) * 100) : 0

    return (
      <div className="quiz-tab">
        <div className="quiz-result-hero">
          <p className="section-eyebrow">Your Match</p>
          <h2 className="quiz-result-title">{top.name}</h2>
          <p className="quiz-result-tagline">{top.tagline}</p>
        </div>

        <div className="quiz-match-ring">
          <svg width="96" height="96" viewBox="0 0 96 96">
            <circle cx="48" cy="48" r="40" fill="none" stroke="var(--border)" strokeWidth="6"/>
            <circle
              cx="48" cy="48" r="40"
              fill="none"
              stroke="var(--navy)"
              strokeWidth="6"
              strokeDasharray={`${2 * Math.PI * 40}`}
              strokeDashoffset={`${2 * Math.PI * 40 * (1 - topPct / 100)}`}
              strokeLinecap="round"
              transform="rotate(-90 48 48)"
            />
          </svg>
          <div className="quiz-match-ring-label">
            <span className="quiz-match-pct">{topPct}%</span>
            <span className="quiz-match-sub">match</span>
          </div>
        </div>

        <div className="quiz-result-tags">
          {top.tags.map(tag => <span key={tag} className="nbhd-tag">{tag}</span>)}
        </div>

        <p className="quiz-result-desc">{top.description}</p>

        <div className="quiz-all-scores">
          <p className="quiz-scores-heading">All neighborhoods</p>
          {scored.map((n, i) => {
            const pct = maxScore > 0 ? Math.round((n.score / maxScore) * 100) : 0
            return (
              <div key={n.id} className="quiz-score-row">
                <span className={`quiz-score-name${i === 0 ? ' top' : ''}`}>{n.name}</span>
                <div className="quiz-score-bar-track">
                  <div className="quiz-score-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="quiz-score-pct">{pct}%</span>
              </div>
            )
          })}
        </div>

        <a
          href={top.condoGuideUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="vibe-cta"
          style={{ marginTop: 24 }}
        >
          Explore {top.name} →
        </a>

        <button className="quiz-retake-btn" onClick={reset}>Retake quiz</button>
      </div>
    )
  }

  const q = QUESTIONS[step]

  return (
    <div className="quiz-tab">
      <div className="quiz-header">
        <p className="section-eyebrow">Neighborhood Finder</p>
        <h2 className="section-title">Find Your Fit</h2>
        <p className="quiz-subtitle">Answer 5 quick questions to find your ideal Minneapolis neighborhood.</p>
      </div>

      <div className="quiz-progress-row">
        {QUESTIONS.map((_, i) => (
          <div key={i} className={`quiz-progress-dot${i < step ? ' done' : i === step ? ' active' : ''}`} />
        ))}
      </div>

      <div className="quiz-question-block">
        <p className="quiz-step-label">Question {step + 1} of {QUESTIONS.length}</p>
        <h3 className="quiz-question">{q.question}</h3>
      </div>

      <div className="quiz-options">
        {q.options.map(opt => (
          <button
            key={opt.label}
            className="quiz-option-btn"
            onClick={() => handleAnswer(opt.keys)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
