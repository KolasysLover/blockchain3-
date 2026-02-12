/**
 * Smart Contract interaction service.
 *
 * Uses ethers.js v6 to communicate with the deployed contracts on Ganache.
 * Requires MetaMask or a compatible Web3 wallet connected to Ganache.
 */

import { BrowserProvider, Contract, formatEther } from "ethers"
import type { Signer } from "ethers"
import {
  CONTRACT_ADDRESSES,
  ACCESS_CONTROL_ABI,
  CERTIFICATE_REGISTRY_ABI,
  MULTI_SIG_ABI,
} from "./blockchain"
import type { Certificate, UniversityInfo, Proposal } from "./types"
import { UserRole } from "./types"

// ──────────────────────────── Provider / Signer ──────────────

let _provider: BrowserProvider | null = null
let _signer: Signer | null = null

/**
 * Get (or create) an ethers BrowserProvider from window.ethereum (MetaMask).
 */
export function getProvider(): BrowserProvider {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is not installed. Please install MetaMask to interact with the blockchain.")
  }
  if (!_provider) {
    _provider = new BrowserProvider(window.ethereum)
  }
  return _provider
}

/**
 * Get the signer for sending transactions.
 */
export async function getSigner(): Promise<Signer> {
  if (!_signer) {
    const provider = getProvider()
    _signer = await provider.getSigner()
  }
  return _signer
}

/**
 * Reset cached provider/signer (call after wallet disconnect).
 */
export function resetProvider(): void {
  _provider = null
  _signer = null
}

// ──────────────────────────── Contract Instances ──────────────

function getAccessControl(signerOrProvider: Signer | BrowserProvider) {
  return new Contract(
    CONTRACT_ADDRESSES.accessControl,
    ACCESS_CONTROL_ABI,
    signerOrProvider
  )
}

function getCertificateRegistry(signerOrProvider: Signer | BrowserProvider) {
  return new Contract(
    CONTRACT_ADDRESSES.certificateRegistry,
    CERTIFICATE_REGISTRY_ABI,
    signerOrProvider
  )
}

function getMultiSigAdmin(signerOrProvider: Signer | BrowserProvider) {
  return new Contract(
    CONTRACT_ADDRESSES.multiSigAdmin,
    MULTI_SIG_ABI,
    signerOrProvider
  )
}

// ──────────────────────────── Wallet / Connection ─────────────

/**
 * Connect to MetaMask and return the wallet address.
 */
export async function connectWallet(): Promise<string> {
  const provider = getProvider()
  const accounts = await provider.send("eth_requestAccounts", [])
  _signer = await provider.getSigner()
  return accounts[0] as string
}

/**
 * Get the connected wallet address (without prompting).
 */
export async function getConnectedAddress(): Promise<string | null> {
  try {
    const provider = getProvider()
    const accounts = await provider.send("eth_accounts", [])
    return (accounts[0] as string) || null
  } catch {
    return null
  }
}

/**
 * Get the role of a wallet address from the AccessControl contract.
 */
export async function getWalletRole(address: string): Promise<UserRole> {
  const provider = getProvider()
  const ac = getAccessControl(provider)
  const role = await ac.getRole(address)
  return Number(role) as UserRole
}

/**
 * Get the ETH balance of an address (for display).
 */
export async function getBalance(address: string): Promise<string> {
  const provider = getProvider()
  const balance = await provider.getBalance(address)
  return formatEther(balance)
}

// ──────────────────────────── AccessControl Reads ─────────────

export async function isAdmin(address: string): Promise<boolean> {
  const provider = getProvider()
  const ac = getAccessControl(provider)
  return ac.isAdmin(address)
}

export async function isActiveUniversity(address: string): Promise<boolean> {
  const provider = getProvider()
  const ac = getAccessControl(provider)
  return ac.isActiveUniversity(address)
}

export async function getUniversityInfo(address: string): Promise<UniversityInfo> {
  const provider = getProvider()
  const ac = getAccessControl(provider)
  const info = await ac.getUniversityInfo(address)
  return {
    wallet: address,
    name: info[0] as string,
    code: info[1] as string,
    isActive: info[2] as boolean,
    registeredAt: Number(info[3]),
  }
}

export async function getAllUniversities(): Promise<string[]> {
  const provider = getProvider()
  const ac = getAccessControl(provider)
  return ac.getAllUniversities()
}

export async function getAllAdmins(): Promise<string[]> {
  const provider = getProvider()
  const ac = getAccessControl(provider)
  return ac.getAllAdmins()
}

export async function getUniversityCount(): Promise<number> {
  const provider = getProvider()
  const ac = getAccessControl(provider)
  return Number(await ac.getUniversityCount())
}

export async function getAdminCount(): Promise<number> {
  const provider = getProvider()
  const ac = getAccessControl(provider)
  return Number(await ac.getAdminCount())
}

