import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Mock data from src/lib/
const internsData = [
  {
    email: 'rohan.mehta@example.com',
    name: 'Rohan Mehta',
    role: 'Software Engineering',
    startDate: '2024-05-15',
    endDate: '2024-08-15',
    status: 'active',
    activityScore: 'High',
    dailyActivity: [true, true, true, true, true, true, false],
    technologies: ['React', 'JavaScript', 'TypeScript', 'Node.js', 'HTML', 'CSS', 'Git', 'MongoDB', 'Tailwind CSS'],
    phone: '+1 (555) 123-4567',
    avatar: 'https://i.pravatar.cc/150?img=11',
    password: 'intern123',
    activityLogs: [
      { time: '2026-05-24T09:12:00Z', action: 'Login', ip: '192.168.1.45' },
      { time: '2026-05-24T17:48:00Z', action: 'Logout', ip: '192.168.1.45' },
      { time: '2026-05-23T09:05:00Z', action: 'Login', ip: '192.168.1.45' },
      { time: '2026-05-23T16:33:00Z', action: 'Logout', ip: '192.168.1.45' },
      { time: '2026-05-22T09:10:00Z', action: 'Login', ip: '192.168.1.45' }
    ]
  },
  {
    email: 'priya.sharma@example.com',
    name: 'Priya Sharma',
    role: 'Product Design',
    startDate: '2024-06-01',
    endDate: '2024-09-01',
    status: 'active',
    activityScore: 'High',
    dailyActivity: [true, true, false, true, true, true, true],
    technologies: ['Figma', 'HTML', 'CSS', 'UI/UX', 'User Research', 'Prototyping'],
    phone: '+1 (555) 987-6543',
    avatar: 'https://i.pravatar.cc/150?img=49',
    password: 'intern123',
    activityLogs: [
      { time: '2026-05-24T10:00:00Z', action: 'Login', ip: '192.168.1.72' },
      { time: '2026-05-24T18:15:00Z', action: 'Logout', ip: '192.168.1.72' },
      { time: '2026-05-23T09:30:00Z', action: 'Login', ip: '192.168.1.72' },
      { time: '2026-05-23T17:00:00Z', action: 'Logout', ip: '192.168.1.72' }
    ]
  },
  {
    email: 'kabir.singh@example.com',
    name: 'Kabir Singh',
    role: 'Data Science',
    startDate: '2024-05-01',
    endDate: '2024-08-01',
    status: 'away',
    activityScore: 'Medium',
    dailyActivity: [true, false, true, false, true, true, false],
    technologies: ['Python', 'SQL', 'Pandas', 'Scikit-Learn', 'Jupyter', 'Git'],
    phone: '+1 (555) 456-7890',
    avatar: 'https://i.pravatar.cc/150?img=12',
    password: 'intern123',
    activityLogs: [
      { time: '2026-05-22T11:15:00Z', action: 'Login', ip: '192.168.1.99' },
      { time: '2026-05-22T15:45:00Z', action: 'Logout', ip: '192.168.1.99' }
    ]
  },
  {
    email: 'ananya.roy@example.com',
    name: 'Ananya Roy',
    role: 'Quality Assurance',
    startDate: '2024-06-15',
    endDate: '2024-09-15',
    status: 'inactive',
    activityScore: 'Low',
    dailyActivity: [false, false, false, false, false, false, false],
    technologies: ['Selenium', 'Jest', 'Cypress', 'Postman', 'QA Testing'],
    phone: '+1 (555) 222-3333',
    avatar: 'https://i.pravatar.cc/150?img=32',
    password: 'intern123',
    activityLogs: [
      { time: '2026-05-18T09:00:00Z', action: 'Login', ip: '192.168.1.110' },
      { time: '2026-05-18T12:30:00Z', action: 'Logout', ip: '192.168.1.110' }
    ]
  }
]

