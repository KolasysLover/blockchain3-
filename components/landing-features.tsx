import { Lock, Database, FileCheck, Users, GitBranch, ShieldCheck } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const FEATURES = [
  {
    icon: Lock,
    title: "SHA-256 Integrity",
    description: "Every certificate is hashed with SHA-256 to guarantee file integrity and detect any tampering.",
  },
  {
    icon: Database,
    title: "IPFS Storage",
    description: "Certificate files are stored on IPFS, ensuring decentralized and censorship-resistant storage.",
  },
  {
    icon: FileCheck,
    title: "Blockchain Registry",
    description: "Certificate records are immutably stored on the Ethereum blockchain for permanent verification.",
  },
  {
    icon: Users,
    title: "Multi-Sig Control",
    description: "Sensitive operations require 2-of-3 admin approvals, preventing unauthorized actions.",
  },
  {
    icon: GitBranch,
    title: "Certificate Versioning",
    description: "Corrected certificates are linked to previous versions, maintaining a complete audit trail.",
  },
  {
    icon: ShieldCheck,
    title: "Public Verification",
    description: "Anyone can verify a certificate without creating an account or connecting a wallet.",
  },
]

export function LandingFeatures() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground">
            How It Works
          </h2>
          <p className="mt-4 text-pretty text-muted-foreground">
            A complete ecosystem for issuing, verifying, and managing academic certificates
            on the blockchain.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="border-border bg-card transition-colors hover:border-primary/30">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mb-2 font-semibold text-card-foreground">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
