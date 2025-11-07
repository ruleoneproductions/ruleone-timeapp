import React from 'react'
import { BRAND } from './Brand'
export default function Ring({ totals }){
  const circumference = 2 * Math.PI * 80
  const sum = (totals?.BHR||0) + (totals?.X15||0) + (totals?.X2||0)
  const segments = [
    { label: 'BHR',  value: totals?.BHR||0,  color: BRAND.emerald },
    { label: 'x1.5', value: totals?.X15||0,  color: BRAND.rulegreen },
    { label: 'x2',   value: totals?.X2||0,   color: BRAND.pink },
  ]
  let offset = 0
  return (
    <svg viewBox='0 0 220 220' className='w-56 h-56'>
      <circle cx='110' cy='110' r='80' className='fill-none' stroke='#E5E7EB' strokeWidth='24' />
      {segments.map(s=>{
        const len = sum ? (s.value / sum) * circumference : 0
        const dasharray = `${len} ${circumference - len}`
        const el = (<circle key={s.label} cx='110' cy='110' r='80' className='fill-none'
            stroke={s.color} strokeWidth='24' strokeDasharray={dasharray}
            strokeDashoffset={-offset} strokeLinecap='butt'/>)
        offset+=len; return el
      })}
      <text x='110' y='110' textAnchor='middle' dominantBaseline='central' className='text-sm' fill='#374151'>
        {sum ? `${(sum/60).toFixed(2)} h` : '0 h'}
      </text>
    </svg>
  )
}
