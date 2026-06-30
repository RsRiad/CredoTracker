import { NextResponse } from "next/server"
import { Resend } from "resend"
import { createClient } from "@/lib/supabase/server"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    // Verify admin access
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, name")
      .eq("id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const { to, subject, htmlContent, fromPrefix, templateName } = body

    if (!to || !Array.isArray(to) || to.length === 0) {
      return NextResponse.json({ error: "At least one recipient is required" }, { status: 400 })
    }

    if (!subject?.trim()) {
      return NextResponse.json({ error: "Subject is required" }, { status: 400 })
    }

    if (!htmlContent?.trim()) {
      return NextResponse.json({ error: "Email content is required" }, { status: 400 })
    }

    // Build the from address — admin can choose the prefix, domain is always credosis.tech
    const prefix = (fromPrefix || "noreply").replace(/[^a-zA-Z0-9._-]/g, "")
    const fromEmail = `${prefix}@credosis.tech`
    const fromName = profile?.name || "CredoTracker"

    // Send via Resend (batch to all recipients)
    const { data: resendData, error: resendError } = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to,
      subject,
      html: htmlContent,
    })

    if (resendError) {
      console.error("Resend error:", resendError)
      return NextResponse.json(
        { error: `Failed to send email: ${resendError.message}` },
        { status: 500 }
      )
    }

    // Log to email_logs table
    const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()
    await adminClient.from("email_logs").insert({
      sent_by: user.id,
      from_email: fromEmail,
      to_emails: to,
      subject,
      template_name: templateName || null,
      html_content: htmlContent,
      status: "sent",
      resend_id: resendData?.id || null,
    })

    return NextResponse.json({
      success: true,
      message: `Email sent to ${to.length} recipient(s)`,
      resendId: resendData?.id,
    })
  } catch (error) {
    console.error("POST /api/email/send error:", error)
    return NextResponse.json(
      { error: "Failed to send email" },
      { status: 500 }
    )
  }
}
