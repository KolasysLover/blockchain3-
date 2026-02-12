"use client"

import Link from "next/link"
import { Shield, ArrowRight, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"

interface LandingHeroProps {
  isConnected: boolean
  onConnect: () => void
}

export function LandingHero({ isConnected, onConnect }: LandingHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.08),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary">
            <Shield className="h-4 w-4" />
            Blockchain-Verified Credentials
          </div>
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Trusted Certificate Verification for Ethiopia
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            A decentralized system powered by Ethereum blockchain and IPFS to issue, store,
            and verify academic certificates with tamper-proof integrity. Built for the
            Ministry of Education.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            {isConnected ? (
              <>
                <Button size="lg" asChild className="gap-2">
                  <Link href="/admin">
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/verify">Verify a Certificate</Link>
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" onClick={onConnect} className="gap-2">
                  <Wallet className="h-4 w-4" />
                  Connect Wallet
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/verify">
                    Public Verification
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
