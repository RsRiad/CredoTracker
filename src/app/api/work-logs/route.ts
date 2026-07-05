import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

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

    // Construct dynamic select query joining profiles and sub-tables
    let selectClause = `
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
    `

    if (team && team !== "All") {
      if (team === "Intern") {
        selectClause += `
          profiles!user_id!inner (
            name,
            avatar,
            role,
            interns!id!inner (
              role_title
            )
          )
        `
      } else {
        selectClause += `
          profiles!user_id!inner (
            name,
            avatar,
            role,
            employees!id!inner (
              team
            )
          )
        `
      }
    } else {
      selectClause += `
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
      `
    }

    let query = supabase
      .from("work_logs")
      .select(selectClause)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })

    // Database-level filters
    if (userId) {
      query = query.eq("user_id", userId)
    }

    if (workType && workType !== "All") {
      query = query.eq("work_type", workType)
    }

    // Default to current month if no date range specified
    const effectiveStartDate = startDate || (() => {
      const now = new Date()
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`
    })()
    query = query.gte("date", effectiveStartDate)

    if (endDate) {
      query = query.lte("date", endDate)
    }

    if (team && team !== "All" && team !== "Intern") {
      query = query.eq("profiles.employees.team", team)
    }

    if (search && search.trim()) {
      const q = search.trim()
      query = query.or(`description.ilike.%${q}%,output.ilike.%${q}%,company_benefit.ilike.%${q}%,profiles.name.ilike.%${q}%`)
    }

    // Pagination support — default to 200 rows max
    const limit = searchParams.get("limit")
    const page = searchParams.get("page")
    const limitVal = limit ? parseInt(limit, 10) : 200
    const pageVal = page ? parseInt(page, 10) : 1
    const from = (pageVal - 1) * limitVal
    const to = from + limitVal - 1
    query = query.range(from, to)

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const logs = (data as unknown as DBWorkLog[] || []).map((item: DBWorkLog) => {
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
