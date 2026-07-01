import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function SkeletonAvatar() {
  return (
    <div className="flex w-fit items-center gap-4">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="grid gap-2">
        <Skeleton className="h-3 w-[55px]" />
        <Skeleton className="h-3 w-[55px]" />
      </div>
    </div>
  )
}

export function SkeletonCard() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-col justify-center items-center gap-4 pb-2">
        <Skeleton className="size-20 rounded-full flex items-center" />
        <Skeleton className="h-3 w-[40%]" />
        <Skeleton className="h-3 w-[50%]" />
        <Skeleton className="h-3 w-[45%]" />
        <Skeleton className="h-3 w-[55%]" />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-center">
          <Skeleton className="h-3 w-[75%]" />
        </div>
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-8 flex-1 rounded-lg" />
          <Skeleton className="h-8 flex-1 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  )
}

export function SkeletonTable() {
  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="space-y-0 divide-y divide-border">
        {/* Header */}
        <div className="flex items-center gap-4 px-5 py-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-4 flex-1" />
          ))}
        </div>
        {/* Rows */}
        {Array.from({ length: 5 }).map((_, row) => (
          <div key={row} className="flex items-center gap-4 px-5 py-4">
            {Array.from({ length: 7 }).map((_, col) => (
              <Skeleton
                key={col}
                className={`h-8 flex-1 ${col === 0 ? "w-8 max-w-8" : ""}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function SkeletonDashboard() {
  return (
    <div className="flex flex-col gap-6">
      {/* Welcome text */}
      <div className="space-y-2">
        <Skeleton className="h-7 w-[300px]" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
      {/* Stats row */}
      {/* <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="grid gap-1.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-6 w-10" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div> */}
      {/* Tasks section skeleton */}
      <Skeleton className="h-[300px] w-full rounded-xl" />
      {/* Profile section skeleton */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <Skeleton className="h-[400px] rounded-xl" />
        <div className="space-y-6">
          <Skeleton className="h-[200px] rounded-xl" />
          <Skeleton className="h-[250px] rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export function SkeletonWorkLogsAdmin() {
  return (
    <div className="space-y-6 animate-pulse select-none">
      {/* Title & Tabs Skeleton */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/55 pb-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-64 rounded-xl" />
          <Skeleton className="h-4 w-96 rounded-xl" />
        </div>
        <Skeleton className="h-10 w-80 rounded-2xl" />
      </div>

      {/* 4 Cards Stats Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <Skeleton className="h-3 w-28 rounded-md" />
            <Skeleton className="h-7 w-20 rounded-md" />
            <Skeleton className="h-3.5 w-36 rounded-md" />
          </div>
        ))}
      </div>

      {/* Gamified Badges Container Skeleton */}
      <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-border/55 pb-3">
          <Skeleton className="size-5 rounded-md" />
          <Skeleton className="h-5 w-40 rounded-md" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 p-4 border border-border/60 rounded-xl bg-muted/10">
              <Skeleton className="size-10 rounded-xl shrink-0" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-3 w-full rounded-md" />
                <Skeleton className="h-3 w-4/5 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section Skeleton */}
      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <Skeleton className="h-5 w-48 rounded-md" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <Skeleton className="h-5 w-44 rounded-md" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div> */}
    </div>
  )
}

export function SkeletonEmployeeDashboard() {
  return (
    <div className="flex flex-col gap-6 animate-pulse select-none">
      {/* Welcome text */}
      <div className="space-y-2">
        <Skeleton className="h-7 w-[280px] rounded-lg" />
        <Skeleton className="h-4 w-[180px] rounded-lg" />
      </div>

      {/* Stats row: 4 cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24 rounded-md" />
                <Skeleton className="size-8 rounded-lg" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-8 w-16 rounded-lg" />
                <Skeleton className="h-3 w-32 rounded-md" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Work Log CTA block skeleton */}
      <div className="rounded-2xl border border-border bg-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full">
          <Skeleton className="size-12 rounded-xl shrink-0" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-5 w-48 rounded-md" />
            <Skeleton className="h-3 w-4/5 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-10 w-36 rounded-xl shrink-0" />
      </div>

      {/* 60/40 Split column skeleton */}
      <div className="grid gap-6 lg:grid-cols-10 items-start">
        {/* Left: Tasks Card skeleton */}
        <div className="lg:col-span-6">
          <Card className="border border-border">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-24 rounded-md" />
                <Skeleton className="h-4 w-12 rounded-md" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-4 p-5">
                <div className="flex justify-between border-b border-border pb-2">
                  <Skeleton className="h-4 w-24 rounded-md" />
                  <Skeleton className="h-4 w-12 rounded-md" />
                  <Skeleton className="h-4 w-16 rounded-md" />
                  <Skeleton className="h-4 w-12 rounded-md" />
                </div>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex justify-between items-center py-2">
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-32 rounded-md" />
                      <Skeleton className="h-3 w-48 rounded-md" />
                    </div>
                    <Skeleton className="h-4 w-12 rounded-md mx-4" />
                    <Skeleton className="h-4 w-20 rounded-md mx-4" />
                    <Skeleton className="h-4 w-14 rounded-md" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Profile Card skeleton */}
        <div className="lg:col-span-4">
          <Card className="border border-border">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-24 rounded-md" />
                <Skeleton className="h-8 w-24 rounded-xl" />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-border/40">
                <Skeleton className="size-16 rounded-full shrink-0" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32 rounded-md" />
                  <Skeleton className="h-4 w-20 rounded-md" />
                </div>
              </div>
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <Skeleton className="h-3.5 w-20 rounded-md" />
                    <Skeleton className="h-9 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
