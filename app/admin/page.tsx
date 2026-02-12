"use client"

import { Navbar } from "@/components/navbar"
import { useWallet } from "@/hooks/use-wallet"
import { UserRole } from "@/lib/types"
import { AdminOverview } from "@/components/admin/admin-overview"
import { UniversityManagement } from "@/components/admin/university-management"
import { ProposalManagement } from "@/components/admin/proposal-management"
import { AdminManagement } from "@/components/admin/admin-management"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, Building2, FileText, Users } from "lucide-react"

export default function AdminPage() {
  const { wallet, isConnecting, connectWallet, connectAs, disconnectWallet } = useWallet()

  if (!wallet.isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar
          wallet={wallet}
          isConnecting={isConnecting}
          onConnect={connectWallet}
          onConnectAs={connectAs}
          onDisconnect={disconnectWallet}
        />
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <h2 className="mt-6 text-2xl font-bold text-foreground">Admin Access Required</h2>
          <p className="mt-2 max-w-md text-center text-muted-foreground">
            Connect your MoE Admin wallet to access the administration dashboard.
          </p>
        </div>
      </div>
    )
  }

  if (wallet.role !== UserRole.MOE_ADMIN) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar
          wallet={wallet}
          isConnecting={isConnecting}
          onConnect={connectWallet}
          onConnectAs={connectAs}
          onDisconnect={disconnectWallet}
        />
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10">
            <Shield className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="mt-6 text-2xl font-bold text-foreground">Unauthorized</h2>
          <p className="mt-2 max-w-md text-center text-muted-foreground">
            Your wallet does not have MoE Admin privileges. Please connect with an authorized admin wallet.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        wallet={wallet}
        isConnecting={isConnecting}
        onConnect={connectWallet}
        onConnectAs={connectAs}
        onDisconnect={disconnectWallet}
      />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">MoE Admin Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Manage universities, review proposals, and monitor system activity.
          </p>
        </div>

        <AdminOverview />

        <Tabs defaultValue="universities" className="mt-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="universities" className="gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Universities</span>
            </TabsTrigger>
            <TabsTrigger value="proposals" className="gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Proposals</span>
            </TabsTrigger>
            <TabsTrigger value="admins" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Admins</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="universities" className="mt-6">
            <UniversityManagement />
          </TabsContent>

          <TabsContent value="proposals" className="mt-6">
            <ProposalManagement />
          </TabsContent>

          <TabsContent value="admins" className="mt-6">
            <AdminManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
