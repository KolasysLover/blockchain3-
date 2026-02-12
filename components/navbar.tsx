"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Shield, Wallet, LogOut, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { shortenAddress } from "@/lib/blockchain"
import { UserRole } from "@/lib/types"
import type { WalletState } from "@/lib/types"

interface NavbarProps {
  wallet: WalletState
  isConnecting: boolean
  onConnect: () => void
  onConnectAs: (index: number) => void
  onDisconnect: () => void
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/admin", label: "Admin", role: UserRole.MOE_ADMIN },
  { href: "/issuer", label: "Issuer", role: UserRole.UNIVERSITY_ISSUER },
  { href: "/verify", label: "Verify" },
]

function getRoleLabel(role: UserRole): string {
  switch (role) {
    case UserRole.MOE_ADMIN:
      return "MoE Admin"
    case UserRole.UNIVERSITY_ISSUER:
      return "University"
    default:
      return "Public"
  }
}

export function Navbar({ wallet, isConnecting, onConnect, onConnectAs, onDisconnect }: NavbarProps) {
  const pathname = usePathname()

  const visibleLinks = NAV_LINKS.filter((link) => {
    if (!link.role) return true
    if (!wallet.isConnected) return false
    return wallet.role === link.role || wallet.role === UserRole.MOE_ADMIN
  })

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold leading-tight text-foreground">CertChain</span>
              <span className="text-xs leading-tight text-muted-foreground">Ethiopia</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {visibleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  pathname === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {wallet.isConnected ? (
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="hidden border-primary/30 text-primary sm:inline-flex">
                {getRoleLabel(wallet.role)}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                    <Wallet className="h-4 w-4" />
                    <span className="hidden sm:inline">{shortenAddress(wallet.address || "")}</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-xs text-muted-foreground">Connected as</p>
                    <p className="font-mono text-xs text-foreground">{wallet.address}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-xs text-muted-foreground" disabled>
                    Switch Account (Demo)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onConnectAs(0)}>
                    Admin 1 (Deployer)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onConnectAs(1)}>
                    Admin 2
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onConnectAs(3)}>
                    Addis Ababa University
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onConnectAs(4)}>
                    Bahir Dar University
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onDisconnect} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button onClick={onConnect} disabled={isConnecting} size="sm" className="gap-2">
              <Wallet className="h-4 w-4" />
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
