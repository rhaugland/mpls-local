'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

function formatMoney(n) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

function calcMonthlyPayment(price, downPct, annualRate, termYears) {
  const principal = price * (1 - downPct / 100)
  const r = annualRate / 100 / 12
  const n = termYears * 12
  if (r === 0) return principal / n
  return principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

const PRESET_RATES = [6.0, 6.5, 6.9, 7.25, 7.5]

// ── Buy Calculator ────────────────────────────────────────────────

function BuyCalc() {
  const { user } = useAuth()
  const [price,      setPrice]      = useState(450000)
  const [downPct,    setDownPct]    = useState(10)
  const [rate,       setRate]       = useState(6.9)
  const [customRate, setCustomRate] = useState('')
  const [term,       setTerm]       = useState(30)
  const [saveMsg,    setSaveMsg]    = useState('')

  const activeRate = customRate !== '' ? parseFloat(customRate) || 0 : rate

  const down               = Math.round(price * downPct / 100)
  const loan               = price - down
  const monthly            = calcMonthlyPayment(price, downPct, activeRate, term)
  const firstMonthInterest = loan * (activeRate / 100 / 12)
  const firstMonthEquity   = monthly - firstMonthInterest
  const incomeNeeded       = (monthly * 12) / 0.28

  function handlePresetRate(r) {
    setRate(r)
    setCustomRate('')
  }

  async function handleSaveBudget() {
    if (!user) return
    await supabase.from('saved_budgets').upsert({
      user_id: user.id,
      type: 'buy',
      data: { price, downPct, rate: activeRate, term },
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    setSaveMsg('Saved!')
    setTimeout(() => setSaveMsg(''), 2500)
  }

  return (
    <div className="calc-wrap">

      <div className="calc-field">
        <label className="calc-label">What's the home price?</label>
        <p className="calc-hint">Use the slider or type in a price</p>
        <div className="calc-money-input">
          <span className="calc-currency">$</span>
          <input
            type="number"
            className="calc-num-input"
            value={price}
            onChange={e => setPrice(Math.max(100000, Math.min(2000000, +e.target.value || 100000)))}
          />
        </div>
        <input
          type="range" className="calc-slider"
          min={150000} max={1500000} step={5000}
          value={price}
          onChange={e => setPrice(+e.target.value)}
        />
        <div className="calc-slider-labels"><span>$150K</span><span>$1.5M</span></div>
      </div>

      <div className="calc-field">
        <label className="calc-label">How much can you put down?</label>
        <p className="calc-hint">More down = lower payment and usually better rates</p>
        <div className="calc-down-display">
          <span className="calc-down-pct">{downPct}%</span>
          <span className="calc-down-eq">=</span>
          <span className="calc-down-amt">{formatMoney(down)}</span>
        </div>
        <input
          type="range" className="calc-slider"
          min={3} max={40} step={1}
          value={downPct}
          onChange={e => setDownPct(+e.target.value)}
        />
        <div className="calc-slider-labels"><span>3%</span><span>40%</span></div>
      </div>

      <div className="calc-field">
        <label className="calc-label">Interest rate</label>
        <p className="calc-hint">Minneapolis rates today are roughly 6.5–7.5% — your lender will confirm</p>
        <div className="calc-chips">
          {PRESET_RATES.map(r => (
            <button
              key={r}
              className={`calc-chip${customRate === '' && rate === r ? ' active' : ''}`}
              onClick={() => handlePresetRate(r)}
            >
              {r}%
            </button>
          ))}
        </div>
        <div className="calc-custom-rate">
          <span className="calc-custom-rate-label">Custom rate</span>
          <div className="calc-custom-rate-wrap">
            <input
              type="number"
              className="calc-custom-rate-input"
              placeholder="e.g. 7.1"
              step="0.1"
              min="1"
              max="20"
              value={customRate}
              onChange={e => setCustomRate(e.target.value)}
            />
            <span className="calc-custom-rate-pct">%</span>
          </div>
        </div>
      </div>

      <div className="calc-field">
        <label className="calc-label">Loan term</label>
        <div className="calc-seg">
          {[30, 15].map(y => (
            <button key={y} className={`calc-seg-btn${term === y ? ' active' : ''}`} onClick={() => setTerm(y)}>
              {y}-year
            </button>
          ))}
        </div>
      </div>

      <div className="calc-result">
        <div className="calc-result-top">
          <span className="calc-result-label">Estimated monthly payment</span>
          <span className="calc-result-num">{formatMoney(monthly)}</span>
          <span className="calc-result-sub">principal & interest only</span>
        </div>

        <div className="calc-result-facts">
          <div className="calc-fact">
            <span className="calc-fact-num">{formatMoney(down)}</span>
            <span className="calc-fact-label">Down payment</span>
          </div>
          <div className="scores-fact-divider" />
          <div className="calc-fact">
            <span className="calc-fact-num">{formatMoney(firstMonthInterest)}</span>
            <span className="calc-fact-label">Month 1 interest</span>
          </div>
          <div className="scores-fact-divider" />
          <div className="calc-fact">
            <span className="calc-fact-num">{formatMoney(firstMonthEquity)}</span>
            <span className="calc-fact-label">Month 1 equity</span>
          </div>
        </div>

        <div className="calc-result-notes">
          <p className="calc-notes-heading">What else to know</p>
          <div className="calc-note-row">
            <span className="calc-note-label">Income to qualify (28% DTI)</span>
            <span className="calc-note-value">{formatMoney(incomeNeeded)}/yr</span>
          </div>
          <div className="calc-note-row">
            <span className="calc-note-label">HOA fees (varies by building)</span>
            <span className="calc-note-value">$300–$800+/mo</span>
          </div>
        </div>

        {user ? (
          <button className="calc-save-btn" onClick={handleSaveBudget}>
            {saveMsg || 'Save my budget'}
          </button>
        ) : (
          <p className="calc-login-hint">Sign in to save this to your account</p>
        )}
      </div>

    </div>
  )
}

// ── Lease Calculator ──────────────────────────────────────────────

const BASE_EXPENSES = [
  { id: 'groceries',      label: 'Groceries',              hint: 'Monthly food shopping' },
  { id: 'transportation', label: 'Transportation',          hint: 'Car, gas, transit, Uber, etc.' },
  { id: 'dining',         label: 'Dining & entertainment',  hint: 'Restaurants, bars, activities' },
  { id: 'subscriptions',  label: 'Subscriptions',           hint: 'Streaming, gym, apps, etc.' },
  { id: 'other',          label: 'Other expenses',          hint: 'Anything else recurring' },
]

function LeaseCalc() {
  const { user } = useAuth()
  const [income, setIncome] = useState(5000)
  const [saveMsg, setSaveMsg] = useState('')
  const [expenses, setExpenses] = useState({
    groceries: 300, transportation: 200, dining: 300, subscriptions: 100, other: 200,
  })
  const [customItems, setCustomItems] = useState([])
  const [newLabel, setNewLabel] = useState('')

  function addItem() {
    if (!newLabel.trim()) return
    setCustomItems(prev => [...prev, { id: Date.now(), label: newLabel.trim(), amount: 0 }])
    setNewLabel('')
  }

  function updateAmount(id, val) {
    setCustomItems(prev => prev.map(item => item.id === id ? { ...item, amount: Math.max(0, +val || 0) } : item))
  }

  function removeItem(id) {
    setCustomItems(prev => prev.filter(item => item.id !== id))
  }

  async function handleSaveBudget() {
    if (!user) return
    await supabase.from('saved_budgets').upsert({
      user_id: user.id,
      type: 'lease',
      data: { income, totalExpenses },
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    setSaveMsg('Saved!')
    setTimeout(() => setSaveMsg(''), 2500)
  }

  const baseTotal   = Object.values(expenses).reduce((a, b) => a + b, 0)
  const customTotal = customItems.reduce((a, b) => a + (b.amount || 0), 0)
  const totalExpenses = baseTotal + customTotal
  const remaining     = income - totalExpenses

  const safeMin    = Math.round(income * 0.25 / 50) * 50
  const safeMax    = Math.round(income * 0.28 / 50) * 50
  const stretchMin = Math.round(income * 0.30 / 50) * 50
  const stretchMax = Math.round(income * 0.33 / 50) * 50

  const leftAfterSafe = remaining - safeMin
  const tight = remaining < safeMin

  return (
    <div className="calc-wrap">

      <div className="calc-field">
        <label className="calc-label">Monthly take-home pay</label>
        <p className="calc-hint">After taxes — what actually hits your bank account</p>
        <div className="calc-money-input">
          <span className="calc-currency">$</span>
          <input
            type="number"
            className="calc-num-input"
            value={income}
            onChange={e => setIncome(Math.max(1000, +e.target.value || 1000))}
          />
          <span className="calc-per-mo">/mo</span>
        </div>
        <input
          type="range" className="calc-slider"
          min={2000} max={20000} step={100}
          value={income}
          onChange={e => setIncome(+e.target.value)}
        />
        <div className="calc-slider-labels"><span>$2K</span><span>$20K</span></div>
      </div>

      <div className="calc-field">
        <label className="calc-label">Your monthly expenses (not counting rent)</label>
        <p className="calc-hint">The more accurate, the better your recommendation</p>

        {BASE_EXPENSES.map(f => (
          <div key={f.id} className="calc-expense-row">
            <div>
              <p className="calc-expense-label">{f.label}</p>
              <p className="calc-expense-hint">{f.hint}</p>
            </div>
            <div className="calc-expense-input-wrap">
              <span className="calc-expense-dollar">$</span>
              <input
                type="number"
                className="calc-expense-input"
                value={expenses[f.id]}
                min={0}
                onChange={e => setExpenses(prev => ({ ...prev, [f.id]: Math.max(0, +e.target.value || 0) }))}
              />
            </div>
          </div>
        ))}

        {customItems.map(item => (
          <div key={item.id} className="calc-expense-row custom">
            <div className="calc-custom-label-wrap">
              <p className="calc-expense-label">{item.label}</p>
              <button className="calc-remove-btn" onClick={() => removeItem(item.id)}>Remove</button>
            </div>
            <div className="calc-expense-input-wrap">
              <span className="calc-expense-dollar">$</span>
              <input
                type="number"
                className="calc-expense-input"
                value={item.amount}
                min={0}
                onChange={e => updateAmount(item.id, e.target.value)}
              />
            </div>
          </div>
        ))}

        <div className="calc-add-item">
          <input
            type="text"
            className="calc-add-label-input"
            placeholder="Add an expense (e.g. student loans)"
            value={newLabel}
            onChange={e => setNewLabel(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addItem()}
          />
          <button className="calc-add-btn" onClick={addItem}>+ Add</button>
        </div>

        <div className="calc-expenses-total">
          <span>Total non-rent expenses</span>
          <strong>{formatMoney(totalExpenses)}/mo</strong>
        </div>
      </div>

      <div className="calc-result">
        {tight ? (
          <p className="calc-tight-warning">
            Your expenses are high relative to your income. Consider trimming before committing to rent — or look for roommates.
          </p>
        ) : (
          <>
            <div className="calc-rent-ranges">
              <div className="calc-range-row">
                <div className="calc-range-left">
                  <span className="calc-range-badge safe">Safe</span>
                  <span className="calc-range-desc">Comfortable — savings stay healthy</span>
                </div>
                <span className="calc-range-num safe">{formatMoney(safeMin)}–{formatMoney(safeMax)}</span>
              </div>
              <div className="calc-range-row">
                <div className="calc-range-left">
                  <span className="calc-range-badge stretch">Stretch</span>
                  <span className="calc-range-desc">Doable — tighter month-to-month</span>
                </div>
                <span className="calc-range-num stretch">{formatMoney(stretchMin)}–{formatMoney(stretchMax)}</span>
              </div>
            </div>
            <div className="calc-result-notes">
              <p className="calc-notes-heading">At the safe range</p>
              <div className="calc-note-row">
                <span className="calc-note-label">Rent</span>
                <span className="calc-note-value">{formatMoney(safeMin)}/mo</span>
              </div>
              <div className="calc-note-row">
                <span className="calc-note-label">Left for savings & spending</span>
                <span className="calc-note-value">{formatMoney(leftAfterSafe)}/mo</span>
              </div>
            </div>

            {user ? (
              <button className="calc-save-btn" onClick={handleSaveBudget}>
                {saveMsg || 'Save my budget'}
              </button>
            ) : (
              <p className="calc-login-hint">Sign in to save this to your account</p>
            )}
          </>
        )}
      </div>

    </div>
  )
}

// ── BuyLeaseTab ───────────────────────────────────────────────────

export default function BuyLeaseTab() {
  const [activeTab, setActiveTab] = useState('buy')

  return (
    <div className="buylease-tab">

      <div className="around-header">
        <p className="section-eyebrow">DRG</p>
        <h2 className="section-title">Buy or Lease</h2>
      </div>

      <div className="bl-tabs">
        <button className={`bl-tab-btn${activeTab === 'buy' ? ' active' : ''}`} onClick={() => setActiveTab('buy')}>
          Buying
        </button>
        <button className={`bl-tab-btn${activeTab === 'lease' ? ' active' : ''}`} onClick={() => setActiveTab('lease')}>
          Leasing
        </button>
      </div>

      {activeTab === 'buy'   && <BuyCalc />}
      {activeTab === 'lease' && <LeaseCalc />}

    </div>
  )
}
