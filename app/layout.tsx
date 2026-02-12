import React from "react"
import type { Metadata } from 'next'
import { Inter } from 'next/font/google' // Changed from Geist to Inter

import './globals.css'

const inter = Inter({ subsets: ['latin'] }) // Changed variable name

export const metadata: Metadata = {
  title: 'CertChain Ethiopia - Blockchain Certificate Verification',
  description: 'A decentralized blockchain-based certificate verification system for the Ethiopian Ministry of Education. Issue, verify, and manage academic certificates with tamper-proof integrity.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>{children}</body> {/* Added font class */}
    </html>
  )
}