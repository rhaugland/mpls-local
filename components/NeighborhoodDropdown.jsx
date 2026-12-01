'use client'

import { useState, useEffect, useRef } from 'react'
import { NEIGHBORHOODS } from '@/data/neighborhoods'

export default function NeighborhoodDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div className="nbhd-dd" ref={ref}>
      <button className="nbhd-dd-trigger" onClick={() => setOpen(o => !o)}>
        {value.name}
        <svg
          width="12" height="12" viewBox="0 0 12 12" fill="none"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
        >
          <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div className="nbhd-dd-menu">
          {NEIGHBORHOODS.map(n => (
            <button
              key={n.id}
              className={`nbhd-dd-item${value.id === n.id ? ' active' : ''}`}
              onClick={() => { onChange(n); setOpen(false) }}
            >
              {n.name}
              {value.id === n.id && (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 7L5.5 10.5L12 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
