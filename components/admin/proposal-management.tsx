"use client"

import { useState } from "react"
import { CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { shortenAddress, formatTimestamp, getProposalTypeLabel, getProposalStatusInfo } from "@/lib/blockchain"
import { ProposalStatus } from "@/lib/types"
import type { Proposal } from "@/lib/types"

const MOCK_PROPOSALS: Proposal[] = [
  {
    id: 1,
    proposalType: 1,
    status: ProposalStatus.PENDING,
    proposer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    createdAt: 1710374400,
    expiresAt: 1710547200,
    approvalCount: 1,
    targetAddress: "0xdF3e18d64BC6A983f673Ab319CCaE4f1a57C7097",
    certHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    stringParam1: "Adama Science and Technology University",
    stringParam2: "ASTU",
  },
  {
    id: 2,
    proposalType: 0,
    status: ProposalStatus.PENDING,
    proposer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    createdAt: 1710288000,
    expiresAt: 1710460800,
    approvalCount: 1,
    targetAddress: "0x0000000000000000000000000000000000000000",
    certHash: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    stringParam1: "Fraudulent certificate detected",
    stringParam2: "",
  },
  {
    id: 3,
    proposalType: 2,
    status: ProposalStatus.EXECUTED,
    proposer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    createdAt: 1709856000,
    expiresAt: 1710028800,
    approvalCount: 2,
    targetAddress: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
    certHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    stringParam1: "",
    stringParam2: "",
  },
]

const REQUIRED_APPROVALS = 2

export function ProposalManagement() {
  const [proposals, setProposals] = useState(MOCK_PROPOSALS)

  function handleApprove(proposalId: number) {
    setProposals((prev) =>
      prev.map((p) => {
        if (p.id !== proposalId) return p
        const newCount = p.approvalCount + 1
        return {
          ...p,
          approvalCount: newCount,
          status: newCount >= REQUIRED_APPROVALS ? ProposalStatus.EXECUTED : p.status,
        }
      })
    )
  }

  const pendingCount = proposals.filter((p) => p.status === ProposalStatus.PENDING).length

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-card-foreground">Multi-Sig Proposals</CardTitle>
        <CardDescription>
          Review and approve pending proposals. Each action requires {REQUIRED_APPROVALS} of 3 admin
          approvals to execute.
          {pendingCount > 0 && (
            <span className="ml-1 font-medium text-warning">
              {pendingCount} pending {pendingCount === 1 ? "proposal" : "proposals"}.
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {proposals.map((proposal) => {
            const statusInfo = getProposalStatusInfo(proposal.status)
            const progressPercent = (proposal.approvalCount / REQUIRED_APPROVALS) * 100

            return (
              <div
                key={proposal.id}
                className="rounded-lg border border-border p-4 transition-colors hover:bg-muted/30"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">#{proposal.id}</span>
                      <Badge variant="outline" className="text-xs">
                        {getProposalTypeLabel(proposal.proposalType)}
                      </Badge>
                      <Badge className={`text-xs ${statusInfo.color}`}>
                        {statusInfo.label}
                      </Badge>
                    </div>

                    {proposal.stringParam1 && (
                      <p className="text-sm text-card-foreground">
                        {proposal.proposalType === 1 ? (
                          <>Register: <span className="font-medium">{proposal.stringParam1}</span> ({proposal.stringParam2})</>
                        ) : proposal.proposalType === 0 ? (
                          <>Reason: <span className="font-medium">{proposal.stringParam1}</span></>
                        ) : (
                          <span className="font-medium">{proposal.stringParam1}</span>
                        )}
                      </p>
                    )}

                    {proposal.targetAddress !== "0x0000000000000000000000000000000000000000" && (
                      <p className="text-xs text-muted-foreground">
                        Target: <span className="font-mono">{shortenAddress(proposal.targetAddress)}</span>
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Proposed: {formatTimestamp(proposal.createdAt)}
                      </span>
                      <span>
                        By: <span className="font-mono">{shortenAddress(proposal.proposer)}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Progress value={progressPercent} className="h-2 flex-1" />
                      <span className="text-xs font-medium text-muted-foreground">
                        {proposal.approvalCount}/{REQUIRED_APPROVALS}
                      </span>
                    </div>
                  </div>

                  {proposal.status === ProposalStatus.PENDING && (
                    <Button
                      size="sm"
                      onClick={() => handleApprove(proposal.id)}
                      className="gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve
                    </Button>
                  )}

                  {proposal.status === ProposalStatus.EXECUTED && (
                    <div className="flex items-center gap-1 text-sm text-success">
                      <CheckCircle2 className="h-4 w-4" />
                      Executed
                    </div>
                  )}

                  {proposal.status === ProposalStatus.EXPIRED && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <AlertCircle className="h-4 w-4" />
                      Expired
                    </div>
                  )}

                  {proposal.status === ProposalStatus.CANCELLED && (
                    <div className="flex items-center gap-1 text-sm text-destructive">
                      <XCircle className="h-4 w-4" />
                      Cancelled
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