// ──────────────────────────── AccessControl Writes ────────────

export async function registerUniversity(
  wallet: string,
  name: string,
  code: string
): Promise<string> {
  const signer = await getSigner()
  const ac = getAccessControl(signer)
  const tx = await ac.registerUniversity(wallet, name, code)
  const receipt = await tx.wait()
  return receipt.hash as string
}

export async function deactivateUniversity(wallet: string): Promise<string> {
  const signer = await getSigner()
  const ac = getAccessControl(signer)
  const tx = await ac.deactivateUniversity(wallet)
  const receipt = await tx.wait()
  return receipt.hash as string
}

export async function reactivateUniversity(wallet: string): Promise<string> {
  const signer = await getSigner()
  const ac = getAccessControl(signer)
  const tx = await ac.reactivateUniversity(wallet)
  const receipt = await tx.wait()
  return receipt.hash as string
}

export async function addAdmin(address: string): Promise<string> {
  const signer = await getSigner()
  const ac = getAccessControl(signer)
  const tx = await ac.addAdmin(address)
  const receipt = await tx.wait()
  return receipt.hash as string
}

export async function removeAdmin(address: string): Promise<string> {
  const signer = await getSigner()
  const ac = getAccessControl(signer)
  const tx = await ac.removeAdmin(address)
  const receipt = await tx.wait()
  return receipt.hash as string
}

// ──────────────────────────── CertificateRegistry Reads ───────

export async function getTotalCertificates(): Promise<number> {
  const provider = getProvider()
  const cr = getCertificateRegistry(provider)
  return Number(await cr.getTotalCertificates())
}

export async function getCertificate(hash: string): Promise<Certificate> {
  const provider = getProvider()
  const cr = getCertificateRegistry(provider)
  const cert = await cr.getCertificate(hash)
  return {
    sha256Hash: cert.sha256Hash,
    fuzzyHash: cert.fuzzyHash,
    ipfsCid: cert.ipfsCid,
    issuer: cert.issuer,
    studentId: cert.studentId,
    studentName: cert.studentName,
    programme: cert.programme,
    graduationDate: cert.graduationDate,
    issuedAt: Number(cert.issuedAt),
    status: Number(cert.status),
    revocationReason: cert.revocationReason,
    revokedAt: Number(cert.revokedAt),
    previousVersion: cert.previousVersion,
    nextVersion: cert.nextVersion,
    versionNumber: Number(cert.versionNumber),
  }
}

export async function getStudentCertificates(studentId: string): Promise<string[]> {
  const provider = getProvider()
  const cr = getCertificateRegistry(provider)
  return cr.getStudentCertificates(studentId)
}

export async function getUniversityCertificates(university: string): Promise<string[]> {
  const provider = getProvider()
  const cr = getCertificateRegistry(provider)
  return cr.getUniversityCertificates(university)
}

export async function getFuzzyHash(
  sha256Hash: string
): Promise<{ storedFuzzyHash: string; exists: boolean }> {
  const provider = getProvider()
  const cr = getCertificateRegistry(provider)
  const result = await cr.getFuzzyHash(sha256Hash)
  return {
    storedFuzzyHash: result[0] as string,
    exists: result[1] as boolean,
  }
}

export async function getVersionChain(hash: string): Promise<string[]> {
  const provider = getProvider()
  const cr = getCertificateRegistry(provider)
  return cr.getVersionChain(hash)
}

export async function getCertificateIssuerInfo(
  hash: string
): Promise<{ universityName: string; universityCode: string; isActive: boolean }> {
  const provider = getProvider()
  const cr = getCertificateRegistry(provider)
  const info = await cr.getCertificateIssuerInfo(hash)
  return {
    universityName: info[0] as string,
    universityCode: info[1] as string,
    isActive: info[2] as boolean,
  }
}

// ──────────────────────────── CertificateRegistry Writes ──────

/**
 * Issue a new certificate on-chain.
 * Returns the transaction hash.
 */
export async function issueCertificate(params: {
  sha256Hash: string
  fuzzyHash: string
  ipfsCid: string
  studentId: string
  studentName: string
  programme: string
  graduationDate: string
}): Promise<string> {
  const signer = await getSigner()
  const cr = getCertificateRegistry(signer)
  const tx = await cr.issueCertificate(
    params.sha256Hash,
    params.fuzzyHash,
    params.ipfsCid,
    params.studentId,
    params.studentName,
    params.programme,
    params.graduationDate
  )
  const receipt = await tx.wait()
  return receipt.hash as string
}

/**
 * Verify a certificate by its SHA-256 hash.
 * This is a write call that emits an event (for audit logging).
 */
