'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, Briefcase, FileText, LogOut } from 'lucide-react'
import { logout } from '@/app/login/actions'
import clsx from 'clsx'

interface SidebarProps {
  userRole: string
  userName: string
}

export function Sidebar({ userRole, userName }: SidebarProps) {
  const pathname = usePathname()

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/clients', label: 'Clients', icon: Users },
    { href: '/dashboard/deadlines', label: 'Deadlines', icon: FileText },
  ]

  if (userRole === 'admin') {
    // Insert Services after Clients
    links.splice(2, 0, { href: '/dashboard/services', label: 'Services', icon: Briefcase })
  }

  return (
    <aside className="w-64 bg-white shadow-md flex flex-col h-full border-r border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">DueTrack Pro</h1>
        <p className="text-xs text-gray-500 uppercase mt-1 tracking-wider font-semibold">
          {userRole === 'admin' ? 'Admin / Partner' : 'Staff'}
        </p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium",
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon size={18} />
              <span>{link.label}</span>
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm truncate">
            <p className="font-medium text-gray-700">{userName}</p>
          </div>
        </div>
        <form action={() => logout()}>
          <button className="flex items-center gap-2 text-gray-600 hover:text-red-600 w-full px-3 py-2 rounded-md hover:bg-red-50 transition-colors text-sm font-medium">
            <LogOut size={18} /> <span>Sign Out</span>
          </button>
        </form>
      </div>
    </aside>
  )
}