const employeesData = [
  {
    email: 'sarah.chen@credo.dev',
    name: 'Sarah Chen',
    role: 'Senior Frontend Developer',
    team: 'Frontend',
    status: 'active',
    progress: 92,
    joined: '2023-03-14',
    tasksCompleted: 86,
    activeProjects: 4,
    technologies: ['React', 'TypeScript', 'Tailwind'],
    phone: '+1 (555) 123-4567',
    avatar: 'https://i.pravatar.cc/150?img=47',
    password: 'intern123'
  },
  {
    email: 'marcus.rivera@credo.dev',
    name: 'Marcus Rivera',
    role: 'Mid Backend Developer',
    team: 'Backend',
    status: 'active',
    progress: 76,
    joined: '2023-06-02',
    tasksCompleted: 142,
    activeProjects: 3,
    technologies: ['Node.js', 'PostgreSQL', 'Docker'],
    phone: '+1 (555) 234-5678',
    avatar: 'https://i.pravatar.cc/150?img=12',
    password: 'intern123'
  },
  {
    email: 'emma.wilson@credo.dev',
    name: 'Emma Wilson',
    role: 'Senior Full Stack Developer',
    team: 'Full Stack',
    status: 'active',
    progress: 88,
    joined: '2023-03-28',
    tasksCompleted: 204,
    activeProjects: 5,
    technologies: ['Next.js', 'GraphQL', 'AWS'],
    phone: '+1 (555) 345-6789',
    avatar: 'https://i.pravatar.cc/150?img=60',
    password: 'intern123'
  },
  {
    email: 'david.kim@credo.dev',
    name: 'David Kim',
    role: 'Junior DevOps Engineer',
    team: 'DevOps',
    status: 'away',
    progress: 45,
    joined: '2024-01-19',
    tasksCompleted: 38,
    activeProjects: 2,
    technologies: ['Kubernetes', 'Terraform', 'CI/CD'],
    phone: '+1 (555) 456-7890',
    avatar: 'https://i.pravatar.cc/150?img=15',
    password: 'intern123'
  },
  {
    email: 'aisha.patel@credo.dev',
    name: 'Aisha Patel',
    role: 'Senior Backend Developer',
    team: 'Backend',
    status: 'inactive',
    progress: 67,
    joined: '2022-08-11',
    tasksCompleted: 167,
    activeProjects: 0,
    technologies: ['Go', 'Redis', 'gRPC'],
    phone: '+1 (555) 567-8901',
    avatar: 'https://i.pravatar.cc/150?img=4',
    password: 'intern123'
  },
  {
    email: 'liam.oconnor@credo.dev',
    name: "Liam O'Connor",
    role: 'Mid Frontend Developer',
    team: 'Frontend',
    status: 'active',
    progress: 81,
    joined: '2023-11-07',
    tasksCompleted: 95,
    activeProjects: 3,
    technologies: ['Vue', 'TypeScript', 'Vite'],
    phone: '+1 (555) 678-9012',
    avatar: 'https://i.pravatar.cc/150?img=33',
    password: 'intern123'
  },
  {
    email: 'nora.hossain@credo.dev',
    name: 'Nora Hossain',
    role: 'Mobile Engineer',
    team: 'Mobile',
    status: 'away',
    progress: 58,
    joined: '2024-02-22',
    tasksCompleted: 52,
    activeProjects: 2,
    technologies: ['React Native', 'Swift', 'Kotlin'],
    phone: '+1 (555) 789-0123',
    avatar: 'https://i.pravatar.cc/150?img=9',
    password: 'intern123'
  },
  {
    email: 'tomas.garcia@credo.dev',
    name: 'Tomás García',
    role: 'Lead Full Stack Developer',
    team: 'Full Stack',
    status: 'active',
    progress: 95,
    joined: '2021-05-03',
    tasksCompleted: 318,
    activeProjects: 6,
    technologies: ['Next.js', 'Node.js', 'Prisma'],
    phone: '+1 (555) 890-1234',
    avatar: 'https://i.pravatar.cc/150?img=68',
    password: 'intern123'
  }
]

const tasksData = [
  {
    title: 'Implement Login API',
    description: 'Build and integrate user login API with JWT',
    assignedToEmail: 'sarah.chen@credo.dev',
    deadline: '2026-05-28',
    status: 'in-progress',
    priority: 'High'
  },
  {
    title: 'Design Dashboard UI',
    description: 'Create responsive dashboard interface',
    assignedToEmail: 'emma.wilson@credo.dev',
    deadline: '2026-05-30',
    status: 'pending',
    priority: 'Medium'
  },
  {
    title: 'Fix API Integration Bugs',
    description: 'Resolve bugs in payment and notification APIs',
    assignedToEmail: 'marcus.rivera@credo.dev',
    deadline: '2026-05-25',
    status: 'missed',
    priority: 'High'
  },
  {
    title: 'Write Unit Tests',
    description: 'Write unit tests for user service and auth',
    assignedToEmail: 'liam.oconnor@credo.dev',
    deadline: '2026-05-29',
    status: 'completed',
    priority: 'Medium'
  },
  {
    title: 'Create User Flow',
    description: 'Map out user flow for new onboarding',
    assignedToEmail: 'rohan.mehta@example.com',
    deadline: '2026-06-02',
    status: 'pending',
    priority: 'Low'
  },
  {
    title: 'Update Database Schema',
    description: 'Modify schema for new features',
    assignedToEmail: 'aisha.patel@credo.dev',
    deadline: '2026-05-27',
    status: 'in-progress',
    priority: 'High'
  },
  {
    title: 'React Component Library',
    description: 'Build reusable UI components using React and TypeScript',
    assignedToEmail: 'rohan.mehta@example.com',
    deadline: '2026-06-05',
    status: 'in-progress',
    priority: 'High'
  },
  {
    title: 'API Integration Tutorial',
    description: 'Write documentation for REST API integration patterns',
    assignedToEmail: 'rohan.mehta@example.com',
    deadline: '2026-06-08',
    status: 'pending',
    priority: 'Medium'
  },
  {
    title: 'Database Schema Design',
    description: 'Design and document MongoDB schema for the project',
    assignedToEmail: 'rohan.mehta@example.com',
    deadline: '2026-05-30',
    status: 'completed',
    priority: 'Medium'
  },
  {
    title: 'Code Review Participation',
    description: 'Review and provide feedback on team pull requests',
    assignedToEmail: 'rohan.mehta@example.com',
    deadline: '2026-05-26',
    status: 'missed',
    priority: 'Low'
  }
]

