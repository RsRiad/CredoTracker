import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'No session' }, { status: 200 })

    // Check if there's an open Login without a matching Logout
    const { data: lastLog } = await supabase
      .from('activity_logs')
      .select('action, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    // Fetch profile to get role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    // Only record logout if the last action was Login (no duplicate logouts)
    if (lastLog?.action === 'Login') {
      if (profile?.role === 'intern') {
        await supabase.from('interns').update({ status: 'away' }).eq('id', user.id)
      } else if (profile?.role === 'employee') {
        await supabase.from('employees').update({ status: 'away' }).eq('id', user.id)
      }

      await supabase.from('activity_logs').insert({
        user_id: user.id,
        action: 'Logout',
        ip_address: '127.0.0.1',
      })
    }

    await supabase.auth.signOut()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 200 })
  }
}
