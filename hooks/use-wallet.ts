"use client"

import { useState, useCallback } from "react"
import type { WalletState } from "@/lib/types"
import { UserRole } from "@/lib/types"

const initialState: WalletState = {
  address: null,
  isConnected: false,
  role: UserRole.NONE,
  chainId: null,
}

/**
 * Mock wallet hook for development without MetaMask.
 * In production, this would use ethers.js + MetaMask provider.
 *
 * For the demo, we simulate 5 Ganache accounts:
 *   Account 0: MoE Admin (deployer)
 *   Account 1: MoE Admin 2
 *   Account 2: MoE Admin 3
 *   Account 3: Addis Ababa University
 *   Account 4: Bahir Dar University
 */

const MOCK_ACCOUNTS = [
  { address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", role: UserRole.MOE_ADMIN },
  { address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", role: UserRole.MOE_ADMIN },
  { address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", role: UserRole.MOE_ADMIN },
  { address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906", role: UserRole.UNIVERSITY_ISSUER },
  { address: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", role: UserRole.UNIVERSITY_ISSUER },
]

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>(initialState)
  const [isConnecting, setIsConnecting] = useState(false)

  const connectWallet = useCallback(async () => {
    setIsConnecting(true)

    // Simulate connection delay
    await new Promise((resolve) => setTimeout(resolve, 800))

    // For demo: connect as the first account (MoE Admin)
    const account = MOCK_ACCOUNTS[0]
    setWallet({
      address: account.address,
      isConnected: true,
      role: account.role,
      chainId: 1337,
    })

    setIsConnecting(false)
  }, [])

  const connectAs = useCallback(async (accountIndex: number) => {
    setIsConnecting(true)
    await new Promise((resolve) => setTimeout(resolve, 500))

    const account = MOCK_ACCOUNTS[accountIndex] || MOCK_ACCOUNTS[0]
    setWallet({
      address: account.address,
      isConnected: true,
      role: account.role,
      chainId: 1337,
    })

    setIsConnecting(false)
  }, [])

  const disconnectWallet = useCallback(() => {
    setWallet(initialState)
  }, [])

  return {
    wallet,
    isConnecting,
    connectWallet,
    connectAs,
    disconnectWallet,
    mockAccounts: MOCK_ACCOUNTS,
  }
}
