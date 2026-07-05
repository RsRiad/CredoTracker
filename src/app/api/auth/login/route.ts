import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()
    const { data: userProfile } = await adminClient
      .from('profiles')
      .select('id, role')
      .eq('email', email)
      .maybeSingle()

    if (userProfile?.role === 'admin') {
      if (!password) {
        return NextResponse.json(
          { error: 'Password is required' },
          { status: 400 }
        )
      }

      // 1. Authenticate using entered password via adminClient to avoid setting cookie session yet
      const { data: authData, error: authError } = await adminClient.auth.signInWithPassword({
        email,
        password,
      })

      if (authError || !authData.user) {
        return NextResponse.json(
          { error: authError?.message || 'Authentication failed' },
          { status: 401 }
        )
      }

      // 2. Trigger Supabase's signInWithOtp for sending OTP code/magic link
      const supabase = await createClient()
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${new URL(request.url).origin}/api/auth/callback`,
        }
      })

      if (otpError) {
        return NextResponse.json(
          { error: otpError.message },
          { status: 500 }
        )
      }

      return NextResponse.json({
        otpRequired: true,
      })
    }

    if (!password) {
      return NextResponse.json(
        { error: 'Password is required' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      )
    }

    // Run post-login operations in parallel for speed
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip')
      || '127.0.0.1'

    const [profileResult] = await Promise.all([
      // Fetch profile
      supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single(),
      // Record login activity
      supabase.from('activity_logs').insert({
        user_id: data.user.id,
        action: 'Login',
        ip_address: ip,
      }),
    ])

    const profile = profileResult.data

    // Update status to active (fire-and-forget, don't block the response)
    if (profile?.role === 'intern') {
      adminClient.from('interns').update({ status: 'active' }).eq('id', data.user.id).then(() => {})
    } else if (profile?.role === 'employee') {
      adminClient.from('employees').update({ status: 'active' }).eq('id', data.user.id).then(() => {})
    }

    return NextResponse.json({
      user: data.user,
      profile,
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'An error occurred during login' },
      { status: 500 }
    )
  }
}
