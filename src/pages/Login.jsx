import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Logo } from '../components/Brand'
export default function Login(){
  const [email,setEmail] = useState('')
  const [sent,setSent] = useState(false)
  const send = async ()=>{
    const { error } = await supabase.auth.signInWithOtp({ email, options:{ emailRedirectTo: window.location.origin } })
    if(!error) setSent(true); else alert(error.message)
  }
  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50'>
      <div className='p-6 rounded-2xl shadow bg-white w-full max-w-md space-y-4'>
        <Logo/>
        <h1 className='text-2xl font-title text-emerald font-semibold'>Sign in</h1>
        {sent ? <p>Check your email for a magic link.</p> : (<>
          <input className='border rounded-xl w-full px-3 py-2' placeholder='you@ruleone...' value={email} onChange={e=>setEmail(e.target.value)} />
          <button onClick={send} className='px-4 py-2 rounded-xl text-white' style={{background:'#23423d'}}>Send magic link</button>
        </>)}
      </div>
    </div>
  )
}
