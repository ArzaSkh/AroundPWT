import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './utilities.css'
import './guide.css'

export const metadata: Metadata = {
  title: 'AroundPWT | Panduan Purwokerto dan Banyumas',
  description: 'Wisata Baturraden, kuliner Banyumas, kedai kopi, penginapan, transportasi dan kabar kota Purwokerto.'
}

export default function RootLayout({children}: {children: ReactNode}) {
  return <html lang="id" suppressHydrationWarning>
    <head>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" />
    </head>
    <body>{children}</body>
  </html>
}
