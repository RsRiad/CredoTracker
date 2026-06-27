import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ notifications: data })
  } catch (err) {
    console.error("Get notifications error:", err)
    const error = err as Error & { code?: string; cause?: { code?: string } }
    const isNetworkError = 
      error?.message?.includes("fetch failed") || 
      error?.code === "UND_ERR_CONNECT_TIMEOUT" || 
      error?.code === "ENOTFOUND" ||
      error?.cause?.code === "UND_ERR_CONNECT_TIMEOUT" ||
      error?.cause?.code === "ENOTFOUND"
    
    return NextResponse.json(
      { error: isNetworkError ? "Database/Auth service offline" : "Failed to fetch notifications" },
      { status: isNetworkError ? 503 : 500 }
    )
  }
}
