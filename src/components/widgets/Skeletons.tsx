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
