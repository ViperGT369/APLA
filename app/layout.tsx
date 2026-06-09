import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navigation from '@/components/Navigation'
import FloatingQuotes from '@/components/FloatingQuotes'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Learning Tracker',
  description: 'Personal learning and growth tracking with AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen`}>
        <FloatingQuotes />
        <div className="relative z-10 max-w-2xl mx-auto flex flex-col min-h-screen">
          <header className="hidden md:block px-4 py-4 border-b border-gray-200 bg-white">
            <h1 className="text-xl font-bold text-indigo-600">Learning Tracker</h1>
          </header>
          <Navigation />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
        </div>
      </body>
    </html>
  )
}
