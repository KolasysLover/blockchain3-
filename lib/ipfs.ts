/**
 * IPFS utility for interacting with a local IPFS node.
 *
 * Requires a running IPFS daemon:
 *   ipfs daemon
 *
 * Default API: http://127.0.0.1:5001
 * Default Gateway: http://127.0.0.1:8080
 */

import { IPFS_CONFIG } from "./blockchain"

/**
 * Upload a file to the local IPFS node via its HTTP API.
 * Returns the CID (Content Identifier) of the pinned file.
 */
export async function uploadToIPFS(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch(`${IPFS_CONFIG.apiUrl}/api/v0/add?pin=true`, {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    throw new Error(
      `IPFS upload failed: ${response.status} ${response.statusText}. ` +
        "Ensure your local IPFS daemon is running (ipfs daemon)."
    )
  }

  const data = await response.json()
  return data.Hash as string
}

/**
 * Fetch a file from IPFS via the local gateway.
 * Returns a Blob of the file content.
 */
export async function fetchFromIPFS(cid: string): Promise<Blob> {
  const response = await fetch(`${IPFS_CONFIG.gatewayUrl}/ipfs/${cid}`)

  if (!response.ok) {
    throw new Error(
      `IPFS fetch failed for CID ${cid}: ${response.status} ${response.statusText}`
    )
  }

  return response.blob()
}

/**
 * Get the gateway URL for an IPFS CID (for display/linking).
 */
export function getIPFSUrl(cid: string): string {
  return `${IPFS_CONFIG.gatewayUrl}/ipfs/${cid}`
}

/**
 * Check if the local IPFS daemon is running and reachable.
 */
export async function checkIPFSConnection(): Promise<boolean> {
  try {
    const response = await fetch(`${IPFS_CONFIG.apiUrl}/api/v0/id`, {
      method: "POST",
    })
    return response.ok
  } catch {
    return false
  }
}
