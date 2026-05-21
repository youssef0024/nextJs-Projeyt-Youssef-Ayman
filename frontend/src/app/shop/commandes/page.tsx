'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { FileText, Eye, Package } from 'lucide-react'
import { getMesCommandes, downloadFacture } from '@/lib/api'
import { isClientLoggedIn } from '@/lib/auth'
import type { Commande } from '@/types'

const STATUT_STEPS = ['EN_ATTENTE','CONFIRMEE','EN_PREPARATION','EXPEDIEE','LIVREE']

export default function MesCommandesPage() {
  const router = useRouter()
  const [commandes, setCommandes] = useState<Commande[]>([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    if (!isClientLoggedIn()) { router.push('/auth/login-client'); return }
    getMesCommandes().then(r => setCommandes(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-24"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>

  if (!commandes.length) return (
    <div className="text-center py-24">
      <Package size={64} className="mx-auto text-slate-200 mb-4" />
      <h2 className="text-xl font-bold text-slate-700 mb-2">Aucune commande</h2>
      <Link href="/shop/catalogue" className="btn-accent inline-block mt-4">Commencer mes achats</Link>
    </div>
  )

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Mes Commandes</h1>
      <div className="space-y-4">
        {commandes.map(cmd => (
          <div key={cmd.id} className="card">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <code className="text-blue-600 font-bold text-base">{cmd.reference}</code>
                <p className="text-slate-400 text-xs mt-0.5">
                  {new Date(cmd.dateCommande).toLocaleDateString('fr-FR', {day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge-${cmd.statut}`}>{cmd.statutLabel}</span>
                <span className="font-bold text-lg text-amber-600">{cmd.total.toLocaleString('fr')} DH</span>
              </div>
            </div>

            {/* Progress bar */}
            {cmd.statut !== 'ANNULEE' && (
              <div className="mb-4">
                <div className="flex justify-between mb-1">
                  {STATUT_STEPS.map((s, i) => {
                    const idx = STATUT_STEPS.indexOf(cmd.statut)
                    const done = i <= idx
                    return (
                      <div key={s} className="flex flex-col items-center flex-1">
                        <div className={`w-4 h-4 rounded-full mb-1 transition-colors ${done ? 'bg-blue-600' : 'bg-slate-200'}`} />
                        <span className={`text-xs hidden md:block text-center ${done ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>
                          {s.replace('_',' ')}
                        </span>
                        {i < STATUT_STEPS.length-1 && (
                          <div className={`h-0.5 w-full mt-2 ${done && i < idx ? 'bg-blue-600' : 'bg-slate-200'}`} style={{position:'relative',top:'-1.4rem',left:'50%'}} />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Articles */}
            <div className="border-t border-slate-100 pt-3">
              <div className="space-y-1 mb-3">
                {cmd.lignes.map(lc => (
                  <div key={lc.id} className="flex justify-between text-sm text-slate-600">
                    <span>{lc.nomProduit} × {lc.quantite}</span>
                    <span className="font-medium">{lc.sousTotal.toLocaleString('fr')} DH</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 justify-end">
                <Link href={`/shop/commandes/${cmd.id}`}
                  className="btn-secondary text-sm py-1.5 flex items-center gap-1">
                  <Eye size={14} /> Détail
                </Link>
                <button onClick={() => downloadFacture(cmd.id)}
                  className="btn-primary text-sm py-1.5 flex items-center gap-1">
                  <FileText size={14} /> Télécharger facture PDF
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
