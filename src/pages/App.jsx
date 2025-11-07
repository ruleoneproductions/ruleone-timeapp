import React, { useEffect, useMemo, useState } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { BRAND, Logo } from '../components/Brand'
import Ring from '../components/Ring'
import { computePay, toMinutes } from '../utils/rates'
import * as XLSX from 'xlsx'
import { mapRowsToFinanceTimesheets } from '../finance/export-mapper'

function Guard({ children }){
  const [user,setUser]=useState(null)
  const nav = useNavigate()
  useEffect(()=>{
    supabase.auth.getUser().then(({data})=>{
      if(!data.user){ nav('/login') } else { setUser(data.user) }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e,session)=>{
      if(!session?.user){ nav('/login') } else { setUser(session.user) }
    })
    return ()=> sub.subscription.unsubscribe()
  },[])
  if(!user) return null
  return children
}

function ExportPanel({ rows }){
  const exportCSV = async ()=>{
    const mapped = await mapRowsToFinanceTimesheets(rows)
    const headers = Object.keys(mapped[0]||{})
    const csv = [headers.join(','), ...mapped.map(r => headers.map(h => String(r[h]).replaceAll('"','""')).map(v => v.includes(',')?`"${v}"`:v).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}))
    const a=document.createElement('a'); a.href=url; a.download='ruleone_timesheets.csv'; a.click(); URL.revokeObjectURL(url)
  }
  const exportXLSX = async ()=>{
    const mapped = await mapRowsToFinanceTimesheets(rows)
    const ws = XLSX.utils.json_to_sheet(mapped); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Timesheets')
    const wbout = XLSX.write(wb, { type:'array', bookType:'xlsx' }); const url = URL.createObjectURL(new Blob([wbout],{type:'application/octet-stream'}))
    const a=document.createElement('a'); a.href=url; a.download='ruleone_timesheets.xlsx'; a.click(); URL.revokeObjectURL(url)
  }
  return (<div className='p-4 rounded-2xl shadow bg-white space-y-2'>
    <h2 className='text-lg font-semibold'>Export</h2>
    <div className='flex gap-2 pt-1'>
      <button onClick={exportCSV} className='px-4 py-2 rounded-xl text-white' style={{background: BRAND.emerald}}>CSV</button>
      <button onClick={exportXLSX} className='px-4 py-2 rounded-xl border' style={{borderColor: BRAND.emerald, color: BRAND.emerald}}>XLSX</button>
    </div>
  </div>)
}

function FreelancerView(){
  const [rate,setRate] = useState(22.5)
  const [inTime,setInTime] = useState('07:00')
  const [outTime,setOutTime]= useState('17:00')
  const [breaks,setBreaks] = useState(45)
  const [travel,setTravel] = useState(false)
  const [bankHoliday,setBankHoliday] = useState(false)

  const inMin = useMemo(()=>{ const [h,m]=inTime.split(':').map(Number); return toMinutes(h,m) },[inTime])
  const outMin = useMemo(()=>{ const [h,m]=outTime.split(':').map(Number); return toMinutes(h,m) },[outTime])
  const { totals, pay } = useMemo(()=>computePay({ inMin, outMin, breaksMin: breaks, rate, travel, bankHoliday }), [inMin,outMin,breaks,rate,travel,bankHoliday])

  const submit = async()=>{
    const { data: { user } } = await supabase.auth.getUser()
    const nowDate = new Date().toISOString().slice(0,10)
    const { error } = await supabase.from('timesheets').insert({
      freelancer_id: user.id,
      clock_in: new Date(`${nowDate}T${inTime}:00Z`).toISOString(),
      clock_out: new Date(`${nowDate}T${outTime}:00Z`).toISOString(),
      breaks_min: breaks,
      travel: travel,
      status: 'pending'
    })
    if(error) alert(error.message); else alert('Submitted!')
  }

  const rows=[{
    date: new Date().toISOString().slice(0,10),
    project_name: 'Demo',
    freelancer_name: 'You',
    clock_in: inTime,
    clock_out: outTime,
    breaks_m: breaks,
    bhr_h:(totals.BHR/60),
    x15_h:(totals.X15/60),
    x2_h:(totals.X2/60),
    rate: rate,
    travel,
    bankHoliday,
    approved: false,
    notes: travel ? 'Travel shift' : ''
  }]

  return (<div className='grid md:grid-cols-2 gap-6'>
    <div className='p-4 rounded-2xl shadow bg-white space-y-4'>
      <h2 className='text-2xl font-title text-emerald font-semibold'>Your shift</h2>
      <div className='flex items-center justify-center'><Ring totals={totals}/></div>
      <div className='space-y-2'>
        <div className='flex items-center gap-2'><span className='text-sm w-28 text-emerald/80'>Clock-in</span><input type='time' className='border rounded-xl px-2 py-1' value={inTime} onChange={e=>setInTime(e.target.value)}/></div>
        <div className='flex items-center gap-2'><span className='text-sm w-28 text-emerald/80'>Clock-out</span><input type='time' className='border rounded-xl px-2 py-1' value={outTime} onChange={e=>setOutTime(e.target.value)}/></div>
        <div className='flex items-center gap-2'><span className='text-sm w-28 text-emerald/80'>Breaks</span><input type='number' className='border rounded-xl px-2 py-1 w-24' value={breaks} onChange={e=>setBreaks(parseInt(e.target.value||'0'))}/><span className='text-sm'>mins</span></div>
        <label className='flex items-center gap-2'><input type='checkbox' checked={travel} onChange={e=>setTravel(e.target.checked)}/><span className='text-sm'>Travel shift (x1.5)</span></label>
        <label className='flex items-center gap-2'><input type='checkbox' checked={bankHoliday} onChange={e=>setBankHoliday(e.target.checked)}/><span className='text-sm'>Bank holiday (x2)</span></label>
      </div>
      <div className='pt-2 border-t space-y-1'>
        <div className='flex justify-between text-sm font-medium items-center gap-2'><span>Base hourly rate</span><input type='number' className='border rounded-xl px-2 py-1 w-28' value={rate} onChange={e=>setRate(parseFloat(e.target.value||'0'))}/></div>
        <div className='flex justify-between text-sm'><span>BHR</span><span>{(totals.BHR/60).toFixed(2)} h</span></div>
        <div className='flex justify-between text-sm'><span>BHR x1.5</span><span>{(totals.X15/60).toFixed(2)} h</span></div>
        <div className='flex justify-between text-sm'><span>BHR x2</span><span>{(totals.X2/60).toFixed(2)} h</span></div>
        <div className='flex justify-between text-base font-semibold pt-1'><span>Estimated total</span><span>£{pay.toFixed(2)}</span></div>
      </div>
      <div className='pt-3'><button onClick={submit} className='px-4 py-2 rounded-xl text-white' style={{background: BRAND.emerald}}>Submit for approval</button></div>
    </div>
    <ExportPanel rows={rows}/>
  </div>)
}

