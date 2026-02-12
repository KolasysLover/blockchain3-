"use client"

import { useState } from "react"
import {
  FileCheck,
  Ban,
  GitBranch,
  ExternalLink,
  Search,
  ChevronDown,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface Certificate {
  id: string
  studentId: string
  studentName: string
  programme: string
  graduationDate: string
  sha256Hash: string
  ipfsCid: string
  txHash: string
  status: "active" | "revoked" | "versioned"
  issuedAt: string
  version: number
}

const MOCK_CERTIFICATES: Certificate[] = [
  {
    id: "CERT-001",
    studentId: "AAU/2024/001",
    studentName: "Abebe Kebede",
    programme: "BSc Computer Science",
    graduationDate: "2024-07-15",
    sha256Hash: "0xa3f2e1c9d8b7065f4e3d2c1b0a9f8e7d6c5b4a3",
    ipfsCid: "QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX",
    txHash: "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b",
    status: "active",
    issuedAt: "2024-07-20",
    version: 1,
  },
  {
    id: "CERT-002",
    studentId: "AAU/2024/002",
    studentName: "Tigist Haile",
    programme: "BSc Electrical Engineering",
    graduationDate: "2024-07-15",
    sha256Hash: "0xb4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5",
    ipfsCid: "QmW7RvUtoM5nXFfrQdVrFtvGfKFmG7AHE8P34isapyhDyY",
    txHash: "0x2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c",
    status: "active",
    issuedAt: "2024-07-21",
    version: 1,
  },
  {
    id: "CERT-003",
    studentId: "AAU/2023/115",
    studentName: "Dawit Mekonnen",
    programme: "BA Economics",
    graduationDate: "2023-07-10",
    sha256Hash: "0xc5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6",
    ipfsCid: "QmX8SvUtoM5nYGgrRdWsGuwHgLGnH8BIF9Q45jsbrziEzZ",
    txHash: "0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d",
    status: "revoked",
    issuedAt: "2023-08-01",
    version: 1,
  },
  {
    id: "CERT-004",
    studentId: "AAU/2024/033",
    studentName: "Sara Tesfaye",
    programme: "MSc Information Systems",
    graduationDate: "2024-06-20",
    sha256Hash: "0xd6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7",
    ipfsCid: "QmY9TwVupN6oZHhsSeXtHvxIhMInI9CJG0R56ktcsqjFaA",
    txHash: "0x4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e",
    status: "versioned",
    issuedAt: "2024-06-25",
    version: 2,
  },
]

export function IssuedCertificates() {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const filtered = MOCK_CERTIFICATES.filter((cert) => {
    const matchesSearch =
      cert.studentName.toLowerCase().includes(search.toLowerCase()) ||
      cert.studentId.toLowerCase().includes(search.toLowerCase()) ||
      cert.programme.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || cert.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-card-foreground">Issued Certificates</CardTitle>
        <CardDescription>
          View and manage all certificates issued by your university.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, ID, or programme..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent">
                {statusFilter === "all" ? "All Status" : statusFilter}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                All Status
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("active")}>
                Active
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("revoked")}>
                Revoked
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("versioned")}>
                Versioned
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead className="hidden md:table-cell">Programme</TableHead>
                <TableHead className="hidden lg:table-cell">Issued</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Ver.</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    No certificates found matching your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((cert) => (
                  <TableRow key={cert.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-card-foreground">{cert.studentName}</p>
                        <p className="text-xs text-muted-foreground">{cert.studentId}</p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {cert.programme}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {cert.issuedAt}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          cert.status === "active"
                            ? "default"
                            : cert.status === "revoked"
                              ? "destructive"
                              : "secondary"
                        }
                        className="text-xs"
                      >
                        {cert.status === "active" && <FileCheck className="mr-1 h-3 w-3" />}
                        {cert.status === "revoked" && <Ban className="mr-1 h-3 w-3" />}
                        {cert.status === "versioned" && <GitBranch className="mr-1 h-3 w-3" />}
                        {cert.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="text-sm text-muted-foreground">v{cert.version}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="gap-1">
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2">
                            <ExternalLink className="h-4 w-4" />
                            View on IPFS
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2">
                            <ExternalLink className="h-4 w-4" />
                            View Transaction
                          </DropdownMenuItem>
                          {cert.status === "active" && (
                            <>
                              <DropdownMenuItem className="gap-2">
                                <GitBranch className="h-4 w-4" />
                                Create New Version
                              </DropdownMenuItem>
                              <DropdownMenuItem className="gap-2 text-destructive">
                                <Ban className="h-4 w-4" />
                                Request Revocation
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Showing {filtered.length} of {MOCK_CERTIFICATES.length} certificates
        </p>
      </CardContent>
    </Card>
  )
}
