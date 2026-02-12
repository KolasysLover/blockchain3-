"use client"

import { Navbar } from "@/components/navbar"
import { useWallet } from "@/hooks/use-wallet"
import { VerificationForm } from "@/components/verify/verification-form"

export default function VerifyPage() {
  const { wallet, isConnecting, connectWallet, connectAs, disconnectWallet } =
    useWallet()

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        wallet={wallet}
        isConnecting={isConnecting}
        onConnect={connectWallet}
        onConnectAs={connectAs}
        onDisconnect={disconnectWallet}
      />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground">
            Verify a Certificate
          </h1>
          <p className="mt-2 text-muted-foreground">
            Upload a certificate or enter its hash to check authenticity on the
            blockchain. No wallet connection required.
          </p>
        </div>
        <VerificationForm />
      </main>
    </div>
  )
}
