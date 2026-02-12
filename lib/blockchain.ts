/**
 * Blockchain configuration and contract ABIs
 *
 * After deploying contracts via Remix IDE on Ganache,
 * replace the contract addresses below with your deployed addresses.
 */

// ──────────────────────────── Network Config ──────────────────

export const GANACHE_CONFIG = {
  chainId: 1337,
  chainName: "Ganache Local",
  rpcUrl: "http://127.0.0.1:7545",
  currencySymbol: "ETH",
}

// ──────────────────────────── Contract Addresses ──────────────
// Replace these with your actual deployed contract addresses from Remix

export const CONTRACT_ADDRESSES = {
  accessControl: "0x0000000000000000000000000000000000000000",
  certificateRegistry: "0x0000000000000000000000000000000000000000",
  multiSigAdmin: "0x0000000000000000000000000000000000000000",
}

// ──────────────────────────── IPFS Config ─────────────────────

export const IPFS_CONFIG = {
  apiUrl: "http://127.0.0.1:5001",
  gatewayUrl: "http://127.0.0.1:8080",
}

// ──────────────────────────── ABI Snippets ────────────────────
// Minimal ABIs for frontend interaction (key functions only)

export const ACCESS_CONTROL_ABI = [
  "function roles(address) view returns (uint8)",
  "function universities(address) view returns (string name, string code, bool isActive, uint256 registeredAt)",
  "function isAdmin(address) view returns (bool)",
  "function isActiveUniversity(address) view returns (bool)",
  "function getRole(address) view returns (uint8)",
  "function getUniversityInfo(address) view returns (string name, string code, bool isActive, uint256 registeredAt)",
  "function getUniversityCount() view returns (uint256)",
  "function getAdminCount() view returns (uint256)",
  "function getAllAdmins() view returns (address[])",
  "function getAllUniversities() view returns (address[])",
  "function registerUniversity(address _wallet, string _name, string _code)",
  "function deactivateUniversity(address _wallet)",
  "function reactivateUniversity(address _wallet)",
  "function addAdmin(address _admin)",
  "function removeAdmin(address _admin)",
  "event UniversityRegistered(address indexed wallet, string name, string code, uint256 timestamp)",
  "event UniversityDeactivated(address indexed wallet, uint256 timestamp)",
  "event AdminAdded(address indexed admin, uint256 timestamp)",
] as const

export const CERTIFICATE_REGISTRY_ABI = [
  "function issueCertificate(bytes32 _sha256Hash, string _fuzzyHash, string _ipfsCid, string _studentId, string _studentName, string _programme, string _graduationDate)",
  "function verifyCertificate(bytes32 _sha256Hash) returns (string status, tuple(bytes32 sha256Hash, string fuzzyHash, string ipfsCid, address issuer, string studentId, string studentName, string programme, string graduationDate, uint256 issuedAt, uint8 status, string revocationReason, uint256 revokedAt, bytes32 previousVersion, bytes32 nextVersion, uint256 versionNumber) cert)",
  "function revokeCertificate(bytes32 _sha256Hash, string _reason)",
  "function issueNewVersion(bytes32 _oldHash, bytes32 _newSha256Hash, string _newFuzzyHash, string _newIpfsCid)",
  "function getCertificate(bytes32 _hash) view returns (tuple(bytes32 sha256Hash, string fuzzyHash, string ipfsCid, address issuer, string studentId, string studentName, string programme, string graduationDate, uint256 issuedAt, uint8 status, string revocationReason, uint256 revokedAt, bytes32 previousVersion, bytes32 nextVersion, uint256 versionNumber))",
  "function getStudentCertificates(string _studentId) view returns (bytes32[])",
  "function getUniversityCertificates(address _university) view returns (bytes32[])",
  "function getTotalCertificates() view returns (uint256)",
  "function getFuzzyHash(bytes32 _sha256Hash) view returns (string storedFuzzyHash, bool exists)",
  "function getLatestVersion(bytes32 _hash) view returns (bytes32)",
  "function getVersionChain(bytes32 _hash) view returns (bytes32[])",
  "function getCertificateIssuerInfo(bytes32 _hash) view returns (string universityName, string universityCode, bool isActive)",
  "event CertificateIssued(bytes32 indexed certHash, address indexed issuer, string studentId, string ipfsCid, uint256 timestamp)",
  "event CertificateRevoked(bytes32 indexed certHash, address indexed revokedBy, string reason, uint256 timestamp)",
  "event CertificateVerified(bytes32 indexed certHash, address indexed verifier, bool isAuthentic, uint256 timestamp)",
] as const

