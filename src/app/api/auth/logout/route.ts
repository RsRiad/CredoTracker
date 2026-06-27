import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST() {
  try {
    const supabase = await createClient()
    const adminClient = createAdminClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      // Fetch profile to get role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role === 'intern') {
        await adminClient.from('interns').update({ status: 'away' }).eq('id', user.id)
      } else if (profile?.role === 'employee') {
        await adminClient.from('employees').update({ status: 'away' }).eq('id', user.id)
      }

      // Only record logout if last action was Login (prevent duplicate from beacon)
      const { data: lastLog } = await adminClient
        .from('activity_logs')
        .select('action')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (lastLog?.action !== 'Logout') {
        await adminClient.from('activity_logs').insert({
          user_id: user.id,
          action: 'Logout',
          ip_address: '127.0.0.1',
        })
      }
    }

    const { error } = await supabase.auth.signOut()

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'An error occurred during logout' },
      { status: 500 }
    )
  }
}
