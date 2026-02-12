"use client"

import { Navbar } from "@/components/navbar"
import { useWallet } from "@/hooks/use-wallet"
import { UserRole } from "@/lib/types"
import { IssuerOverview } from "@/components/issuer/issuer-overview"
import { CertificateUpload } from "@/components/issuer/certificate-upload"
import { IssuedCertificates } from "@/components/issuer/issued-certificates"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, FileCheck, GraduationCap } from "lucide-react"

export default function IssuerPage() {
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
            <GraduationCap className="h-8 w-8 text-primary" />
          </div>
          <h2 className="mt-6 text-2xl font-bold text-foreground">University Access Required</h2>
          <p className="mt-2 max-w-md text-center text-muted-foreground">
            Connect your university wallet to access the certificate issuing dashboard.
          </p>
        </div>
      </div>
    )
  }

  if (wallet.role !== UserRole.UNIVERSITY_ISSUER && wallet.role !== UserRole.MOE_ADMIN) {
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
            <GraduationCap className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="mt-6 text-2xl font-bold text-foreground">Unauthorized</h2>
          <p className="mt-2 max-w-md text-center text-muted-foreground">
            Your wallet is not registered as a university issuer.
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
          <h1 className="text-3xl font-bold text-foreground">University Issuer Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Upload certificates, generate hashes, and register them on the blockchain.
          </p>
        </div>

        <IssuerOverview />

        <Tabs defaultValue="upload" className="mt-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" className="gap-2">
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Upload Certificate</span>
              <span className="sm:hidden">Upload</span>
            </TabsTrigger>
            <TabsTrigger value="issued" className="gap-2">
              <FileCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Issued Certificates</span>
              <span className="sm:hidden">Issued</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="mt-6">
            <CertificateUpload />
          </TabsContent>

          <TabsContent value="issued" className="mt-6">
            <IssuedCertificates />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
