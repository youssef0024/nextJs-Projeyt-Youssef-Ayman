'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, ShoppingBag, Package, Users, LogOut, Store } from 'lucide-react'
import { clearAdminSession, getAdminNom, getAdminRole } from '@/lib/auth'
import clsx from 'clsx'

const navItems = [
  { href: '/admin/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/admin/commandes', label: 'Commandes',        icon: ShoppingBag },
  { href: '/admin/produits',  label: 'Produits',         icon: Package },
  { href: '/admin/clients',   label: 'Clients',          icon: Users },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router   = useRouter()
  const nom  = typeof window !== 'undefined' ? getAdminNom()  : ''
  const role = typeof window !== 'undefined' ? getAdminRole() : ''

  const logout = () => { clearAdminSession(); router.push('/auth/login-admin') }

  return (
    <aside className="w-64 min-h-screen bg-slate-900 flex flex-col fixed top-0 left-0">
      <div className="p-5 border-b border-slate-700">
        <Link href="/admin/dashboard" className="flex items-center gap-2 text-amber-400 font-bold text-lg">
          <Store size={22} /> NexShop Admin
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={clsx(
              'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
              pathname.startsWith(href)
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            )}>
            <Icon size={18} /> {label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="text-slate-300 text-sm mb-1 font-semibold">{nom}</div>
        <div className="text-slate-500 text-xs mb-3">{role}</div>
        <button onClick={logout}
          className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm transition-colors">
          <LogOut size={16} /> Déconnexion
        </button>
      </div>
    </aside>
  )
}
