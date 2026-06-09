'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/log', label: 'Log', icon: '📚' },
  { href: '/goals', label: 'Goals', icon: '🎯' },
  { href: '/chat', label: 'AI Chat', icon: '🤖' },
]

export default function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 md:relative md:border-t-0 md:border-b md:border-gray-200">
      <div className="max-w-2xl mx-auto flex md:gap-2 md:px-4 md:py-2">
        {links.map(({ href, label, icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center py-2 text-xs md:flex-row md:gap-2 md:text-sm md:px-3 md:py-1.5 md:rounded-lg md:flex-none transition-colors ${
                active
                  ? 'text-indigo-600 font-semibold md:bg-indigo-50'
                  : 'text-gray-500 hover:text-gray-800 md:hover:bg-gray-100'
              }`}
            >
              <span className="text-lg md:text-base">{icon}</span>
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
