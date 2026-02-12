// ──────────────────────────── Roles ────────────────────────────

export enum UserRole {
  NONE = 0,
  MOE_ADMIN = 1,
  UNIVERSITY_ISSUER = 2,
}

// ──────────────────────────── Certificate ──────────────────────

export enum CertStatus {
  ACTIVE = 0,
  REVOKED = 1,
  SUPERSEDED = 2,
}

export interface Certificate {
  sha256Hash: string
  fuzzyHash: string
  ipfsCid: string
  issuer: string
  studentId: string
  studentName: string
  programme: string
  graduationDate: string
  issuedAt: number
  status: CertStatus
  revocationReason: string
  revokedAt: number
  previousVersion: string
  nextVersion: string
  versionNumber: number
}

export type VerificationResult = "AUTHENTIC" | "TAMPERED" | "REVOKED" | "NOT_FOUND" | "SUPERSEDED"

// ──────────────────────────── University ───────────────────────

export interface UniversityInfo {
  wallet: string
  name: string
  code: string
  isActive: boolean
  registeredAt: number
}

// ──────────────────────────── Proposals (Multi-Sig) ────────────

export enum ProposalType {
  REVOKE_CERTIFICATE = 0,
  REGISTER_UNIVERSITY = 1,
  DEACTIVATE_UNIVERSITY = 2,
  REACTIVATE_UNIVERSITY = 3,
  ADD_ADMIN = 4,
  REMOVE_ADMIN = 5,
}

export enum ProposalStatus {
  PENDING = 0,
  EXECUTED = 1,
  EXPIRED = 2,
  CANCELLED = 3,
}

export interface Proposal {
  id: number
  proposalType: ProposalType
  status: ProposalStatus
  proposer: string
  createdAt: number
  expiresAt: number
  approvalCount: number
  targetAddress: string
  certHash: string
  stringParam1: string
  stringParam2: string
}

// ──────────────────────────── Wallet / Connection ──────────────

export interface WalletState {
  address: string | null
  isConnected: boolean
  role: UserRole
  chainId: number | null
}

// ──────────────────────────── Stats ────────────────────────────

export interface SystemStats {
  totalCertificates: number
  totalUniversities: number
  totalAdmins: number
  pendingProposals: number
  recentVerifications: number
}
