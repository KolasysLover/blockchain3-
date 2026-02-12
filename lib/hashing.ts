/**
 * Client-side cryptographic hashing utilities.
 *
 * - SHA-256: Uses the browser's built-in Web Crypto API (SubtleCrypto)
 * - Fuzzy hash (ssdeep-like): A simplified context-triggered piecewise hash
 *   for detecting tampered certificates. For production, you would use a
 *   proper ssdeep implementation via WebAssembly.
 */

/**
 * Generate a SHA-256 hash of a file using the Web Crypto API.
 * Returns a hex string prefixed with 0x (compatible with Solidity bytes32).
 */
export async function sha256Hash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
  return `0x${hashHex}`
}

/**
 * Generate a SHA-256 hash from raw bytes (ArrayBuffer).
 */
export async function sha256FromBuffer(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
  return `0x${hashHex}`
}

/**
 * Simplified fuzzy hash generator (context-triggered piecewise hashing).
 *
 * This is a lightweight approximation of ssdeep for browser use.
 * It divides the file into blocks based on a rolling hash trigger
 * and produces a short similarity-preserving digest.
 *
 * For production accuracy, use a real ssdeep WASM module.
 */
export async function fuzzyHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  const data = new Uint8Array(buffer)

  if (data.length === 0) return "3::"

  // Determine block size based on file size
  const blockSize = Math.max(3, Math.floor(Math.log2(data.length / 8)))

  const ROLLING_WINDOW = 7
  const TRIGGER_MASK = (1 << blockSize) - 1

  let rollingHash = 0
  const window: number[] = []
  let windowIndex = 0

  const block1Chars: number[] = []
  const block2Chars: number[] = []

  const doubleBlockSize = blockSize + 1
  const doubleTriggerMask = (1 << doubleBlockSize) - 1

  for (let i = 0; i < data.length; i++) {
    const byte = data[i]

    // Update rolling hash
    if (window.length < ROLLING_WINDOW) {
      window.push(byte)
    } else {
      rollingHash -= window[windowIndex % ROLLING_WINDOW]
      window[windowIndex % ROLLING_WINDOW] = byte
    }
    rollingHash += byte
    windowIndex++

    // Check trigger for block 1
    if ((rollingHash & TRIGGER_MASK) === TRIGGER_MASK) {
      block1Chars.push(rollingHash % 64)
    }

    // Check trigger for block 2 (double block size)
    if ((rollingHash & doubleTriggerMask) === doubleTriggerMask) {
      block2Chars.push(rollingHash % 64)
    }
  }

  // Encode as base64-like characters
  const BASE64_CHARS =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"

  const encode = (chars: number[]) =>
    chars
      .slice(0, 32) // Limit to 32 chars
      .map((c) => BASE64_CHARS[c % 64])
      .join("")

  return `${blockSize}:${encode(block1Chars)}:${encode(block2Chars)}`
}

/**
 * Compare two fuzzy hashes and return a similarity score (0-100).
 *
 * A score of 100 means identical. Below 50 suggests significant modification.
 * A score of 0 means completely different or incomparable block sizes.
 */
export function compareFuzzyHashes(hash1: string, hash2: string): number {
  const parts1 = hash1.split(":")
  const parts2 = hash2.split(":")

  if (parts1.length < 3 || parts2.length < 3) return 0

  const blockSize1 = parseInt(parts1[0], 10)
  const blockSize2 = parseInt(parts2[0], 10)

  // Block sizes must be within a factor of 2
  if (
    blockSize1 !== blockSize2 &&
    blockSize1 !== blockSize2 * 2 &&
    blockSize2 !== blockSize1 * 2
  ) {
    return 0
  }

  // Use matching block segment
  let s1: string
  let s2: string
  if (blockSize1 === blockSize2) {
    s1 = parts1[1]
    s2 = parts2[1]
  } else if (blockSize1 === blockSize2 * 2) {
    s1 = parts1[1]
    s2 = parts2[2]
  } else {
    s1 = parts1[2]
    s2 = parts2[1]
  }

  if (!s1 || !s2) return 0

  // Levenshtein distance-based similarity
  const maxLen = Math.max(s1.length, s2.length)
  if (maxLen === 0) return 100

  const distance = levenshteinDistance(s1, s2)
  const similarity = Math.round(((maxLen - distance) / maxLen) * 100)

  return Math.max(0, Math.min(100, similarity))
}

/**
 * Levenshtein distance (edit distance) between two strings.
 */
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = []

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i]
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1 // deletion
        )
      }
    }
  }

  return matrix[b.length][a.length]
}
