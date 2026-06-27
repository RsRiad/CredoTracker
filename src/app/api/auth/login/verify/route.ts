import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: Request) {
  try {
    const { email, password, otp } = await request.json()

    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email and OTP are required' },
        { status: 400 }
      )
    }

    const adminClient = createAdminClient()
    const { data: userProfile } = await adminClient
      .from('profiles')
      .select('role')
      .eq('email', email)
      .maybeSingle()

    let verifiedUser = null
    const supabase = await createClient()

    if (userProfile?.role === 'admin') {
      const { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'email'
      })

      if (verifyError || !verifyData.user) {
        return NextResponse.json(
          { error: verifyError?.message || 'Invalid or expired verification code.' },
          { status: 400 }
        )
      }
      verifiedUser = verifyData.user
    } else {
      if (!password) {
        return NextResponse.json(
          { error: 'Password is required' },
          { status: 400 }
        )
      }

      // Authenticate credentials to get user object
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

      const otpCode = authData.user.user_metadata?.otp_code
      const otpExpiresAt = authData.user.user_metadata?.otp_expires_at

      if (!otpCode || !otpExpiresAt) {
        return NextResponse.json(
          { error: 'No OTP code has been generated. Please log in again.' },
          { status: 400 }
        )
      }

      if (otp !== otpCode) {
        return NextResponse.json(
          { error: 'Invalid verification code.' },
          { status: 400 }
        )
      }

      if (Date.now() > otpExpiresAt) {
        return NextResponse.json(
          { error: 'Verification code has expired. Please log in again.' },
          { status: 400 }
        )
      }

      // Clear OTP metadata
      await adminClient.auth.admin.updateUserById(authData.user.id, {
        user_metadata: {
          ...authData.user.user_metadata,
          otp_code: null,
          otp_expires_at: null,
        }
      })

      // Now log in with cookie-based client so cookies are written for this session
      const { data: sessionData, error: sessionError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (sessionError || !sessionData.user) {
        return NextResponse.json(
          { error: sessionError?.message || 'Failed to establish session' },
          { status: 500 }
        )
      }
      verifiedUser = sessionData.user
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', verifiedUser.id)
      .single()

    // Record login activity
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip')
      || '127.0.0.1'

    await supabase.from('activity_logs').insert({
      user_id: verifiedUser.id,
      action: 'Login',
      ip_address: ip,
    })

    // Update status to active in role table using admin client (bypassing RLS)
    if (profile?.role === 'intern') {
      await adminClient.from('interns').update({ status: 'active' }).eq('id', verifiedUser.id)
    } else if (profile?.role === 'employee') {
      await adminClient.from('employees').update({ status: 'active' }).eq('id', verifiedUser.id)
    }

    return NextResponse.json({
      user: verifiedUser,
      profile,
    })
  } catch (error) {
    console.error('Verify error:', error)
    return NextResponse.json(
      { error: 'An error occurred during verification' },
      { status: 500 }
    )
  }
}
