"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RoleBadge } from "./RoleBadge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface PerformancePerson {
  rank: number
  name: string
  role: string
  tasksGiven: number
  completed: number
  missed: number
  score: number
  avatar: string
}

interface PerformanceTableProps {
  data: PerformancePerson[]
  loading?: boolean
}

export function PerformanceTable({ data, loading }: PerformanceTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance Summary</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="py-8 text-center text-sm text-muted-foreground animate-pulse">
            Loading performance data...
          </div>
        ) : data.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No performance data available yet.
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border">
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-center">Tasks Given</TableHead>
                    <TableHead className="text-center">Completed</TableHead>
                    <TableHead className="text-center">Missed</TableHead>
                    <TableHead className="text-right">Score (%)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((person) => (
                    <TableRow key={person.rank} className="border-b border-border">
                      <TableCell className="text-muted-foreground">{person.rank}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={person.avatar} alt={person.name} />
                            <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{person.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <RoleBadge role={person.role} />
                      </TableCell>
                      <TableCell className="text-center">{person.tasksGiven}</TableCell>
                      <TableCell className="text-center">{person.completed}</TableCell>
                      <TableCell className="text-center">{person.missed}</TableCell>
                      <TableCell className="text-right">
                        <span className="font-semibold text-primary">{person.score}%</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="md:hidden divide-y divide-border">
              {data.map((person) => (
                <div key={person.rank} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={person.avatar} alt={person.name} />
                        <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{person.name}</p>
                        <RoleBadge role={person.role} className="text-xs" />
                      </div>
                    </div>
                    <span className="text-lg font-bold text-primary">{person.score}%</span>
                  </div>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span>Given: <span className="font-medium text-foreground">{person.tasksGiven}</span></span>
                    <span>Done: <span className="font-medium text-foreground">{person.completed}</span></span>
                    <span>Missed: <span className="font-medium text-foreground">{person.missed}</span></span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
