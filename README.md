# CredoTracker

A full-stack employee & intern performance management platform with role-based dashboards, task management, real-time activity tracking, and performance analytics.

Built with **Next.js 16** (App Router), **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui**. Uses **Supabase** for authentication and PostgreSQL database.

---

## Features

- **Role-based dashboards** — Separate portals for Admin, Employee, and Intern with appropriate permissions and views
- **Task management** — Create, assign, edit, delete, and filter tasks with status (Pending / In Progress / Completed / Missed) and priority levels
- **Team management** — Add, edit, delete employees and interns with profile details, avatars, and progress tracking
- **Performance analytics** — Monthly completion rates, task status breakdown (donut chart), employee leaderboard with CSV export
- **Activity tracking** — Login/logout logging, weekly active time (30h target), status auto-sync (active / away / inactive)
- **Authentication** — Email/password login, Google OAuth, OTP verification for admin users, forced password change on first login
- **Real-time updates** — Live data sync via Supabase Postgres changes subscriptions
- **Notifications** — In-app notification system with real-time unread counts
- **Dark mode** — Full light / dark / system theme support
- **Responsive design** — Desktop table views, mobile card views, adaptive layouts

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, React 19) |
| **Language** | TypeScript (strict) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + `tw-animate-css` |
| **UI Components** | [shadcn/ui](https://ui.shadcn.com/) (powered by [Base UI](https://base-ui.com/)) |
| **Database** | [Supabase](https://supabase.com/) PostgreSQL with Row Level Security |
| **Authentication** | [Supabase Auth](https://supabase.com/auth) (email/password, Google OAuth, OTP) |
| **Charts** | [Recharts](https://recharts.org/) |
| **Animations** | [Framer Motion](https://motion.dev/) |
| **Icons** | [Lucide](https://lucide.dev/) |
| **Toasts** | [Sonner](https://sonner.emilkowal.ski/) |
| **Font** | [Outfit](https://fonts.google.com/specimen/Outfit) (Google Fonts) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd CredoTracker

# Install dependencies
npm install

# Set up environment variables (see below)
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file with your Supabase project credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
```

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## Project Structure

```
src/
├── app/
│   ├── globals.css                         # Tailwind v4 + shadcn theme variables
│   ├── layout.tsx                          # Root layout (providers, toaster)
│   ├── page.tsx                            # Root → role-based redirect
│   ├── login/
│   │   └── page.tsx                        # Login (email/password, Google OAuth, OTP)
│   ├── (dashboard)/                        # Admin dashboard group
│   │   ├── layout.tsx                      # Sidebar + Navbar shell
│   │   └── admin/
│   │       ├── dashboard/                  # Stat cards, charts, leaderboard
│   │       ├── tasks/                      # Full CRUD task management
│   │       │   └── _components/            # TaskFilters, TaskTable, TaskCards, etc.
│   │       ├── employees/                  # Employee directory + slide panel
│   │       │   └── _components/
│   │       ├── interns/                    # Intern directory + slide panel
│   │       │   └── _components/
│   │       └── settings/                   # Profile, security, preferences
│   │           └── _components/
│   ├── employee/                           # Employee dashboard (own tasks, stats)
│   │   └── _components/
│   ├── intern/                             # Intern dashboard (tasks, profile, activity)
│   │   └── _components/
│   └── api/                                # Next.js API routes
│       ├── activity/                       # Activity logging
│       ├── auth/                           # Login, logout, callback, verify, heartbeat, beacon
│       ├── dashboard/stats/                # Aggregated dashboard statistics
│       ├── employees/                      # Employee CRUD
│       ├── interns/                        # Intern CRUD
│       ├── notifications/                  # List + mark-read
│       ├── seed/                           # Database seeding
│       ├── settings/                       # Profile, password, preferences
│       └── tasks/                          # Task CRUD + members
├── components/
│   ├── dashboard/                          # AnalyticsSection (bar + donut charts)
│   ├── layout/                             # Sidebar, Navbar
│   ├── providers/                          # AuthProvider, ThemeProvider
│   ├── ui/                                 # shadcn/ui primitives (Button, Card, Dialog, etc.)
│   └── widgets/                            # StatCard, Pagination, SlidePanel, Skeletons, etc.
└── lib/
    ├── activity.ts                         # Activity stats calculation
    ├── employees.ts                        # Employee types
    ├── image-upload.ts                     # Image validation + base64
    ├── interns.ts                          # Intern types
    ├── notifications.ts                    # Notification creation
    ├── status-sync.ts                      # Auto-inactive status syncer
    ├── tasks.ts                            # Task types + utilities
    ├── types.ts                            # Shared API types
    ├── utils.ts                            # cn() utility
    └── supabase/
        ├── admin.ts                        # Admin client (service role key)
        ├── browser.ts                      # Browser client (anon key)
        ├── middleware.ts                   # Auth + role-based route protection
        └── server.ts                       # Server client (cookie-based)
```

---

## Pages & Routes

| Route | Access | Description |
|---|---|---|
| `/` | All | Root → auto-redirect based on user role |
| `/login` | Public | Login with email/password, Google OAuth, or OTP |
| `/admin/dashboard` | Admin | Stats cards, monthly bar chart, status donut chart, leaderboard with CSV export |
| `/admin/tasks` | Admin | Task CRUD, table/card views, status/priority filters, pagination |
| `/admin/employees` | Admin | Employee card grid, search, slide panel with profile + edit/delete |
| `/admin/employees/[id]` | Admin | Employee detail |
| `/admin/interns` | Admin | Intern card grid, search, slide panel with activity logs + edit/delete |
| `/admin/interns/[id]` | Admin | Intern detail |
| `/admin/settings` | Admin | Profile editing, password, theme, items-per-page, notifications |
| `/employee` | Employee | Employee's own tasks and stats |
| `/intern` | Intern | Intern's tasks (with status update), profile, activity tracking |

---

## Authentication Flow

1. **Login** — Email/password or Google OAuth → Supabase Auth
2. **Admin 2FA** — Admin users receive an email OTP after credentials
3. **Session** — Cookie-based sessions via `@supabase/ssr`
4. **Middleware** — Protects routes, enforces role-based access (admins can't access intern routes, etc.)
5. **Heartbeat** — On page load, restores status to "active" (undoes beacon on refresh)
6. **Beacon** — On tab close, `navigator.sendBeacon` sets status to "away"
7. **Forced password change** — New users get `must_change_password: true`, triggering a change modal on first login

---

## Database

Supabase PostgreSQL with Row Level Security. Key tables:

- `profiles` — Extends `auth.users` with name, role, avatar, phone
- `employees` — Team, progress, skills, task counts
- `interns` — Start/end dates, activity scores, daily activity
- `tasks` — Title, description, assignee, deadline, status, priority, notes
- `activity_logs` — Login/logout timestamps with IP addresses
- `user_preferences` — Items per page, default view
- `notifications` — In-app notifications with read status

---

## Component Architecture

### Layout (`components/layout/`)
- **Sidebar** — Navigation with active states and mobile drawer
- **Navbar** — Top bar with breadcrumbs, notifications, theme toggle, user menu

### UI Primitives (`components/ui/`)
- shadcn/ui generated components: Button, Card, Dialog, Sheet, Input, Select, Badge, Avatar, Table, DropdownMenu, Tooltip, Skeleton, etc.

### Widgets (`components/widgets/`)
- **StatCard** — Metric display card with icon and trend indicator
- **Pagination** — Reusable page navigation with page size
- **SlidePanel** — Right-side slide-out panel for details and forms
- **SearchFilter** — Search input with status/role dropdown filters
- **RoleBadge** — Admin / Employee / Intern badge
- **AvatarUpload** — Avatar with upload via hidden input
- **Skeletons** — Loading skeletons for tables, cards, and stat cards

### Page Components (`[page]/_components/`)
Each route has its own `_components/` directory for page-specific components.

---

## Theming

CSS variables in `globals.css` power light, dark, and system modes. Toggle via the sidebar theme button.

Key tokens:
- `--background` / `--foreground` — Page surfaces
- `--primary` / `--primary-foreground` — Brand green (#22C55E)
- `--muted` / `--muted-foreground` — Subdued text and surfaces
- `--destructive` / `--destructive-foreground` — Error states
- `--border` — Borders throughout

---

## License

Private & proprietary.
