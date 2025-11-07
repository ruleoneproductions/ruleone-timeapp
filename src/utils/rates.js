export const MULTIPLIERS = { BHR: 1, X15: 1.5, X2: 2 }
export const toMinutes = (h,m=0)=>h*60+m
export const minutesBetween = (start,end)=>{ if(end<start) end+=1440; return end-start }
export function computePay({ inMin, outMin, breaksMin, rate, travel, bankHoliday, nightStart=22*60, nightEnd=6*60 }){
  const start=inMin, end=outMin
  const windows=[]; if(bankHoliday) windows.push({start:0,end:1440,label:'X2'})
  if(travel && !bankHoliday) windows.push({start:0,end:1440,label:'X15'})
  if(!bankHoliday) windows.push({start:nightStart,end:nightEnd,label:'X15'})
  const chunks=[]; let cursor=0
  while(cursor<minutesBetween(start,end)){
    const t=(start+cursor)%1440; let label='BHR'
    for(const w of windows){ const inW = w.start<=w.end ? t>=w.start && t<w.end : t>=w.start || t<w.end; if(inW){label=w.label;break}}
    const boundaries=[...windows.map(w=>(((w.end - t)+1440)%1440)||1440), (((end-(start+cursor))+1440)%1440)||minutesBetween(start,end)-cursor]
    const delta=Math.min(...boundaries); chunks.push({label,minutes:delta}); cursor+=delta
  }
  let remainingBreak=breaksMin; for(let i=chunks.length-1;i>=0&&remainingBreak>0;i--){ const take=Math.min(chunks[i].minutes,remainingBreak); chunks[i].minutes-=take; remainingBreak-=take }
  const totals={BHR:0,X15:0,X2:0}; chunks.forEach(c=>totals[c.label]+=c.minutes)
  const pay=(totals.BHR/60)*rate + (totals.X15/60)*rate*MULTIPLIERS.X15 + (totals.X2/60)*rate*MULTIPLIERS.X2
  return { totals, pay, chunks }
}
