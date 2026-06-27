import { SupabaseClient } from '@supabase/supabase-js'

export async function syncInactiveStatuses(supabase: SupabaseClient, role: 'intern' | 'employee') {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const table = role === 'intern' ? 'interns' : 'employees'

  // Fetch all users of this role who are currently 'active' or 'away'
  const { data: users } = await supabase
    .from(table)
    .select('id, status')
    .neq('status', 'inactive')

  if (!users || users.length === 0) return

  for (const user of users) {
    // Fetch the most recent activity log
    const { data: lastLog } = await supabase
      .from('activity_logs')
      .select('created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    // If there is no activity log or the last action was more than 24 hours ago, set to inactive
    if (!lastLog || new Date(lastLog.created_at) < new Date(cutoff)) {
      await supabase
        .from(table)
        .update({ status: 'inactive' })
        .eq('id', user.id)
    }
  }
}
