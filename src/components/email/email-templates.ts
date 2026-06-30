// ─── Email Template Definitions ─────────────────────────────────────────────
// Each template is a function that accepts customizable parameters and returns
// a fully-styled HTML string safe for email clients (inline CSS, table-based).

export interface TemplateVariables {
  heading: string
  body: string
  ctaText?: string
  ctaUrl?: string
  accentColor: string
  companyName?: string
  footerText?: string
}

export interface EmailTemplate {
  id: string
  name: string
  description: string
  icon: string // emoji
  defaultVars: TemplateVariables
  render: (vars: TemplateVariables) => string
}

// ── Shared wrapper ──────────────────────────────────────────────────────────

function emailWrapper(content: string, accentColor: string, footerText?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Email</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f4f4f7;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;width:100%;">
          ${content}
          <!-- Footer -->
          <tr>
            <td style="padding:24px 32px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.6;">
                ${footerText || 'Sent via CredoTracker • Credosis Technologies'}
              </p>
              <p style="margin:8px 0 0;font-size:11px;color:#d1d5db;">
                &copy; ${new Date().getFullYear()} Credosis Technologies. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

// ── 1. Modern Minimal ───────────────────────────────────────────────────────

function renderModernMinimal(vars: TemplateVariables): string {
  const { heading, body, ctaText, ctaUrl, accentColor, footerText } = vars

  const ctaBlock = ctaText && ctaUrl ? `
            <tr>
              <td style="padding:8px 0 0;">
                <a href="${ctaUrl}" style="display:inline-block;background-color:${accentColor};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;letter-spacing:0.3px;">
                  ${ctaText}
                </a>
              </td>
            </tr>` : ''

  const content = `
          <!-- Logo -->
          <tr>
            <td style="padding:0 0 8px;text-align:center;">
              <span style="font-size:20px;font-weight:700;letter-spacing:-0.5px;">
                <span style="color:${accentColor};">Credo</span><span style="color:#1f2937;">Tracker</span>
              </span>
            </td>
          </tr>
          <!-- Card -->
          <tr>
            <td>
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
                <!-- Accent bar -->
                <tr>
                  <td style="height:4px;background:linear-gradient(90deg, ${accentColor}, ${accentColor}cc);"></td>
                </tr>
                <tr>
                  <td style="padding:36px 32px 32px;">
                    <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#111827;line-height:1.3;">
                      ${heading}
                    </h1>
                    <div style="margin:0 0 24px;font-size:15px;color:#4b5563;line-height:1.7;">
                      ${body.replace(/\n/g, '<br/>')}
                    </div>
                    ${ctaBlock ? `<table role="presentation" cellpadding="0" cellspacing="0">${ctaBlock}</table>` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>`

  return emailWrapper(content, accentColor, footerText)
}

// ── 2. Announcement ─────────────────────────────────────────────────────────

// function renderAnnouncement(vars: TemplateVariables): string {
//   const { heading, body, ctaText, ctaUrl, accentColor, footerText } = vars

//   const ctaBlock = ctaText && ctaUrl ? `
//                     <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px;">
//                       <tr>
//                         <td>
//                           <a href="${ctaUrl}" style="display:inline-block;background-color:#ffffff;color:${accentColor};text-decoration:none;font-size:14px;font-weight:700;padding:14px 32px;border-radius:50px;letter-spacing:0.3px;">
//                             ${ctaText} →
//                           </a>
//                         </td>
//                       </tr>
//                     </table>` : ''

//   const content = `
//           <!-- Card -->
//           <tr>
//             <td>
//               <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1);">
//                 <!-- Hero Section -->
//                 <tr>
//                   <td style="background:linear-gradient(135deg, ${accentColor}, ${accentColor}bb);padding:48px 32px;text-align:center;">
//                     <span style="font-size:18px;font-weight:700;letter-spacing:-0.3px;">
//                       <span style="color:rgba(255,255,255,0.9);">Credo</span><span style="color:#ffffff;">Tracker</span>
//                     </span>
//                     <h1 style="margin:20px 0 12px;font-size:28px;font-weight:800;color:#ffffff;line-height:1.2;letter-spacing:-0.5px;">
//                       📢 ${heading}
//                     </h1>
//                     <p style="margin:0;font-size:15px;color:rgba(255,255,255,0.85);line-height:1.6;max-width:420px;display:inline-block;">
//                       ${body.replace(/\n/g, '<br/>')}
//                     </p>
//                     ${ctaBlock}
//                   </td>
//                 </tr>
//               </table>
//             </td>
//           </tr>`

//   return emailWrapper(content, accentColor, footerText)
// }

function renderAnnouncement(vars: TemplateVariables): string {
  const { heading, body, ctaText, ctaUrl, accentColor, footerText } = vars

  // Bulletproof table-based CTA button for consistent email client rendering
  const ctaBlock = ctaText && ctaUrl ? `
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin-top:28px; margin-bottom:0;">
                      <tr>
                        <td align="center" bgcolor="#ffffff" style="border-radius:24px;">
                          <a href="${ctaUrl}" target="_blank" style="display:inline-block; background-color:#ffffff; color:${accentColor}; border:1px solid #ffffff; border-radius:24px; padding:12px 32px; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size:15px; font-weight:bold; text-decoration:none; letter-spacing:0.3px; line-height:100%;">
                            ${ctaText} &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>` : ''

  const content = `
          <tr>
            <td align="center" style="padding:0 16px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" max-width="560" style="max-width:560px; border-collapse:separate; border-radius:16px; overflow:hidden; background-color:${accentColor};">
                <tr>
                  <td align="center" valign="top" style="padding:48px 32px; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                    
                    <span style="font-size:16px; font-weight:800; letter-spacing:0.5px; text-transform:uppercase;">
                      <span style="color:#e0e0e0;">Credo</span><span style="color:#ffffff;">Tracker</span>
                    </span>
                    
                    <h1 style="margin:24px 0 16px 0; font-size:28px; font-weight:800; color:#ffffff; line-height:1.3; letter-spacing:-0.5px;">
                      📢 ${heading}
                    </h1>
                    
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" max-width="440" style="max-width:440px;">
                      <tr>
                        <td align="center" style="font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size:16px; color:#f5f5f5; line-height:1.6; font-weight:400;">
                          ${body.replace(/\n/g, '<br/>')}
                        </td>
                      </tr>
                    </table>
                    
                    ${ctaBlock}
                    
                  </td>
                </tr>
              </table>
            </td>
          </tr>`

  return emailWrapper(content, accentColor, footerText)
}

// ── 3. Welcome Onboard ──────────────────────────────────────────────────────

function renderWelcome(vars: TemplateVariables): string {
  const { heading, body, ctaText, ctaUrl, accentColor, footerText } = vars

  const ctaBlock = ctaText && ctaUrl ? `
                        <a href="${ctaUrl}" style="display:inline-block;background-color:${accentColor};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 32px;border-radius:10px;letter-spacing:0.3px;box-shadow:0 2px 8px ${accentColor}44;">
                          ${ctaText}
                        </a>` : ''

  const content = `
          <!-- Card -->
          <tr>
            <td>
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
                <tr>
                  <td style="padding:40px 32px;text-align:center;">
                    <div style="font-size:48px;margin-bottom:16px;">🎉</div>
                    <span style="font-size:18px;font-weight:700;letter-spacing:-0.3px;">
                      <span style="color:${accentColor};">Credo</span><span style="color:#1f2937;">Tracker</span>
                    </span>
                    <h1 style="margin:16px 0;font-size:26px;font-weight:800;color:#111827;line-height:1.2;">
                      ${heading}
                    </h1>
                    <p style="margin:0 auto 28px;font-size:15px;color:#6b7280;line-height:1.7;max-width:420px;">
                      ${body.replace(/\n/g, '<br/>')}
                    </p>
                    ${ctaBlock}
                  </td>
                </tr>
                <!-- Decorative bottom -->
                <tr>
                  <td style="height:6px;background:linear-gradient(90deg, ${accentColor}44, ${accentColor}, ${accentColor}44);"></td>
                </tr>
              </table>
            </td>
          </tr>`

  return emailWrapper(content, accentColor, footerText)
}

// ── 4. Task Update ──────────────────────────────────────────────────────────

function renderTaskUpdate(vars: TemplateVariables): string {
  const { heading, body, ctaText, ctaUrl, accentColor, footerText } = vars

  const ctaBlock = ctaText && ctaUrl ? `
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px;" width="100%">
                      <tr>
                        <td align="center">
                          <a href="${ctaUrl}" style="display:inline-block;background-color:${accentColor};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;">
                            ${ctaText}
                          </a>
                        </td>
                      </tr>
                    </table>` : ''

  const content = `
          <!-- Logo -->
          <tr>
            <td style="padding:0 0 12px;text-align:center;">
              <span style="font-size:18px;font-weight:700;letter-spacing:-0.3px;">
                <span style="color:${accentColor};">Credo</span><span style="color:#1f2937;">Tracker</span>
              </span>
            </td>
          </tr>
          <!-- Card -->
          <tr>
            <td>
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
                <!-- Icon header -->
                <tr>
                  <td style="padding:28px 32px 0;text-align:center;">
                    <div style="display:inline-block;width:48px;height:48px;border-radius:12px;background-color:${accentColor}15;line-height:48px;font-size:22px;">
                      📋
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 32px 32px;text-align:center;">
                    <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#111827;">
                      ${heading}
                    </h1>
                    <p style="margin:0;font-size:14px;color:#6b7280;line-height:1.7;">
                      ${body.replace(/\n/g, '<br/>')}
                    </p>
                    ${ctaBlock}
                  </td>
                </tr>
              </table>
            </td>
          </tr>`

  return emailWrapper(content, accentColor, footerText)
}

// ── 5. Custom Blank ─────────────────────────────────────────────────────────

function renderBlank(vars: TemplateVariables): string {
  const { heading, body, ctaText, ctaUrl, accentColor, footerText } = vars

  const ctaBlock = ctaText && ctaUrl ? `
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px;">
                      <tr>
                        <td>
                          <a href="${ctaUrl}" style="display:inline-block;background-color:${accentColor};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:6px;">
                            ${ctaText}
                          </a>
                        </td>
                      </tr>
                    </table>` : ''

  const content = `
          <!-- Simple content -->
          <tr>
            <td>
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#ffffff;border-radius:8px;overflow:hidden;">
                <tr>
                  <td style="padding:32px;">
                    <h1 style="margin:0 0 16px;font-size:20px;font-weight:700;color:#111827;">
                      ${heading}
                    </h1>
                    <div style="margin:0;font-size:15px;color:#374151;line-height:1.7;">
                      ${body.replace(/\n/g, '<br/>')}
                    </div>
                    ${ctaBlock}
                  </td>
                </tr>
              </table>
            </td>
          </tr>`

  return emailWrapper(content, accentColor, footerText)
}

// ── Template Registry ───────────────────────────────────────────────────────

export const emailTemplates: EmailTemplate[] = [
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    description: 'Clean card with accent bar — great for general updates',
    icon: '✨',
    defaultVars: {
      heading: 'Hello from CredoTracker',
      body: 'We wanted to share an important update with you. Please review the details below and take the necessary action.',
      ctaText: 'View Details',
      ctaUrl: 'https://credosis.tech',
      accentColor: '#22C55E',
    },
    render: renderModernMinimal,
  },
  {
    id: 'announcement',
    name: 'Announcement',
    description: 'Bold gradient hero — perfect for big announcements',
    icon: '📢',
    defaultVars: {
      heading: 'Important Announcement',
      body: 'We have some exciting news to share with the entire team. Read on for all the details.',
      ctaText: 'Learn More',
      ctaUrl: 'https://credosis.tech',
      accentColor: '#6366F1',
    },
    render: renderAnnouncement,
  },
  {
    id: 'welcome',
    name: 'Welcome Onboard',
    description: 'Warm & celebratory — for welcoming new members',
    icon: '🎉',
    defaultVars: {
      heading: 'Welcome to the Team!',
      body: "We're thrilled to have you onboard. Your journey with us starts now, and we can't wait to see what you'll accomplish.",
      ctaText: 'Get Started',
      ctaUrl: 'https://credosis.tech',
      accentColor: '#F59E0B',
    },
    render: renderWelcome,
  },
  {
    id: 'task-update',
    name: 'Task Update',
    description: 'Professional centered layout — ideal for task notifications',
    icon: '📋',
    defaultVars: {
      heading: 'Task Status Update',
      body: 'Your task has been updated. Please review the changes and ensure everything is on track.',
      ctaText: 'View Task',
      ctaUrl: 'https://credosis.tech',
      accentColor: '#3B82F6',
    },
    render: renderTaskUpdate,
  },
  {
    id: 'blank',
    name: 'Plain & Simple',
    description: 'No frills — just your content in a clean layout',
    icon: '📝',
    defaultVars: {
      heading: 'Subject Here',
      body: 'Write your email content here...',
      ctaText: '',
      ctaUrl: '',
      accentColor: '#22C55E',
    },
    render: renderBlank,
  },
]