export async function verifyCertificate(
  sha256Hash: string
): Promise<{ status: string; cert: Certificate }> {
  const signer = await getSigner()
  const cr = getCertificateRegistry(signer)
  const result = await cr.verifyCertificate(sha256Hash)
  return {
    status: result[0] as string,
    cert: {
      sha256Hash: result[1].sha256Hash,
      fuzzyHash: result[1].fuzzyHash,
      ipfsCid: result[1].ipfsCid,
      issuer: result[1].issuer,
      studentId: result[1].studentId,
      studentName: result[1].studentName,
      programme: result[1].programme,
      graduationDate: result[1].graduationDate,
      issuedAt: Number(result[1].issuedAt),
      status: Number(result[1].status),
      revocationReason: result[1].revocationReason,
      revokedAt: Number(result[1].revokedAt),
      previousVersion: result[1].previousVersion,
      nextVersion: result[1].nextVersion,
      versionNumber: Number(result[1].versionNumber),
    },
  }
}

/**
 * Issue a new version of an existing certificate (for corrections).
 */
export async function issueNewVersion(params: {
  oldHash: string
  newSha256Hash: string
  newFuzzyHash: string
  newIpfsCid: string
}): Promise<string> {
  const signer = await getSigner()
  const cr = getCertificateRegistry(signer)
  const tx = await cr.issueNewVersion(
    params.oldHash,
    params.newSha256Hash,
    params.newFuzzyHash,
    params.newIpfsCid
  )
  const receipt = await tx.wait()
  return receipt.hash as string
}

// ──────────────────────────── MultiSig Reads ──────────────────

export async function getTotalProposals(): Promise<number> {
  const provider = getProvider()
  const ms = getMultiSigAdmin(provider)
  return Number(await ms.getTotalProposals())
}

export async function getPendingProposals(): Promise<number[]> {
  const provider = getProvider()
  const ms = getMultiSigAdmin(provider)
  const ids = await ms.getPendingProposals()
  return ids.map((id: bigint) => Number(id))
}

export async function getProposal(id: number): Promise<Proposal> {
  const provider = getProvider()
  const ms = getMultiSigAdmin(provider)
  const p = await ms.getProposal(id)
  return {
    id: Number(p.id),
    proposalType: Number(p.proposalType),
    status: Number(p.status),
    proposer: p.proposer as string,
    createdAt: Number(p.createdAt),
    expiresAt: Number(p.expiresAt),
    approvalCount: Number(p.approvalCount),
    targetAddress: p.targetAddress as string,
    certHash: p.certHash as string,
    stringParam1: p.stringParam1 as string,
    stringParam2: p.stringParam2 as string,
  }
}

export async function hasAdminApproved(
  proposalId: number,
  adminAddress: string
): Promise<boolean> {
  const provider = getProvider()
  const ms = getMultiSigAdmin(provider)
  return ms.hasAdminApproved(proposalId, adminAddress)
}

export async function getRequiredApprovals(): Promise<number> {
  const provider = getProvider()
  const ms = getMultiSigAdmin(provider)
  return Number(await ms.requiredApprovals())
}

// ──────────────────────────── MultiSig Writes ─────────────────

export async function proposeRevocation(
  certHash: string,
  reason: string
): Promise<{ txHash: string; proposalId: number }> {
  const signer = await getSigner()
  const ms = getMultiSigAdmin(signer)
  const tx = await ms.proposeRevocation(certHash, reason)
  const receipt = await tx.wait()

  // Extract proposal ID from event logs
  const event = receipt.logs.find(
    (log: { fragment?: { name: string } }) => log.fragment?.name === "ProposalCreated"
  )
  const proposalId = event ? Number(event.args[0]) : -1

  return { txHash: receipt.hash as string, proposalId }
}

export async function proposeUniversityRegistration(
  wallet: string,
  name: string,
  code: string
): Promise<string> {
  const signer = await getSigner()
  const ms = getMultiSigAdmin(signer)
  const tx = await ms.proposeUniversityRegistration(wallet, name, code)
  const receipt = await tx.wait()
  return receipt.hash as string
}

export async function proposeUniversityDeactivation(wallet: string): Promise<string> {
  const signer = await getSigner()
  const ms = getMultiSigAdmin(signer)
  const tx = await ms.proposeUniversityDeactivation(wallet)
  const receipt = await tx.wait()
  return receipt.hash as string
}

export async function approveProposal(proposalId: number): Promise<string> {
  const signer = await getSigner()
  const ms = getMultiSigAdmin(signer)
  const tx = await ms.approveProposal(proposalId)
  const receipt = await tx.wait()
  return receipt.hash as string
}

export async function cancelProposal(proposalId: number): Promise<string> {
  const signer = await getSigner()
  const ms = getMultiSigAdmin(signer)
  const tx = await ms.cancelProposal(proposalId)
  const receipt = await tx.wait()
  return receipt.hash as string
}