export const MULTI_SIG_ABI = [
  "function proposeRevocation(bytes32 _certHash, string _reason) returns (uint256)",
  "function proposeUniversityRegistration(address _wallet, string _name, string _code) returns (uint256)",
  "function proposeUniversityDeactivation(address _wallet) returns (uint256)",
  "function proposeUniversityReactivation(address _wallet) returns (uint256)",
  "function proposeAddAdmin(address _admin) returns (uint256)",
  "function proposeRemoveAdmin(address _admin) returns (uint256)",
  "function approveProposal(uint256 _proposalId)",
  "function cancelProposal(uint256 _proposalId)",
  "function getProposal(uint256 _id) view returns (tuple(uint256 id, uint8 proposalType, uint8 status, address proposer, uint256 createdAt, uint256 expiresAt, uint256 approvalCount, address targetAddress, bytes32 certHash, string stringParam1, string stringParam2))",
  "function hasAdminApproved(uint256 _id, address _admin) view returns (bool)",
  "function getPendingProposals() view returns (uint256[])",
  "function getTotalProposals() view returns (uint256)",
  "function requiredApprovals() view returns (uint256)",
  "event ProposalCreated(uint256 indexed proposalId, uint8 proposalType, address indexed proposer, uint256 expiresAt)",
  "event ProposalApproved(uint256 indexed proposalId, address indexed approver, uint256 approvalCount, uint256 requiredApprovals)",
  "event ProposalExecuted(uint256 indexed proposalId, uint8 proposalType, uint256 timestamp)",
] as const

// ──────────────────────────── Helpers ─────────────────────────

/**
 * Shorten an Ethereum address for display
 */
export function shortenAddress(address: string): string {
  if (!address) return ""
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

/**
 * Format a Unix timestamp to a readable date
 */
export function formatTimestamp(timestamp: number): string {
  if (!timestamp) return "N/A"
  return new Date(timestamp * 1000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

/**
 * Get status label and color for certificate status
 */
export function getCertStatusInfo(status: number): { label: string; color: string } {
  switch (status) {
    case 0:
      return { label: "Active", color: "bg-success text-success-foreground" }
    case 1:
      return { label: "Revoked", color: "bg-destructive text-destructive-foreground" }
    case 2:
      return { label: "Superseded", color: "bg-warning text-warning-foreground" }
    default:
      return { label: "Unknown", color: "bg-muted text-muted-foreground" }
  }
}

/**
 * Get proposal type label
 */
export function getProposalTypeLabel(type: number): string {
  const labels: Record<number, string> = {
    0: "Revoke Certificate",
    1: "Register University",
    2: "Deactivate University",
    3: "Reactivate University",
    4: "Add Admin",
    5: "Remove Admin",
  }
  return labels[type] || "Unknown"
}

/**
 * Get proposal status info
 */
export function getProposalStatusInfo(status: number): { label: string; color: string } {
  switch (status) {
    case 0:
      return { label: "Pending", color: "bg-warning text-warning-foreground" }
    case 1:
      return { label: "Executed", color: "bg-success text-success-foreground" }
    case 2:
      return { label: "Expired", color: "bg-muted text-muted-foreground" }
    case 3:
      return { label: "Cancelled", color: "bg-destructive text-destructive-foreground" }
    default:
      return { label: "Unknown", color: "bg-muted text-muted-foreground" }
  }
}
