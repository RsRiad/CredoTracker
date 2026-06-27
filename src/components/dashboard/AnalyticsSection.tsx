"use client"

import { useState, useEffect } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LabelList,
  Label,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface MonthlyDataItem {
  name: string
  completed: number
}

interface StatusDataItem {
  name: string
  value: number
  color: string
  percent: string
}

interface AnalyticsSectionProps {
  monthlyData: MonthlyDataItem[]
  statusData: StatusDataItem[]
  totalTasks: number
  year: number
  onYearChange: (year: number) => void
  loading?: boolean
}

function MonthlyBarChart({ data }: { data: MonthlyDataItem[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <BarChart
        data={data}
        margin={{ top: 8, right: 8, left: -16, bottom: 4 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#e5e7eb"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: "#9ca3af" }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: "#9ca3af" }}
          tickFormatter={(value) => `${value}%`}
          domain={[0, 100]}
          ticks={[0, 25, 50, 75, 100]}
        />
        <Tooltip
          cursor={{ fill: "var(--muted)" }}
          contentStyle={{
            borderRadius: "8px",
            border: "1px solid var(--border)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            fontSize: "13px",
            background: "var(--background)",
            color: "var(--foreground)",
          }}
          itemStyle={{
            color: "var(--foreground)",
          }}
        />
        <Bar
          dataKey="completed"
          fill="var(--primary)"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        >
          <LabelList 
            dataKey="completed" 
            position="top" 
            formatter={(val: string | number | boolean | null | undefined) => `${val ?? 0}%`} 
            style={{ fontSize: '11px', fill: 'var(--muted-foreground)' }} 
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

function StatusDonutChart({ data, totalTasks }: { data: StatusDataItem[]; totalTasks: number }) {
  return (
    <ResponsiveContainer width="100%" height={288} minWidth={0}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          innerRadius={60}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
          <Label
            content={({ viewBox }) => {
              if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                const { cx, cy } = viewBox
                return (
                  <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
                    <tspan
                      x={cx}
                      y={cy}
                      dy="-30"
                      fontSize="28"
                      fontWeight="bold"
                      fill="var(--foreground)"
                    >
                      {totalTasks}
                    </tspan>
                    <tspan
                      x={cx}
                      y={cy}
                      dy="-10"
                      fontSize="12"
                      fill="var(--muted-foreground)"
                    >
                      Total Tasks
                    </tspan>
                  </text>
                )
              }
              return null
            }}
          />
        </Pie>
        <Legend
          verticalAlign="bottom"
          align="center"
          layout="horizontal"
          content={(props) => {
            const { payload } = props
            if (!payload) return null
            return (
              <div className="flex w-full justify-center gap-4 px-2 pt-2 flex-wrap">
                {payload.map((entry, index) => {
                  const item = data.find((d) => d.name === entry.value)
                  return (
                    <div key={`item-${index}`} className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                      <span
                        className="size-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-foreground font-medium">{entry.value}</span>
                      <span className="text-muted-foreground">
                        {item?.value} ({item?.percent})
                      </span>
                    </div>
                  )
                })}
              </div>
            )
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function AnalyticsSection({
  monthlyData,
  statusData,
  totalTasks,
  year,
  onYearChange,
  loading,
}: AnalyticsSectionProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(timer)
  }, [])

  const currentYear = new Date().getFullYear()
  const yearOptions = Array.from({ length: 3 }, (_, i) => currentYear - i)

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Monthly Completion Bar Chart */}
      <Card className="lg:col-span-3">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Monthly Task Completion Rate</CardTitle>
            <Select value={String(year)} onValueChange={(v) => onYearChange(Number(v))}>
              <SelectTrigger className="h-8 w-24 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {yearOptions.map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-52 md:h-60 w-full min-h-[200px]">
            {loading ? (
              <div className="flex items-center justify-center h-full text-sm text-muted-foreground animate-pulse">
                Loading chart data...
              </div>
            ) : mounted ? (
              <MonthlyBarChart data={monthlyData} />
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Task Status Donut Chart */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Task Status Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-60 w-full min-h-[250px]">
            {loading ? (
              <div className="flex items-center justify-center h-full text-sm text-muted-foreground animate-pulse">
                Loading chart data...
              </div>
            ) : mounted ? (
              <StatusDonutChart data={statusData} totalTasks={totalTasks} />
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
