import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  let user = null
  try {
    const { data } = await supabase.auth.getUser()
    user = data.user
  } catch (error) {
    console.error('Supabase auth error (getUser):', error)
  }

  if (!user
    && !request.nextUrl.pathname.startsWith('/login')
    && !request.nextUrl.pathname.startsWith('/api/auth')
    && !request.nextUrl.pathname.startsWith('/api/seed')
    && request.nextUrl.pathname !== '/'
  ) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user) {
    try {
      const { data: profile } = await supabase
        .from('profiles').select('role').eq('id', user.id).single()

      if (profile) {
        const path = request.nextUrl.pathname
        if (profile.role === 'intern' && path.startsWith('/admin')) {
          return NextResponse.redirect(new URL('/intern', request.url))
        }
        if (profile.role === 'employee' && path.startsWith('/admin')) {
          return NextResponse.redirect(new URL('/employee', request.url))
        }
        if ((profile.role === 'admin') && (path.startsWith('/intern') || path.startsWith('/employee'))) {
          return NextResponse.redirect(new URL('/admin/dashboard', request.url))
        }
      }
    } catch (error) {
      console.error('Supabase profile query error:', error)
    }
  }

  return supabaseResponse
}
