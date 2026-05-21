'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, FileText } from 'lucide-react'
import { getAllCommandes, downloadFacture } from '@/lib/api'
import { isAdminLoggedIn } from '@/lib/auth'
import type { Commande } from '@/types'

const STATUTS = ['','EN_ATTENTE','CONFIRMEE','EN_PREPARATION','EXPEDIEE','LIVREE','ANNULEE']
const LABELS:Record<string,string> = { '':'Toutes','EN_ATTENTE':'En attente','CONFIRMEE':'Confirmée',
  'EN_PREPARATION':'En préparation','EXPEDIEE':'Expédiée','LIVREE':'Livrée','ANNULEE':'Annulée' }

export default function AdminCommandesPage() {
  const router  = useRouter()
  const params  = useSearchParams()
  const [commandes, setCommandes] = useState<Commande[]>([])
  const [loading,   setLoading]   = useState(true)
  const [filtre,    setFiltre]    = useState(params.get('statut') || '')

  useEffect(() => {
    if (!isAdminLoggedIn()) { router.push('/auth/login-admin'); return }
    fetchCommandes(filtre)
  }, [filtre])

  const fetchCommandes = (s: string) => {
    setLoading(true)
    getAllCommandes(s || undefined).then(r => setCommandes(r.data.data)).finally(() => setLoading(false))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Commandes</h1>
        <span className="text-slate-400 text-sm">{commandes.length} commande(s)</span>
      </div>

      {/* Filtre statut */}
      <div className="flex flex-wrap gap-2 mb-6">
        {STATUTS.map(s => (
          <button key={s} onClick={() => setFiltre(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              filtre === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
            }`}>
            {LABELS[s]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Référence','Client','Date','Statut','Total','Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {commandes.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">Aucune commande</td></tr>
              ) : commandes.map(cmd => (
                <tr key={cmd.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3"><code className="text-blue-600 font-bold text-sm">{cmd.reference}</code></td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-slate-800">{cmd.clientNom}</p>
                    <p className="text-xs text-slate-400">{cmd.clientEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">
                    {new Date(cmd.dateCommande).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-4 py-3"><span className={`badge-${cmd.statut}`}>{cmd.statutLabel}</span></td>
                  <td className="px-4 py-3 font-bold text-amber-600">{cmd.total.toLocaleString('fr')} DH</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link href={`/admin/commandes/${cmd.id}`}
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors" title="Détail">
                        <Eye size={15} />
                      </Link>
                      <button onClick={() => downloadFacture(cmd.id)}
                        className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors" title="Facture PDF">
                        <FileText size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
