'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ShoppingCart, User, LogOut, Store, Package } from 'lucide-react'
import { clearClientSession, getClientNom, isClientLoggedIn } from '@/lib/auth'

export default function ShopHeader() {
  const router  = useRouter()
  const isLogged = typeof window !== 'undefined' ? isClientLoggedIn() : false
  const nom      = typeof window !== 'undefined' ? getClientNom() : ''

  const logout = () => {
    clearClientSession()
    router.push('/auth/login-client')
  }

  return (
    <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/shop/catalogue" className="flex items-center gap-2 font-bold text-xl text-amber-400">
          <Store size={24} /> NexShop
        </Link>

        <form action="/shop/catalogue" className="flex-1 max-w-md hidden md:flex">
          <input name="q" placeholder="Rechercher un produit…"
            className="w-full rounded-l-lg px-3 py-2 text-slate-900 text-sm outline-none" />
          <button type="submit"
            className="bg-amber-500 hover:bg-amber-600 px-4 rounded-r-lg text-sm font-semibold transition-colors">
            Chercher
          </button>
        </form>

        <nav className="flex items-center gap-3">
          <Link href="/shop/panier"
            className="flex items-center gap-1 text-sm hover:text-amber-400 transition-colors">
            <ShoppingCart size={20} /> Panier
          </Link>
          {isLogged ? (
            <>
              <Link href="/shop/commandes"
                className="flex items-center gap-1 text-sm hover:text-amber-400 transition-colors">
                <Package size={18} /> Mes commandes
              </Link>
              <span className="hidden md:flex items-center gap-1 text-sm text-slate-300">
                <User size={16} /> {nom}
              </span>
              <button onClick={logout}
                className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link href="/auth/login-client"
              className="bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors">
              Connexion
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
