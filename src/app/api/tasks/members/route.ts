import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { ApiMember } from "@/lib/types"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("profiles")
      .select("id, name, role, avatar")
      .in("role", ["employee", "intern"])
      .order("name", { ascending: true })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    const members: ApiMember[] = (data as unknown as {
      id: string
      name: string
      role: string
      avatar: string | null
    }[] || []).map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role === "employee" ? "Employee" : "Intern",
      avatar: p.avatar || "",
    }))

    return NextResponse.json({ members })
  } catch (error) {
    console.error("GET /api/tasks/members error:", error)
    return NextResponse.json(
      { error: "Failed to fetch members" },
      { status: 500 }
    )
  }
}
