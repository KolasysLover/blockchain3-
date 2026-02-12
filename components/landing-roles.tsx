import Link from "next/link"
import { Building2, GraduationCap, Search, ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const ROLES = [
  {
    icon: Building2,
    title: "Ministry of Education",
    description: "Manage universities, oversee certificate issuance, handle multi-sig proposals, and monitor system-wide activity.",
    href: "/admin",
    cta: "Admin Dashboard",
    features: ["Register universities", "Multi-sig approvals", "System monitoring", "Role management"],
  },
  {
    icon: GraduationCap,
    title: "University Issuer",
    description: "Upload and register graduate certificates on the blockchain with IPFS storage and cryptographic hashing.",
    href: "/issuer",
    cta: "Issuer Dashboard",
    features: ["Upload certificates", "Generate hashes", "Manage issued certs", "Version control"],
  },
  {
    icon: Search,
    title: "Public Verifier",
    description: "Verify any certificate's authenticity instantly. No account or wallet required - open to everyone.",
    href: "/verify",
    cta: "Verify Now",
    features: ["Hash verification", "Status checking", "No login required", "Instant results"],
  },
]

export function LandingRoles() {
  return (
    <section className="border-t border-border bg-muted/30 py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground">
            System Roles
          </h2>
          <p className="mt-4 text-pretty text-muted-foreground">
            Three distinct user roles with appropriate access levels and capabilities.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {ROLES.map((role) => (
            <Card key={role.title} className="flex flex-col border-border bg-card">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <role.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-card-foreground">{role.title}</CardTitle>
                <CardDescription className="leading-relaxed">{role.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-6">
                <ul className="space-y-2">
                  {role.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button variant="outline" asChild className="w-full gap-2 bg-transparent">
                  <Link href={role.href}>
                    {role.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
