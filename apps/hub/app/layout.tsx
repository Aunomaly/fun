import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "fun — a portfolio of experiments",
  description: "A collection of small, independently-deployed experiments.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
