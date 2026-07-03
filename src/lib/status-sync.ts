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

  // Fetch all user IDs who had activity since the cutoff
  const userIds = users.map(u => u.id)
  const { data: recentLogs } = await supabase
    .from('activity_logs')
    .select('user_id')
    .in('user_id', userIds)
    .gte('created_at', cutoff)

  const activeUserIds = new Set(recentLogs?.map(log => log.user_id) || [])

  // Identify users with no activity since the cutoff and batch update them to inactive
  const inactiveUserIds = userIds.filter(id => !activeUserIds.has(id))

  if (inactiveUserIds.length > 0) {
    await supabase
      .from(table)
      .update({ status: 'inactive' })
      .in('id', inactiveUserIds)
  }
}
