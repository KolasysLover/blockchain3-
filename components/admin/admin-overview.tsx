"use client"

import { FileCheck, Building2, Users, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const STATS = [
  {
    label: "Total Certificates",
    value: "247",
    change: "+12 this month",
    icon: FileCheck,
  },
  {
    label: "Registered Universities",
    value: "8",
    change: "6 active",
    icon: Building2,
  },
  {
    label: "MoE Admins",
    value: "3",
    change: "All active",
    icon: Users,
  },
  {
    label: "Pending Proposals",
    value: "2",
    change: "Awaiting approval",
    icon: FileText,
  },
]

export function AdminOverview() {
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
