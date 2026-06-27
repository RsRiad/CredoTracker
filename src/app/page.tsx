import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export default async function RootPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role === "intern") {
    redirect("/intern")
  } else if (profile?.role === "employee") {
    redirect("/employee")
  } else {
    const { data: pref } = await supabase
      .from("user_preferences")
      .select("default_view")
      .eq("id", user.id)
      .maybeSingle()

    let defaultView = pref?.default_view || "dashboard"
    if (defaultView === "analytics") {
      defaultView = "dashboard"
    }
    redirect(`/admin/${defaultView}`)
  }
}
