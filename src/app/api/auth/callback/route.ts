import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { EmailOtpType } from '@supabase/supabase-js'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type')

  let user = null
  const supabase = await createClient()

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error && data?.user) {
      user = data.user
    }
  } else if (token_hash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash,
    })
    if (!error && data?.user) {
      user = data.user
    }
  }

  if (user) {
    // Fetch user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (profile) {
      const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()
      
      // Record login activity
      const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
        || request.headers.get('x-real-ip')
        || '127.0.0.1'

      await adminClient.from('activity_logs').insert({
        user_id: user.id,
        action: 'Login',
        ip_address: ip,
      })

      // Update status to active in role table using admin client (bypassing RLS)
      if (profile.role === 'intern') {
        await adminClient.from('interns').update({ status: 'active' }).eq('id', user.id)
      } else if (profile.role === 'employee') {
        await adminClient.from('employees').update({ status: 'active' }).eq('id', user.id)
      }

      // Redirect to their dashboard based on role
      if (profile.role === 'admin') {
        return NextResponse.redirect(`${origin}/admin/dashboard`)
      } else if (profile.role === 'employee') {
        return NextResponse.redirect(`${origin}/employee`)
      } else if (profile.role === 'intern') {
        return NextResponse.redirect(`${origin}/intern`)
      }
    } else {
      // Fallback: If no profile exists but the email is the admin email, create it
      if (user.email === 'credosis.admin@gmail.com') {
        await supabase.from('profiles').insert({
          id: user.id,
          email: user.email,
          name: 'Admin User',
          role: 'admin',
          avatar: user.user_metadata?.avatar_url,
          phone: '+1 (555) 000-0000'
        })
        return NextResponse.redirect(`${origin}/admin/dashboard`)
      }
      
      // Return to login with error
      return NextResponse.redirect(`${origin}/login?error=no_profile`)
    }
  }

  // Fallback redirect to login
  return NextResponse.redirect(`${origin}/login`)
}
