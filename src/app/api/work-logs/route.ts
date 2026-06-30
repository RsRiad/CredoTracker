import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Type definition matching DB structure
interface WorkLogInsert {
  user_id: string
  date: string
  work_type: string
  description: string
  output: string
  company_benefit: string
  attachment_url?: string
}

interface DBProfile {
  name: string | null
  avatar: string | null
  role: string | null
  employees: { team: string | null }[] | { team: string | null } | null
  interns: { role_title: string | null }[] | { role_title: string | null } | null
}

interface DBWorkLog {
  id: string
  user_id: string
  date: string
  work_type: string
  description: string
  output: string
  company_benefit: string
  attachment_url: string | null
  is_editable: boolean
  created_at: string
  profiles: DBProfile | DBProfile[] | null
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const team = searchParams.get("team")
    const workType = searchParams.get("workType")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const search = searchParams.get("search")

    // Retrieve profile details to check role and team
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin"

    // Construct select query joining user profiles
    let query = supabase
      .from("work_logs")
      .select(`
        id,
        user_id,
        date,
        work_type,
        description,
        output,
        company_benefit,
        attachment_url,
        is_editable,
        created_at,
        profiles!user_id (
          name,
          avatar,
          role,
          employees!id (
            team
          ),
          interns!id (
            role_title
          )
        )
      `)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })

    // Non-admin can see everything but filter logic
    if (userId) {
      query = query.eq("user_id", userId)
    }

    if (workType && workType !== "All") {
      query = query.eq("work_type", workType)
    }

    if (startDate) {
      query = query.gte("date", startDate)
    }

    if (endDate) {
      query = query.lte("date", endDate)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Filter by team department and keyword search in memory if requested
    // (PostgREST joining filters can be complex, doing it in memory is extremely safe and fast for this scale)
    let logs = (data || []).map((item: DBWorkLog) => {
      const p = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles
      const emps = p?.employees
      const empInfo = Array.isArray(emps) ? emps[0] : emps
      const ints = p?.interns
      const internInfo = Array.isArray(ints) ? ints[0] : ints
      
      return {
        id: item.id,
        userId: item.user_id,
        userName: p?.name || "Unknown",
        userAvatar: p?.avatar || "",
        userRole: p?.role || "employee",
        userTeam: empInfo?.team || (internInfo ? "Intern" : "Development"),
        date: item.date,
        timestamp: new Date(item.created_at).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }),
        workType: item.work_type,
        description: item.description,
        output: item.output,
        companyBenefit: item.company_benefit,
        attachmentUrl: item.attachment_url || undefined,
        isEditable: item.is_editable,
      }
    })

    if (team && team !== "All") {
      logs = logs.filter(l => l.userTeam === team)
    }

    if (search && search.trim()) {
      const q = search.toLowerCase()
      logs = logs.filter(l => 
        l.userName.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.output.toLowerCase().includes(q) ||
        l.companyBenefit.toLowerCase().includes(q)
      )
    }

    return NextResponse.json({ data: logs })
  } catch (error) {
    console.error("GET /api/work-logs error:", error)
    return NextResponse.json({ error: "Failed to fetch work logs" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { workType, description, output, companyBenefit, attachmentUrl } = body

    if (!workType || !description || !output || !companyBenefit) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Determine target log date (User's company timezone - local date)
    // We store the log date as YYYY-MM-DD
    const todayStr = new Date().toISOString().split("T")[0]

    // Verify duplicate submission for today
    const { data: existingLog, error: checkError } = await supabase
      .from("work_logs")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", todayStr)
      .maybeSingle()

    if (checkError) {
      return NextResponse.json({ error: checkError.message }, { status: 500 })
    }

    if (existingLog) {
      return NextResponse.json(
        { error: "You have already submitted a work log for today. You can edit your existing log." },
        { status: 409 }
      )
    }

    // Insert log
    const { data, error } = await supabase
      .from("work_logs")
      .insert({
        user_id: user.id,
        date: todayStr,
        work_type: workType,
        description,
        output,
        company_benefit: companyBenefit,
        attachment_url: attachmentUrl || null,
        is_editable: true
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data, message: "Work log saved successfully" })
  } catch (error) {
    console.error("POST /api/work-logs error:", error)
    return NextResponse.json({ error: "Failed to save work log" }, { status: 500 })
  }
}
