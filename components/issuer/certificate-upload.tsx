"use client"

import React from "react"

import { useState, useRef } from "react"
import { Upload, FileText, Hash, Database, LinkIcon, CheckCircle2, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

interface UploadState {
  step: "idle" | "file-selected" | "hashing" | "uploading-ipfs" | "registering" | "complete"
  file: File | null
  sha256Hash: string
  fuzzyHash: string
  ipfsCid: string
  txHash: string
}

const INITIAL_STATE: UploadState = {
  step: "idle",
  file: null,
  sha256Hash: "",
  fuzzyHash: "",
  ipfsCid: "",
  txHash: "",
}

export function CertificateUpload() {
  const [state, setState] = useState<UploadState>(INITIAL_STATE)
  const [studentId, setStudentId] = useState("")
  const [studentName, setStudentName] = useState("")
  const [programme, setProgramme] = useState("")
  const [graduationDate, setGraduationDate] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setState((prev) => ({ ...prev, step: "file-selected", file }))
  }

  async function handleUpload() {
    if (!state.file || !studentId || !studentName || !programme || !graduationDate) return

    // Step 1: Generate SHA-256 hash
    setState((prev) => ({ ...prev, step: "hashing" }))
    await new Promise((r) => setTimeout(r, 1000))

    // Simulate hash generation
    const mockHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
    const mockFuzzy = "3:" + Array.from({ length: 20 }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("")
    setState((prev) => ({ ...prev, sha256Hash: mockHash, fuzzyHash: mockFuzzy }))

    // Step 2: Upload to IPFS
    setState((prev) => ({ ...prev, step: "uploading-ipfs" }))
    await new Promise((r) => setTimeout(r, 1500))

    const mockCid = "Qm" + Array.from({ length: 44 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 62)]).join("")
    setState((prev) => ({ ...prev, ipfsCid: mockCid }))

    // Step 3: Register on blockchain
    setState((prev) => ({ ...prev, step: "registering" }))
    await new Promise((r) => setTimeout(r, 2000))

    const mockTx = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
    setState((prev) => ({ ...prev, step: "complete", txHash: mockTx }))
  }

  function handleReset() {
    setState(INITIAL_STATE)
    setStudentId("")
    setStudentName("")
    setProgramme("")
    setGraduationDate("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const isProcessing = ["hashing", "uploading-ipfs", "registering"].includes(state.step)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Upload Form */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-card-foreground">Upload Certificate</CardTitle>
          <CardDescription>
            Upload a certificate file (PDF or image) with student details. The system will
            generate hashes, store on IPFS, and register on the blockchain.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* File Upload */}
          <div className="space-y-2">
            <Label>Certificate File</Label>
            <div
              className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary/50 hover:bg-muted/30"
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileSelect}
                className="hidden"
              />
              {state.file ? (
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium text-card-foreground">{state.file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(state.file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Click to upload PDF or image</p>
                  <p className="text-xs text-muted-foreground">Max file size: 10MB</p>
                </>
              )}
            </div>
          </div>

          {/* Student Details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="student-id">Student ID</Label>
              <Input
                id="student-id"
                placeholder="e.g., AAU/2024/001"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                disabled={isProcessing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="student-name">Student Name</Label>
              <Input
                id="student-name"
                placeholder="e.g., Abebe Kebede"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                disabled={isProcessing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="programme">Programme</Label>
              <Input
                id="programme"
                placeholder="e.g., BSc Computer Science"
                value={programme}
                onChange={(e) => setProgramme(e.target.value)}
                disabled={isProcessing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="grad-date">Graduation Date</Label>
              <Input
                id="grad-date"
                type="date"
                value={graduationDate}
                onChange={(e) => setGraduationDate(e.target.value)}
                disabled={isProcessing}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleUpload}
              disabled={!state.file || !studentId || !studentName || !programme || !graduationDate || isProcessing || state.step === "complete"}
              className="flex-1 gap-2"
            >
              {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
              {state.step === "complete" ? "Registered" : "Upload & Register"}
            </Button>
            {state.step === "complete" && (
              <Button variant="outline" onClick={handleReset}>
                New Upload
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Progress / Results */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-card-foreground">Registration Progress</CardTitle>
          <CardDescription>
            Track the certificate registration process step by step.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Step 1: Hash Generation */}
            <StepItem
              icon={Hash}
              title="SHA-256 Hash Generation"
              description="Computing cryptographic hash of the certificate file"
              status={getStepStatus(state.step, "hashing", ["uploading-ipfs", "registering", "complete"])}
              value={state.sha256Hash}
            />

            <Separator />

            {/* Step 2: Fuzzy Hash */}
            <StepItem
              icon={Hash}
              title="Fuzzy Hash (ssdeep)"
              description="Generating similarity hash for tamper detection"
              status={getStepStatus(state.step, "hashing", ["uploading-ipfs", "registering", "complete"])}
              value={state.fuzzyHash}
            />

            <Separator />

            {/* Step 3: IPFS Upload */}
            <StepItem
              icon={Database}
              title="IPFS Storage"
              description="Uploading certificate file to decentralized storage"
              status={getStepStatus(state.step, "uploading-ipfs", ["registering", "complete"])}
              value={state.ipfsCid}
            />

            <Separator />

            {/* Step 4: Blockchain Registration */}
            <StepItem
              icon={LinkIcon}
              title="Blockchain Registration"
              description="Recording certificate data on the Ethereum blockchain"
              status={getStepStatus(state.step, "registering", ["complete"])}
              value={state.txHash}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function getStepStatus(
  currentStep: string,
  activeStep: string,
  completedAfter: string[]
): "pending" | "active" | "complete" {
  if (completedAfter.includes(currentStep)) return "complete"
  if (currentStep === activeStep) return "active"
  return "pending"
}

interface StepItemProps {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  status: "pending" | "active" | "complete"
  value: string
}

function StepItem({ icon: Icon, title, description, status, value }: StepItemProps) {
  return (
    <div className="flex items-start gap-4">
      <div
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          status === "complete"
            ? "bg-success/15 text-success"
            : status === "active"
              ? "bg-primary/15 text-primary"
              : "bg-muted text-muted-foreground"
        }`}
      >
        {status === "complete" ? (
          <CheckCircle2 className="h-5 w-5" />
        ) : status === "active" ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Icon className="h-5 w-5" />
        )}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-card-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
        {value && (
          <p className="mt-1 break-all rounded bg-muted/50 px-2 py-1 font-mono text-xs text-muted-foreground">
            {value}
          </p>
        )}
      </div>
    </div>
  )
}
