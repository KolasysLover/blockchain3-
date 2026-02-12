"use client"

import { useState } from "react"
import { Plus, UserMinus } from "lucide-react"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { shortenAddress } from "@/lib/blockchain"

interface AdminEntry {
  address: string
  label: string
  isOwner: boolean
}

const MOCK_ADMINS: AdminEntry[] = [
  {
    address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    label: "Admin 1 (Deployer)",
    isOwner: true,
  },
  {
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    label: "Admin 2",
    isOwner: false,
  },
  {
    address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    label: "Admin 3",
    isOwner: false,
  },
]

export function AdminManagement() {
  const [admins, setAdmins] = useState(MOCK_ADMINS)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newAdminAddress, setNewAdminAddress] = useState("")

  function handleProposeAdd() {
    if (!newAdminAddress) return
    // In production, this would create a multi-sig proposal
    setAdmins((prev) => [
      ...prev,
      { address: newAdminAddress, label: `Admin ${prev.length + 1}`, isOwner: false },
    ])
    setNewAdminAddress("")
    setDialogOpen(false)
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-card-foreground">MoE Administrators</CardTitle>
          <CardDescription>
            Manage admin wallets. Adding or removing admins requires multi-sig approval (2 of 3).
          </CardDescription>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Propose Admin
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Propose New Admin</DialogTitle>
              <DialogDescription>
                Submit a multi-sig proposal to add a new MoE administrator. Requires 2-of-3 approval.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="admin-address">Wallet Address</Label>
                <Input
                  id="admin-address"
                  placeholder="0x..."
                  value={newAdminAddress}
                  onChange={(e) => setNewAdminAddress(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleProposeAdd}>Submit Proposal</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Label</TableHead>
              <TableHead>Wallet Address</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {admins.map((admin) => (
              <TableRow key={admin.address}>
                <TableCell className="font-medium text-card-foreground">{admin.label}</TableCell>
                <TableCell className="font-mono text-sm text-muted-foreground">
                  {shortenAddress(admin.address)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="border-primary/30 text-primary">
                      MoE Admin
                    </Badge>
                    {admin.isOwner && (
                      <Badge className="bg-primary/15 text-primary hover:bg-primary/20">
                        Owner
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {!admin.isOwner && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      title="Propose removal"
                    >
                      <UserMinus className="h-4 w-4" />
                      <span className="sr-only">Propose removal</span>
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
