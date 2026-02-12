"use client"

import { useState } from "react"
import { Plus, MoreHorizontal, Ban, RotateCcw } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { shortenAddress, formatTimestamp } from "@/lib/blockchain"
import type { UniversityInfo } from "@/lib/types"

const MOCK_UNIVERSITIES: UniversityInfo[] = [
  {
    wallet: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    name: "Addis Ababa University",
    code: "AAU",
    isActive: true,
    registeredAt: 1706745600,
  },
  {
    wallet: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    name: "Bahir Dar University",
    code: "BDU",
    isActive: true,
    registeredAt: 1707350400,
  },
  {
    wallet: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
    name: "Jimma University",
    code: "JU",
    isActive: true,
    registeredAt: 1707955200,
  },
  {
    wallet: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
    name: "Hawassa University",
    code: "HU",
    isActive: false,
    registeredAt: 1708560000,
  },
  {
    wallet: "0x14dC79964da2C08dfa4B27006C169E56FEf8Ed28",
    name: "Mekelle University",
    code: "MU",
    isActive: true,
    registeredAt: 1709164800,
  },
  {
    wallet: "0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f",
    name: "Gondar University",
    code: "GU",
    isActive: true,
    registeredAt: 1709769600,
  },
]

export function UniversityManagement() {
  const [universities, setUniversities] = useState(MOCK_UNIVERSITIES)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newUni, setNewUni] = useState({ wallet: "", name: "", code: "" })

  function handleRegister() {
    if (!newUni.wallet || !newUni.name || !newUni.code) return

    const uni: UniversityInfo = {
      wallet: newUni.wallet,
      name: newUni.name,
      code: newUni.code,
      isActive: true,
      registeredAt: Math.floor(Date.now() / 1000),
    }
    setUniversities((prev) => [...prev, uni])
    setNewUni({ wallet: "", name: "", code: "" })
    setDialogOpen(false)
  }

  function handleToggleStatus(wallet: string) {
    setUniversities((prev) =>
      prev.map((u) => (u.wallet === wallet ? { ...u, isActive: !u.isActive } : u))
    )
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-card-foreground">Registered Universities</CardTitle>
          <CardDescription>
            Manage university wallet assignments and access privileges.
          </CardDescription>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Register University
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Register New University</DialogTitle>
              <DialogDescription>
                Assign a blockchain wallet address to a recognized university. This action
                will be submitted as a multi-sig proposal requiring 2-of-3 admin approval.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="uni-wallet">Wallet Address</Label>
                <Input
                  id="uni-wallet"
                  placeholder="0x..."
                  value={newUni.wallet}
                  onChange={(e) => setNewUni((prev) => ({ ...prev, wallet: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="uni-name">University Name</Label>
                <Input
                  id="uni-name"
                  placeholder="e.g., Addis Ababa University"
                  value={newUni.name}
                  onChange={(e) => setNewUni((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="uni-code">University Code</Label>
                <Input
                  id="uni-code"
                  placeholder="e.g., AAU"
                  value={newUni.code}
                  onChange={(e) => setNewUni((prev) => ({ ...prev, code: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleRegister}>Submit Proposal</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>University</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Wallet</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Registered</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {universities.map((uni) => (
                <TableRow key={uni.wallet}>
                  <TableCell className="font-medium text-card-foreground">{uni.name}</TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">{uni.code}</TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">
                    {shortenAddress(uni.wallet)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={uni.isActive ? "default" : "secondary"}
                      className={
                        uni.isActive
                          ? "bg-success/15 text-success hover:bg-success/20"
                          : "bg-destructive/15 text-destructive hover:bg-destructive/20"
                      }
                    >
                      {uni.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatTimestamp(uni.registeredAt)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleToggleStatus(uni.wallet)}
                          className={uni.isActive ? "text-destructive" : ""}
                        >
                          {uni.isActive ? (
                            <>
                              <Ban className="mr-2 h-4 w-4" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <RotateCcw className="mr-2 h-4 w-4" />
                              Reactivate
                            </>
                          )}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
