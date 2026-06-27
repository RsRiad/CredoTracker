import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Called on page load to mark the user as 'active'.
 * This undoes the beacon logout if the user only refreshed the page.
 */
export async function POST() {
  try {
    const supabase = await createClient()
    const adminClient = createAdminClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Fetch profile to get role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role === 'intern') {
      await adminClient.from('interns').update({ status: 'active' }).eq('id', user.id)
    } else if (profile?.role === 'employee') {
      await adminClient.from('employees').update({ status: 'active' }).eq('id', user.id)
    }

    // Clean up stale Logout entries created by beacon during page refresh/navigation.
    // If the last log is a Logout within the last 10 seconds, it was a false beacon — delete it.
    if (profile?.role === 'intern' || profile?.role === 'employee') {
      const { data: lastLog } = await adminClient
        .from('activity_logs')
        .select('id, action, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (lastLog?.action === 'Logout') {
        const logAge = Date.now() - new Date(lastLog.created_at).getTime()
        if (logAge < 10_000) {
          // This was a false beacon logout from a page refresh — remove it
          await adminClient.from('activity_logs').delete().eq('id', lastLog.id)
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Heartbeat error:', error)
    return NextResponse.json({ error: 'Heartbeat failed' }, { status: 500 })
  }
}
