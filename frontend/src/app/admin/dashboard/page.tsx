'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ShoppingBag, Package, Users, Truck, TrendingUp, AlertTriangle } from 'lucide-react'
import { getStats } from '@/lib/api'
import { isAdminLoggedIn, getAdminNom } from '@/lib/auth'
import type { Stats } from '@/types'

export default function DashboardPage() {
  const router = useRouter()
  const [stats,   setStats]   = useState<Stats|null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAdminLoggedIn()) { router.push('/auth/login-admin'); return }
    getStats().then(r => setStats(r.data.data)).finally(() => setLoading(false))
  }, [])

  const cards = stats ? [
    { label: 'Commandes en attente', value: stats.nbEnAttente, icon: ShoppingBag, color: 'bg-amber-50 text-amber-600', link: '/admin/commandes?statut=EN_ATTENTE' },
    { label: 'Expédiées',            value: stats.nbExpediees, icon: Truck,       color: 'bg-blue-50 text-blue-600',   link: '/admin/commandes?statut=EXPEDIEE' },
    { label: 'Produits actifs',      value: stats.nbProduits,  icon: Package,     color: 'bg-green-50 text-green-600', link: '/admin/produits' },
    { label: 'Clients inscrits',     value: stats.nbClients,   icon: Users,       color: 'bg-violet-50 text-violet-600', link: '/admin/clients' },
  ] : []

  if (loading) return <div className="flex justify-center py-24"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
        <p className="text-slate-500 mt-1">Bonjour, {getAdminNom()} 👋</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color, link }) => (
          <Link key={label} href={link}
            className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-shadow group">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
              <Icon size={22} />
            </div>
            <div className="text-3xl font-bold text-slate-900">{value}</div>
            <div className="text-sm text-slate-500 mt-1">{label}</div>
          </Link>
        ))}
      </div>

      {/* CA Banner */}
      {stats && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white mb-8 flex items-center justify-between">
          <div>
            <p className="text-blue-200 text-sm font-medium">Chiffre d'affaires (commandes livrées)</p>
            <p className="text-4xl font-bold mt-1">{stats.chiffreAff.toLocaleString('fr')} DH</p>
          </div>
          <TrendingUp size={64} className="text-blue-400 opacity-50" />
        </div>
      )}

      {/* Stock bas */}
      {stats && stats.stockBas.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" />
            <h2 className="font-bold text-slate-800">Stock critique ({stats.stockBas.length})</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {stats.stockBas.map(p => (
              <div key={p.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="font-medium text-sm text-slate-800">{p.nom}</p>
                  <p className="text-xs text-slate-400">{p.reference}</p>
                </div>
                <div className="text-right">
                  <span className={`text-sm font-bold ${p.enRupture ? 'text-red-600' : 'text-amber-600'}`}>
                    {p.stock} / min {p.stockMin}
                  </span>
                  <p className="text-xs text-slate-400">{p.enRupture ? 'Rupture' : 'Stock bas'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
