"use client"

import React from "react"
import { useState, useRef } from "react"
import {
  Upload,
  FileText,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  Loader2,
  ShieldCheck,
  Hash,
  Calendar,
  GraduationCap,
  Building2,
  ExternalLink,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type VerificationStatus = "AUTHENTIC" | "TAMPERED" | "REVOKED" | "NOT_FOUND"

interface VerificationResult {
  status: VerificationStatus
  studentId: string
  studentName: string
  programme: string
  universityName: string
  graduationDate: string
  issuedAt: string
  issuerAddress: string
  ipfsCid: string
  sha256Hash: string
  fuzzyMatch: number
  txHash: string
  version: number
}

export function VerificationForm() {
  const [isVerifying, setIsVerifying] = useState(false)
  const [result, setResult] = useState<VerificationResult | null>(null)
  const [hashInput, setHashInput] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleVerifyByFile() {
    if (!file) return
    setIsVerifying(true)
    setResult(null)

    // Simulate hashing and blockchain query
    await new Promise((r) => setTimeout(r, 2500))

    // Simulated result
    setResult({
      status: "AUTHENTIC",
      studentId: "AAU/2024/001",
      studentName: "Abebe Kebede",
      programme: "BSc Computer Science",
      universityName: "Addis Ababa University",
      graduationDate: "2024-07-15",
      issuedAt: "2024-07-20",
      issuerAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18",
      ipfsCid: "QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX",
      sha256Hash:
        "0xa3f2e1c9d8b7065f4e3d2c1b0a9f8e7d6c5b4a3f2e1c9d8b7065f4e3d2c1b0a",
      fuzzyMatch: 100,
      txHash:
        "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
      version: 1,
    })
    setIsVerifying(false)
  }

  async function handleVerifyByHash() {
    if (!hashInput.trim()) return
    setIsVerifying(true)
    setResult(null)

    await new Promise((r) => setTimeout(r, 2000))

    // Random result for demo
    const outcomes: VerificationStatus[] = [
      "AUTHENTIC",
      "TAMPERED",
      "REVOKED",
      "NOT_FOUND",
    ]
    const randomStatus = outcomes[Math.floor(Math.random() * outcomes.length)]

    if (randomStatus === "NOT_FOUND") {
      setResult({
        status: "NOT_FOUND",
        studentId: "",
        studentName: "",
        programme: "",
        universityName: "",
        graduationDate: "",
        issuedAt: "",
        issuerAddress: "",
        ipfsCid: "",
        sha256Hash: hashInput,
        fuzzyMatch: 0,
        txHash: "",
        version: 0,
      })
    } else {
      setResult({
        status: randomStatus,
        studentId: "AAU/2024/001",
        studentName: "Abebe Kebede",
        programme: "BSc Computer Science",
        universityName: "Addis Ababa University",
        graduationDate: "2024-07-15",
        issuedAt: "2024-07-20",
        issuerAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18",
        ipfsCid: "QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX",
        sha256Hash: hashInput,
        fuzzyMatch: randomStatus === "TAMPERED" ? 78 : 100,
        txHash:
          "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
        version: 1,
      })
    }
    setIsVerifying(false)
  }

  function handleReset() {
    setResult(null)
    setHashInput("")
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  return (
    <div className="space-y-6">
      {/* Verification Input */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-card-foreground">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Certificate Verification
          </CardTitle>
          <CardDescription>
            Choose a verification method below. Upload the certificate file for
            the most accurate result, or enter the SHA-256 hash directly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="file">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="file" className="gap-2">
                <Upload className="h-4 w-4" />
                Upload File
              </TabsTrigger>
              <TabsTrigger value="hash" className="gap-2">
                <Hash className="h-4 w-4" />
                Enter Hash
              </TabsTrigger>
            </TabsList>

            <TabsContent value="file" className="mt-4 space-y-4">
              <div
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary/50 hover:bg-muted/30"
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) =>
                  e.key === "Enter" && fileInputRef.current?.click()
                }
                role="button"
                tabIndex={0}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                {file ? (
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium text-card-foreground">
                        {file.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload a certificate (PDF or image)
                    </p>
                  </>
                )}
              </div>
              <Button
                onClick={handleVerifyByFile}
                disabled={!file || isVerifying}
                className="w-full gap-2"
              >
                {isVerifying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                {isVerifying ? "Verifying..." : "Verify Certificate"}
              </Button>
            </TabsContent>

            <TabsContent value="hash" className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hash-input">SHA-256 Hash</Label>
                <Input
                  id="hash-input"
                  placeholder="0x..."
                  value={hashInput}
                  onChange={(e) => setHashInput(e.target.value)}
                  className="font-mono text-sm"
                  disabled={isVerifying}
                />
                <p className="text-xs text-muted-foreground">
                  Enter the 64-character hexadecimal hash of the certificate
                  file.
                </p>
              </div>
              <Button
                onClick={handleVerifyByHash}
                disabled={!hashInput.trim() || isVerifying}
                className="w-full gap-2"
              >
                {isVerifying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                {isVerifying ? "Verifying..." : "Verify by Hash"}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Verification Result */}
      {result && <VerificationResult result={result} onReset={handleReset} />}
    </div>
  )
}

function VerificationResult({
  result,
  onReset,
}: {
  result: VerificationResult
  onReset: () => void
}) {
  const statusConfig: Record<
    VerificationStatus,
    {
      icon: React.ComponentType<{ className?: string }>
      label: string
      bgClass: string
      textClass: string
      borderClass: string
      description: string
    }
  > = {
    AUTHENTIC: {
      icon: CheckCircle2,
      label: "Authentic",
      bgClass: "bg-success/10",
      textClass: "text-success",
      borderClass: "border-success/30",
      description:
        "This certificate is verified as authentic on the blockchain. The document hash matches the registered record.",
    },
    TAMPERED: {
      icon: AlertTriangle,
      label: "Tampered",
      bgClass: "bg-warning/10",
      textClass: "text-warning",
      borderClass: "border-warning/30",
      description:
        "Warning: This certificate appears to have been modified. The hash does not exactly match the registered record, but a similar certificate was found.",
    },
    REVOKED: {
      icon: XCircle,
      label: "Revoked",
      bgClass: "bg-destructive/10",
      textClass: "text-destructive",
      borderClass: "border-destructive/30",
      description:
        "This certificate has been revoked by an authorized administrator. It is no longer valid.",
    },
    NOT_FOUND: {
      icon: HelpCircle,
      label: "Not Found",
      bgClass: "bg-muted",
      textClass: "text-muted-foreground",
      borderClass: "border-border",
      description:
        "No certificate matching this hash was found on the blockchain. It may not have been registered.",
    },
  }

  const config = statusConfig[result.status]
  const StatusIcon = config.icon

  return (
    <Card className={`border-2 ${config.borderClass}`}>
      <CardContent className="pt-6">
        {/* Status Banner */}
        <div
          className={`flex items-center gap-4 rounded-lg p-4 ${config.bgClass}`}
        >
          <StatusIcon className={`h-10 w-10 shrink-0 ${config.textClass}`} />
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-lg font-bold ${config.textClass}`}>
                {config.label}
              </h3>
              <Badge
                variant={
                  result.status === "AUTHENTIC"
                    ? "default"
                    : result.status === "REVOKED"
                      ? "destructive"
                      : "secondary"
                }
              >
                {result.status}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {config.description}
            </p>
          </div>
        </div>

        {/* Certificate Details */}
        {result.status !== "NOT_FOUND" && (
          <>
            <Separator className="my-6" />
            <div className="space-y-4">
              <h4 className="font-semibold text-card-foreground">
                Certificate Details
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <DetailItem
                  icon={GraduationCap}
                  label="Student Name"
                  value={result.studentName}
                />
                <DetailItem
                  icon={Hash}
                  label="Student ID"
                  value={result.studentId}
                />
                <DetailItem
                  icon={Building2}
                  label="University"
                  value={result.universityName}
                />
                <DetailItem
                  icon={GraduationCap}
                  label="Programme"
                  value={result.programme}
                />
                <DetailItem
                  icon={Calendar}
                  label="Graduation Date"
                  value={result.graduationDate}
                />
                <DetailItem
                  icon={Calendar}
                  label="Issued On"
                  value={result.issuedAt}
                />
              </div>

              {result.status === "TAMPERED" && (
                <div className="rounded-lg bg-warning/10 p-3">
                  <p className="text-sm font-medium text-warning">
                    Fuzzy Match: {result.fuzzyMatch}%
                  </p>
                  <p className="text-xs text-muted-foreground">
                    The document is {result.fuzzyMatch}% similar to the original
                    registered certificate. This may indicate modifications.
                  </p>
                </div>
              )}

              <Separator />

              <h4 className="font-semibold text-card-foreground">
                Blockchain Data
              </h4>
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    SHA-256 Hash
                  </p>
                  <p className="break-all rounded bg-muted/50 px-3 py-2 font-mono text-xs text-foreground">
                    {result.sha256Hash}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    IPFS CID
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="flex-1 break-all rounded bg-muted/50 px-3 py-2 font-mono text-xs text-foreground">
                      {result.ipfsCid}
                    </p>
                    <Button variant="ghost" size="sm" className="shrink-0">
                      <ExternalLink className="h-4 w-4" />
                      <span className="sr-only">View on IPFS</span>
                    </Button>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    Transaction Hash
                  </p>
                  <p className="break-all rounded bg-muted/50 px-3 py-2 font-mono text-xs text-foreground">
                    {result.txHash}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Version: v{result.version}</span>
                  <span>
                    Issuer: {result.issuerAddress.slice(0, 10)}...
                    {result.issuerAddress.slice(-8)}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        <Separator className="my-6" />
        <Button variant="outline" onClick={onReset} className="w-full bg-transparent">
          Verify Another Certificate
        </Button>
      </CardContent>
    </Card>
  )
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-card-foreground">{value}</p>
      </div>
    </div>
  )
}
