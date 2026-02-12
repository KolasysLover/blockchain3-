"use client"

import { FileCheck, Clock, Ban, GitBranch } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const STATS = [
  {
    label: "Certificates Issued",
    value: "54",
    change: "+3 this month",
    icon: FileCheck,
  },
  {
    label: "Pending Upload",
    value: "0",
    change: "All processed",
    icon: Clock,
  },
  {
    label: "Revoked",
    value: "2",
    change: "By admin request",
    icon: Ban,
  },
  {
    label: "Versions Created",
    value: "5",
    change: "Corrections made",
    icon: GitBranch,
  },
]

export function IssuerOverview() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STATS.map((stat) => (
        <Card key={stat.label} className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{stat.value}</div>
            <p className="mt-1 text-xs text-muted-foreground">{stat.change}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
