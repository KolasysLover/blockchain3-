"use client"

import { Navbar } from "@/components/navbar"
import { useWallet } from "@/hooks/use-wallet"
import { LandingHero } from "@/components/landing-hero"
import { LandingFeatures } from "@/components/landing-features"
import { LandingRoles } from "@/components/landing-roles"

export default function Page() {
  const { wallet, isConnecting, connectWallet, connectAs, disconnectWallet } = useWallet()

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        wallet={wallet}
        isConnecting={isConnecting}
        onConnect={connectWallet}
        onConnectAs={connectAs}
        onDisconnect={disconnectWallet}
      />
      <main>
        <LandingHero isConnected={wallet.isConnected} onConnect={connectWallet} />
        <LandingFeatures />
        <LandingRoles />
      </main>
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="text-sm text-muted-foreground">
            CertChain Ethiopia - Blockchain-Based Certificate Verification System
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Ministry of Education, Federal Democratic Republic of Ethiopia
          </p>
        </div>
      </footer>
    </div>
  )
}
