import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Helper to escape CSV cells
function escapeCSVValue(value: string) {
  if (value === null || value === undefined) return ""
  const stringVal = String(value).trim()
  if (stringVal.includes(",") || stringVal.includes("\n") || stringVal.includes('"')) {
    return `"${stringVal.replace(/"/g, '""')}"`
  }
  return stringVal
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // 1. Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return new Response("Unauthorized", { status: 401 })
    }

    // 2. Extract search query parameters
    const { searchParams } = new URL(request.url)
    const scope = searchParams.get("scope") || "organization" // organization, department, employee
    const employeeId = searchParams.get("employeeId")
    const team = searchParams.get("team")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Verify admin/user role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin"
    if (!isAdmin && (scope !== "employee" || employeeId !== user.id)) {
      return new Response("Forbidden: Access restricted to administrators or own log exports", { status: 403 })
    }

    // 3. Query DB
    let query = supabase
      .from("work_logs")
      .select(`
        date,
        work_type,
        description,
        output,
        company_benefit,
        attachment_url,
        profiles!user_id (
          name,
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

    // Apply filters
    if (startDate) {
      query = query.gte("date", startDate)
    }
    if (endDate) {
      query = query.lte("date", endDate)
    }

    if (scope === "employee" && employeeId) {
      query = query.eq("user_id", employeeId)
    }

    const { data, error } = await query

    if (error) {
      return new Response(`Database Error: ${error.message}`, { status: 500 })
    }

    type ProfileInfo = {
      name: string
      role: string
      employees?: { team: string } | { team: string }[] | null
      interns?: { role_title: string } | { role_title: string }[] | null
    }

    type WorkLogExportItem = {
      date: string
      work_type: string
      description: string
      output: string
      company_benefit: string
      attachment_url: string | null
      profiles: ProfileInfo | ProfileInfo[] | null
    }

    // 4. Map and filter by team in memory if needed
    let logs = ((data as unknown as WorkLogExportItem[]) || []).map((item) => {
      const p = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles
      const empInfo = Array.isArray(p?.employees) ? p?.employees[0] : p?.employees
      const internInfo = Array.isArray(p?.interns) ? p?.interns[0] : p?.interns
      
      return {
        date: item.date,
        userName: p?.name || "Unknown",
        userRole: p?.role || "employee",
        userTeam: empInfo?.team || (internInfo ? "Intern" : "Development"),
        workType: item.work_type,
        description: item.description,
        output: item.output,
        companyBenefit: item.company_benefit,
        attachmentUrl: item.attachment_url || ""
      }
    })

    if (scope === "department" && team && team !== "All") {
      logs = logs.filter(l => l.userTeam === team)
    }

    // 5. Construct CSV String
    const csvHeaders = [
      "Date",
      "Employee Name",
      "Role",
      "Department/Team",
      "Work Type",
      "Description (What I Did)",
      "Output/Deliverable",
      "Benefit to Company",
      "Attachment Link"
    ]

    const csvRows = [csvHeaders.join(",")]

    logs.forEach(log => {
      const row = [
        escapeCSVValue(log.date),
        escapeCSVValue(log.userName),
        escapeCSVValue(log.userRole === "employee" ? "Developer" : log.userRole),
        escapeCSVValue(log.userTeam),
        escapeCSVValue(log.workType),
        escapeCSVValue(log.description),
        escapeCSVValue(log.output),
        escapeCSVValue(log.companyBenefit),
        escapeCSVValue(log.attachmentUrl)
      ]
      csvRows.push(row.join(","))
    })

    const csvContent = csvRows.join("\n")

    // 6. Return response stream download
    const filename = `CredoTracker_WorkLogs_${scope}_${new Date().toISOString().split("T")[0]}.csv`

    return new Response(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Pragma": "no-cache",
        "Cache-Control": "no-cache"
      }
    })
  } catch (error) {
    console.error("GET /api/work-logs/export error:", error)
    return new Response("Failed to compile work log exports", { status: 500 })
  }
}
