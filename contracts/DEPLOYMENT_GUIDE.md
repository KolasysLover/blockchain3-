# Smart Contract Deployment Guide

## Prerequisites
- Ganache running locally (default: http://127.0.0.1:7545)
- MetaMask browser extension connected to Ganache
- Remix IDE (https://remix.ethereum.org)
- Local IPFS node running (http://127.0.0.1:5001)

## Step 1: Set Up Ganache

1. Start Ganache (GUI or CLI)
   ```bash
   # CLI option
   ganache-cli -p 7545 -a 10 -e 100
   ```
2. Note the first 4-5 account addresses and their private keys:
   - Account 0: MoE Admin (contract deployer)
   - Account 1: Second MoE Admin
   - Account 2: Third MoE Admin
   - Account 3: University 1 (e.g., Addis Ababa University)
   - Account 4: University 2 (e.g., Bahir Dar University)

## Step 2: Connect MetaMask to Ganache

1. Open MetaMask > Settings > Networks > Add Network
2. Network Name: Ganache Local
3. RPC URL: http://127.0.0.1:7545
4. Chain ID: 1337 (default Ganache)
5. Currency Symbol: ETH
6. Import the first account's private key into MetaMask

## Step 3: Deploy Contracts in Remix IDE

### 3a. Load Contract Files
1. Open Remix IDE (https://remix.ethereum.org)
2. Create a new folder called `contracts`
3. Create three files and paste the code:
   - `AccessControl.sol`
   - `CertificateRegistry.sol`
   - `MultiSigAdmin.sol`

### 3b. Compile
1. Go to **Solidity Compiler** tab
2. Set compiler version to **0.8.19** or later
3. Click **Compile** for each file (compile `AccessControl.sol` first)

### 3c. Deploy in Order

**IMPORTANT: Deploy in this exact order. Each contract depends on the previous one.**

#### Deploy AccessControl
1. Go to **Deploy & Run Transactions** tab
2. Environment: **Injected Provider - MetaMask** (connected to Ganache)
3. Select `AccessControl` from the dropdown
4. Click **Deploy**
5. Copy the deployed contract address (e.g., `0x1234...`)

#### Deploy CertificateRegistry
1. Select `CertificateRegistry` from the dropdown
2. In the constructor field, paste the **AccessControl address**
3. Click **Deploy**
4. Copy the deployed contract address

#### Deploy MultiSigAdmin
1. Select `MultiSigAdmin` from the dropdown
2. Constructor parameters:
   - `_accessControl`: AccessControl contract address
   - `_certRegistry`: CertificateRegistry contract address
   - `_requiredApprovals`: `2` (2-of-3 multi-sig)
   - `_proposalExpiryHours`: `48`
3. Click **Deploy**
4. Copy the deployed contract address

## Step 4: Initial Setup

After deployment, perform these setup steps in Remix:

### 4a. Register Universities (via AccessControl)

Using Account 0 (MoE Admin), call `registerUniversity`:
```
_wallet: <Account 3 address>
_name: "Addis Ababa University"
_code: "AAU"
```

### 4b. Add Additional Admins

Call `addAdmin` with Account 1 and Account 2 addresses.

### 4c. Test Certificate Issuance

Switch MetaMask to Account 3 (University), then call `issueCertificate`:
```
_sha256Hash: 0x<any-32-byte-hash>
_fuzzyHash: "3:abc123"
_ipfsCid: "QmTest123..."
_studentId: "AAU/2024/001"
_studentName: "Abebe Kebede"
_programme: "BSc Computer Science"
_graduationDate: "2024-07-15"
```

### 4d. Test Verification

Switch to any account and call `verifyCertificate` with the same hash.
Expected result: "AUTHENTIC"

## Step 5: Set Up Local IPFS

1. Install IPFS:
   ```bash
   # On Parrot OS / Debian
   wget https://dist.ipfs.tech/kubo/v0.24.0/kubo_v0.24.0_linux-amd64.tar.gz
   tar -xvf kubo_v0.24.0_linux-amd64.tar.gz
   cd kubo
   sudo bash install.sh
   ```
2. Initialize and start:
   ```bash
   ipfs init
   ipfs daemon
   ```
3. The API will be available at `http://127.0.0.1:5001`
4. The gateway will be at `http://127.0.0.1:8080`

## Contract Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     MultiSigAdmin                           │
│  - Proposal creation & approval                            │
│  - 2-of-3 admin consensus for sensitive ops                │
│  - Auto-executes on threshold reached                      │
├──────────────────────┬──────────────────────────────────────┤
│                      │ calls                                │
│        ┌─────────────▼──────────────┐                      │
│        │    AccessControl            │                      │
│        │  - Role management          │                      │
│        │  - University registration  │                      │
│        │  - Admin management         │                      │
│        └─────────────┬──────────────┘                      │
│                      │ referenced by                        │
│        ┌─────────────▼──────────────┐                      │
│        │  CertificateRegistry        │                      │
│        │  - Issue certificates       │                      │
│        │  - Verify certificates      │                      │
│        │  - Revoke certificates      │                      │
│        │  - Version certificates     │                      │
│        └────────────────────────────┘                      │
└─────────────────────────────────────────────────────────────┘
```

## Important Notes

1. **MultiSig for Revocation**: For production, route all revocations through
   `MultiSigAdmin.proposeRevocation()` instead of calling
   `CertificateRegistry.revokeCertificate()` directly.

2. **Grant MultiSig Permissions**: The `MultiSigAdmin` contract needs to be
   authorized to call `AccessControl` and `CertificateRegistry` functions.
   In the current design, the admin who deploys calls those functions.
   For full multi-sig flow, you would transfer admin rights to the
   MultiSigAdmin contract address.

3. **Gas Costs**: On Ganache, gas is free. On mainnet, each certificate
   issuance costs approximately 200,000-300,000 gas.

4. **Contract Addresses**: Save all deployed contract addresses. You will
   need them when building the web frontend.
