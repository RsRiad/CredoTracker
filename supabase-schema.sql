-- ═══════════════════════════════════════════════════════════════════════
-- CREDOTRACKER DATABASE SCHEMA
-- ═══════════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── ENUMS ──────────────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('admin', 'employee', 'intern');
CREATE TYPE member_status AS ENUM ('active', 'away', 'inactive');
CREATE TYPE activity_score AS ENUM ('High', 'Medium', 'Low');
CREATE TYPE team_name AS ENUM ('Frontend', 'Backend', 'Full Stack', 'DevOps', 'Mobile');
CREATE TYPE task_status AS ENUM ('pending', 'in-progress', 'completed', 'missed');
CREATE TYPE task_priority AS ENUM ('High', 'Medium', 'Low');
CREATE TYPE log_action AS ENUM ('Login', 'Logout');

-- ── PROFILES (extends auth.users) ──────────────────────────────────────
CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  role        user_role NOT NULL,
  avatar      TEXT,
  phone       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── INTERNS (role-specific extension) ──────────────────────────────────
CREATE TABLE public.interns (
  id               UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_title       TEXT NOT NULL,
  start_date       DATE NOT NULL,
  end_date         DATE NOT NULL,
  status           member_status NOT NULL DEFAULT 'active',
  activity_score   activity_score NOT NULL DEFAULT 'Medium',
  daily_activity   BOOLEAN[7] DEFAULT '{f,f,f,f,f,f,f}',
  technologies     TEXT[] DEFAULT '{}',
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── EMPLOYEES (role-specific extension) ───────────────────────────────
CREATE TABLE public.employees (
  id               UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_title       TEXT NOT NULL,
  team             team_name NOT NULL,
  status           member_status NOT NULL DEFAULT 'active',
  progress         INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  joined           DATE NOT NULL,
  tasks_completed  INTEGER NOT NULL DEFAULT 0,
  active_projects  INTEGER NOT NULL DEFAULT 0,
  technologies     TEXT[] DEFAULT '{}',
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── TASKS ──────────────────────────────────────────────────────────────
CREATE TABLE public.tasks (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL,
  description  TEXT DEFAULT '',
  assigned_to  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  report_to    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_by   UUID NOT NULL REFERENCES public.profiles(id),
  deadline     TIMESTAMPTZ NOT NULL,
  status       task_status NOT NULL DEFAULT 'pending',
  priority     task_priority NOT NULL DEFAULT 'Medium',
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── ACTIVITY LOGS ──────────────────────────────────────────────────────
CREATE TABLE public.activity_logs (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action       log_action NOT NULL,
  ip_address   INET,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── USER PREFERENCES ───────────────────────────────────────────────────
CREATE TABLE public.user_preferences (
  id              UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  items_per_page  INTEGER NOT NULL DEFAULT 8,
  default_view    TEXT NOT NULL DEFAULT 'dashboard',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── NOTIFICATIONS ──────────────────────────────────────────────────────
CREATE TABLE public.notifications (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type         TEXT NOT NULL,
  title        TEXT NOT NULL,
  description  TEXT DEFAULT '',
  read         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── INDEXES ────────────────────────────────────────────────────────────
CREATE INDEX idx_tasks_assigned   ON public.tasks(assigned_to);
CREATE INDEX idx_tasks_report_to  ON public.tasks(report_to);
CREATE INDEX idx_tasks_status     ON public.tasks(status);
CREATE INDEX idx_tasks_created_by ON public.tasks(created_by);
CREATE INDEX idx_logs_user        ON public.activity_logs(user_id);
CREATE INDEX idx_logs_created     ON public.activity_logs(created_at DESC);
CREATE INDEX idx_interns_status   ON public.interns(status);
CREATE INDEX idx_employees_status  ON public.employees(status);
CREATE INDEX idx_employees_team    ON public.employees(team);
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_created ON public.notifications(created_at DESC);

-- ── ENABLE ROW LEVEL SECURITY ──────────────────────────────────────────
ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interns       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Helper function: is the current user an admin?
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN
  LANGUAGE sql SECURITY DEFINER STABLE
  AS $$ SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  ); $$;

-- ── PROFILES RLS ───────────────────────────────────────────────────────
CREATE POLICY "Authenticated users read all profiles"
  ON public.profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can insert profiles"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_admin());

-- ── INTERNS RLS ────────────────────────────────────────────────────────
CREATE POLICY "Authenticated users read interns"
  ON public.interns FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins manage interns"
  ON public.interns FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── EMPLOYEES RLS ─────────────────────────────────────────────────────
CREATE POLICY "Authenticated users read employees"
  ON public.employees FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins manage employees"
  ON public.employees FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── TASKS RLS ──────────────────────────────────────────────────────────
CREATE POLICY "Users see own tasks; admins see all"
  ON public.tasks FOR SELECT
  USING (auth.uid() = assigned_to OR auth.uid() = created_by OR public.is_admin());

CREATE POLICY "Admins create tasks"
  ON public.tasks FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins update any task; assignees update own"
  ON public.tasks FOR UPDATE
  USING (public.is_admin() OR auth.uid() = assigned_to);

CREATE POLICY "Admins delete tasks"
  ON public.tasks FOR DELETE
  USING (public.is_admin());

-- ── ACTIVITY LOGS RLS ──────────────────────────────────────────────────
CREATE POLICY "Users see own logs; admins see all"
  ON public.activity_logs FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users insert own logs"
  ON public.activity_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ── USER PREFERENCES RLS ───────────────────────────────────────────────
CREATE POLICY "Users read own preferences"
  ON public.user_preferences FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users upsert own preferences"
  ON public.user_preferences FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users update own preferences"
  ON public.user_preferences FOR UPDATE
  USING (auth.uid() = id);

-- ── NOTIFICATIONS RLS ──────────────────────────────────────────────────
CREATE POLICY "Users read own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- ── WORK LOGS ──────────────────────────────────────────────────────────
CREATE TABLE public.work_logs (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date             DATE NOT NULL DEFAULT CURRENT_DATE,
  work_type        TEXT NOT NULL,
  description      TEXT NOT NULL,
  output           TEXT NOT NULL,
  company_benefit  TEXT NOT NULL,
  attachment_url   TEXT,
  is_editable      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_user_date UNIQUE (user_id, date)
);

CREATE INDEX idx_work_logs_user ON public.work_logs(user_id);
CREATE INDEX idx_work_logs_date ON public.work_logs(date DESC);

ALTER TABLE public.work_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage all work logs"
  ON public.work_logs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Authenticated users read all work logs"
  ON public.work_logs FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users insert own work logs"
  ON public.work_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own work logs for today"
  ON public.work_logs FOR UPDATE
  USING (auth.uid() = user_id AND date = CURRENT_DATE);

-- ── EMAIL LOGS ────────────────────────────────────────────────────────────
CREATE TABLE public.email_logs (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sent_by          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  from_email       TEXT NOT NULL,
  to_emails        TEXT[] NOT NULL,
  subject          TEXT NOT NULL,
  template_name    TEXT,
  html_content     TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'sent',
  resend_id        TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_email_logs_sent_by ON public.email_logs(sent_by);
CREATE INDEX idx_email_logs_created ON public.email_logs(created_at DESC);

ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage all email logs"
  ON public.email_logs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── TASK FEEDBACK ──────────────────────────────────────────────────────
CREATE TABLE public.task_feedback (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id      UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  author_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content      TEXT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_task_feedback_task   ON public.task_feedback(task_id);
CREATE INDEX idx_task_feedback_author ON public.task_feedback(author_id);

ALTER TABLE public.task_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage all task feedback; users read own"
  ON public.task_feedback FOR SELECT
  USING (
    public.is_admin() OR
    EXISTS (
      SELECT 1 FROM public.tasks
      WHERE tasks.id = task_feedback.task_id
      AND (tasks.assigned_to = auth.uid() OR tasks.report_to = auth.uid())
    )
  );

CREATE POLICY "Admins or supervisors insert task feedback"
  ON public.task_feedback FOR INSERT
  WITH CHECK (
    public.is_admin() OR
    EXISTS (
      SELECT 1 FROM public.tasks
      WHERE tasks.id = task_feedback.task_id
      AND tasks.report_to = auth.uid()
    )
  );
