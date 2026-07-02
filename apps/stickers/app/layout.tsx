import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Sticker Collage — fun experiments",
  description: "Drop in images, style them as diecut stickers, and arrange them into a collage.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