function PMView(){
  const [items,setItems] = useState([])
  const load = async()=>{
    const { data, error } = await supabase.from('timesheets').select('id, clock_in, clock_out, breaks_min, travel, status').eq('status','pending').limit(50)
    if(error) alert(error.message); else setItems(data)
  }
  useEffect(()=>{ load() },[])
  const approve = async (id)=>{
    const { error } = await supabase.from('timesheets').update({ status:'approved' }).eq('id', id)
    if(error) alert(error.message); else setItems(items.filter(i=>i.id!==id))
  }
  return (<div className='p-4 rounded-2xl shadow bg-white'>
    <h2 className='text-2xl font-title text-emerald font-semibold mb-3'>PM Approvals</h2>
    <button onClick={load} className='px-3 py-1.5 rounded-xl border mb-3' style={{borderColor: BRAND.emerald, color: BRAND.emerald}}>Refresh</button>
    <div className='divide-y'>
      {items.map(i=>(
        <div key={i.id} className='py-3 flex items-center justify-between'>
          <div>
            <div className='font-medium'>{i.id.slice(0,8)}…</div>
            <div className='text-sm text-gray-600'>
              {new Date(i.clock_in).toLocaleTimeString('en-GB',{timeZone:'Europe/London'})}
              {" – "}
              {new Date(i.clock_out).toLocaleTimeString('en-GB',{timeZone:'Europe/London'})}
              {i.travel?' · Travel':''}
            </div>
          </div>
          <div className='flex gap-2'>
            <button className='px-3 py-1.5 rounded-xl text-white' style={{background: BRAND.emerald}} onClick={()=>approve(i.id)}>Approve</button>
            <button className='px-3 py-1.5 rounded-xl border' style={{borderColor: BRAND.emerald, color: BRAND.emerald}}>Request change</button>
          </div>
        </div>
      ))}
    </div>
  </div>)
}

export default function App(){
  const nav = useNavigate()
  const signOut = async()=>{ await supabase.auth.signOut(); nav('/login') }
  return (
    <Guard>
      <div className='min-h-screen p-6 md:p-10' style={{background: BRAND.bg}}>
        <div className='max-w-6xl mx-auto space-y-8'>
          <header className='flex items-center justify-between'>
            <Logo/>
            <div className='flex items-center gap-3'>
              <Link to='/' className='underline'>Freelancer</Link>
              <Link to='/pm' className='underline'>PM</Link>
              <button onClick={signOut} className='px-3 py-1.5 rounded-xl border' style={{borderColor: BRAND.emerald, color: BRAND.emerald}}>Sign out</button>
            </div>
          </header>
          <Routes>
            <Route index element={<FreelancerView/>} />
            <Route path='pm' element={<PMView/>} />
          </Routes>
        </div>
      </div>
    </Guard>
  )
}
