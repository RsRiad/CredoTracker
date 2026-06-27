import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const DEFAULTS = { items_per_page: 6, default_view: "dashboard" }

function isTableMissing(error: unknown): boolean {
  const msg = typeof error === "object" && error !== null && "message" in error
    ? String((error as { message: unknown }).message)
    : ""
  return msg.includes("does not exist") || msg.includes("schema cache") || msg.includes("relation")
}

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data, error } = await supabase
      .from("user_preferences")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()

    if (error && isTableMissing(error)) {
      return NextResponse.json({ preferences: DEFAULTS })
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({
      preferences: data ?? DEFAULTS,
    })
  } catch (err) {
    console.error("Get preferences error:", err)
    return NextResponse.json({ preferences: DEFAULTS })
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { itemsPerPage, defaultView } = await request.json()

    const upsert: Record<string, string | number> = { id: user.id }
    if (typeof itemsPerPage === "number") upsert.items_per_page = itemsPerPage
    if (typeof defaultView === "string") upsert.default_view = defaultView

    const { data, error } = await supabase
      .from("user_preferences")
      .upsert(upsert)
      .select()
      .single()

    if (error && isTableMissing(error)) {
      return NextResponse.json({
        preferences: { id: user.id, ...DEFAULTS, ...upsert },
      })
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ preferences: data })
  } catch (err) {
    console.error("Update preferences error:", err)
    return NextResponse.json({ error: "Failed to save preferences" }, { status: 500 })
  }
}
