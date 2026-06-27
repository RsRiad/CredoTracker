import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Lightweight beacon endpoint for tab-close logout.
 * navigator.sendBeacon() sends a POST with the body as a Blob/FormData/string.
 * We accept the user ID + role in the body so we don't need cookies (which may
 * not be available in beacon requests depending on browser).
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const params = new URLSearchParams(body)
    const userId = params.get('userId')
    const role = params.get('role')

    if (!userId || !role) {
      return NextResponse.json({ error: 'Missing userId or role' }, { status: 400 })
    }

    const adminClient = createAdminClient()

    // Check if the last action was already a Logout (prevent duplicates from page refreshes/navigation)
    const { data: lastLog } = await adminClient
      .from('activity_logs')
      .select('action')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (lastLog?.action === 'Logout') {
      // Already logged out — skip duplicate
      return NextResponse.json({ success: true })
    }

    // Update status to 'away'
    if (role === 'intern') {
      await adminClient.from('interns').update({ status: 'away' }).eq('id', userId)
    } else if (role === 'employee') {
      await adminClient.from('employees').update({ status: 'away' }).eq('id', userId)
    }

    // Record logout activity
    await adminClient.from('activity_logs').insert({
      user_id: userId,
      action: 'Logout',
      ip_address: '127.0.0.1',
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Beacon logout error:', error)
    return NextResponse.json({ error: 'Beacon logout failed' }, { status: 500 })
  }
}
