import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    // Verify admin access
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    // Fetch all profiles directly
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, name, email, avatar, role")

    if (error) throw error

    const recipients = (profiles || []).map((p) => {
      const roleStr = String(p.role || "").toLowerCase().trim();
      return {
        id: p.id,
        name: p.name,
        email: p.email,
        avatar: p.avatar || "",
        role: p.role ? (p.role.charAt(0).toUpperCase() + p.role.slice(1)) : "",
        type: roleStr === "intern" ? "intern" : "employee",
      };
    });

    return NextResponse.json({ recipients })
  } catch (error) {
    console.error("GET /api/email/recipients error:", error)
    return NextResponse.json(
      { error: "Failed to fetch recipients" },
      { status: 500 }
    )
  }
}