export async function GET(request: Request) {
  return POST(request)
}

export async function POST(request: Request) {
  try {
    const supabase = createAdminClient()
    
    // Clean up existing seeded users
    console.log('Cleaning up existing users...')
    const { data: usersData } = await supabase.auth.admin.listUsers()
    if (usersData?.users) {
      for (const u of usersData.users) {
        if (
          u.email === 'credosis.admin@gmail.com' ||
          u.email?.endsWith('@example.com') ||
          u.email?.endsWith('@credo.dev')
        ) {
          console.log(`Deleting user: ${u.email}`)
          await supabase.auth.admin.deleteUser(u.id)
        }
      }
    }

    const results = {
      admin: null as string | null,
      interns: [] as string[],
      employees: [] as string[],
      tasks: [] as string[]
    }

    // Create admin
    console.log('Creating admin...')
    const { data: adminUser, error: adminError } = await supabase.auth.admin.createUser({
      email: 'credosis.admin@gmail.com',
      password: 'admin123',
      email_confirm: true,
      user_metadata: { must_change_password: true }
    })

    if (adminError) {
      console.error('Admin error:', adminError.message)
      results.admin = adminError.message
    } else if (adminUser.user) {
      // Insert profile
      const { error: profileError } = await supabase.from('profiles').insert({
        id: adminUser.user.id,
        email: adminUser.user.email,
        name: 'Admin User',
        role: 'admin',
        avatar: 'https://i.pravatar.cc/150?img=12',
        phone: '+1 (555) 000-0000'
      })
      if (profileError) console.error('Admin profile error:', profileError.message)
      else results.admin = 'created'
    }

    // Create interns
    for (const intern of internsData) {
      const { data: user, error } = await supabase.auth.admin.createUser({
        email: intern.email,
        password: intern.password,
        email_confirm: true,
        user_metadata: { must_change_password: true }
      })

      if (error) {
        results.interns.push(`${intern.name}: ${error.message}`)
        continue
      }

      if (!user.user) continue

      // Insert profile
      await supabase.from('profiles').insert({
        id: user.user.id,
        email: intern.email,
        name: intern.name,
        role: 'intern',
        avatar: intern.avatar,
        phone: intern.phone
      })

      // Insert intern details
      await supabase.from('interns').insert({
        id: user.user.id,
        role_title: intern.role,
        start_date: intern.startDate,
        end_date: intern.endDate,
        status: intern.status,
        activity_score: intern.activityScore,
        daily_activity: intern.dailyActivity,
        technologies: intern.technologies
      })

      // Insert activity logs
      for (const log of intern.activityLogs) {
        await supabase.from('activity_logs').insert({
          user_id: user.user.id,
          action: log.action,
          ip_address: log.ip,
          created_at: log.time
        })
      }

      results.interns.push(`${intern.name}: created`)
    }

    // Create employees
    for (const dev of employeesData) {
      const { data: user, error } = await supabase.auth.admin.createUser({
        email: dev.email,
        password: dev.password,
        email_confirm: true,
        user_metadata: { must_change_password: true }
      })

      if (error) {
        results.employees.push(`${dev.name}: ${error.message}`)
        continue
      }

      if (!user.user) continue

      await supabase.from('profiles').insert({
        id: user.user.id,
        email: dev.email,
        name: dev.name,
        role: 'employee',
        avatar: dev.avatar,
        phone: dev.phone
      })

      await supabase.from('employees').insert({
        id: user.user.id,
        role_title: dev.role,
        team: dev.team,
        status: dev.status,
        progress: dev.progress,
        joined: dev.joined,
        tasks_completed: dev.tasksCompleted,
        active_projects: dev.activeProjects,
        technologies: dev.technologies
      })

      results.employees.push(`${dev.name}: created`)
    }

    // Create tasks (need to get user IDs first)
    const { data: allProfiles } = await supabase.from('profiles').select('id, email')
    const emailToId = new Map(allProfiles?.map(p => [p.email, p.id]) || [])

    const adminId = emailToId.get('credosis.admin@gmail.com')
    if (!adminId) {
      return NextResponse.json({ error: 'Admin not found', results })
    }

    for (const task of tasksData) {
      const assignedToId = emailToId.get(task.assignedToEmail)
      if (!assignedToId) {
        results.tasks.push(`${task.title}: user not found`)
        continue
      }

      const { error } = await supabase.from('tasks').insert({
        title: task.title,
        description: task.description,
        assigned_to: assignedToId,
        created_by: adminId,
        deadline: task.deadline,
        status: task.status,
        priority: task.priority
      })

      if (error) {
        results.tasks.push(`${task.title}: ${error.message}`)
      } else {
        results.tasks.push(`${task.title}: created`)
      }
    }

    return NextResponse.json({
      message: 'Seed complete',
      results,
      credentials: {
        admin: 'credosis.admin@gmail.com / admin123',
        interns: '<email> / intern123',
        employees: '<email> / intern123'
      }
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
