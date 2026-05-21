'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FileText, CheckCircle, Clock } from 'lucide-react'
import { getCommandeDetail, downloadFacture } from '@/lib/api'
import type { Commande } from '@/types'

const STEPS = [
  { key: 'EN_ATTENTE',     label: 'En attente',      icon: '📥' },
  { key: 'CONFIRMEE',      label: 'Confirmée',       icon: '✅' },
  { key: 'EN_PREPARATION', label: 'En préparation',  icon: '⚙️' },
  { key: 'EXPEDIEE',       label: 'Expédiée',        icon: '🚚' },
  { key: 'LIVREE',         label: 'Livrée',          icon: '🎉' },
]

export default function CommandeDetailPage() {
  const { id }    = useParams()
  const [cmd, setCmd] = useState<Commande|null>(null)

  useEffect(() => {
    getCommandeDetail(Number(id)).then(r => setCmd(r.data.data))
  }, [id])

  if (!cmd) return <div className="flex justify-center py-24"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>

  const currentIdx = STEPS.findIndex(s => s.key === cmd.statut)
  const isAnnulee  = cmd.statut === 'ANNULEE'

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link href="/shop/commandes" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm">
          <ArrowLeft size={16} /> Mes commandes
        </Link>
        <button onClick={() => downloadFacture(cmd.id)}
          className="btn-primary flex items-center gap-2 text-sm py-2">
          <FileText size={15} /> Télécharger Facture PDF
        </button>
      </div>

      {/* Header */}
      <div className="card mb-4">
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <code className="text-xl font-bold text-blue-600">{cmd.reference}</code>
            <p className="text-slate-400 text-sm mt-1">
              Commandé le {new Date(cmd.dateCommande).toLocaleDateString('fr-FR', {day:'2-digit',month:'long',year:'numeric'})}
            </p>
          </div>
          <div className="text-right">
            <span className={`badge-${cmd.statut} text-sm`}>{cmd.statutLabel}</span>
            <p className="text-2xl font-bold text-amber-600 mt-1">{cmd.total.toLocaleString('fr')} DH</p>
          </div>
        </div>
      </div>

      {/* Tracking */}
      {!isAnnulee && (
        <div className="card mb-4">
          <h3 className="font-bold text-slate-800 mb-6">Suivi de commande</h3>
          <div className="relative">
            <div className="absolute top-5 left-5 right-5 h-0.5 bg-slate-200" />
            <div className="absolute top-5 left-5 h-0.5 bg-blue-600 transition-all duration-500"
              style={{ width: currentIdx < 0 ? '0%' : `${(currentIdx / (STEPS.length-1))*100}%` }} />
            <div className="relative flex justify-between">
              {STEPS.map((step, i) => {
                const done    = i <= currentIdx
                const current = i === currentIdx
                return (
                  <div key={step.key} className="flex flex-col items-center w-16">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg z-10 border-2 transition-all ${
                      done ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-200'}`}>
                      {done ? (current ? step.icon : <CheckCircle size={18} className="text-white" />) : <Clock size={16} className="text-slate-300" />}
                    </div>
                    <span className={`text-xs text-center mt-2 font-medium ${done ? 'text-blue-600' : 'text-slate-400'}`}>
                      {step.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {isAnnulee && (
        <div className="card mb-4 border-red-200 bg-red-50">
          <p className="text-red-700 font-semibold">❌ Cette commande a été annulée.</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {/* Articles */}
        <div className="card">
          <h3 className="font-bold text-slate-800 mb-4">Articles</h3>
          <div className="space-y-3">
            {cmd.lignes.map(lc => (
              <div key={lc.id} className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-slate-700">{lc.nomProduit}</p>
                  <p className="text-xs text-slate-400">{lc.prixUnitaire.toLocaleString('fr')} DH × {lc.quantite}</p>
                </div>
                <span className="font-bold text-slate-800">{lc.sousTotal.toLocaleString('fr')} DH</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 mt-4 pt-4 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-amber-600 text-lg">{cmd.total.toLocaleString('fr')} DH</span>
          </div>
        </div>

        {/* Historique */}
        <div className="card">
          <h3 className="font-bold text-slate-800 mb-4">Historique</h3>
          <div className="space-y-3">
            {cmd.historique.map(h => (
              <div key={h.id} className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-700">{h.statutLabel}</p>
                  {h.commentaire && <p className="text-xs text-slate-500">{h.commentaire}</p>}
                  <p className="text-xs text-slate-400">
                    {new Date(h.createdAt).toLocaleDateString('fr-FR', {day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}
                    {h.adminNom && ` · ${h.adminNom}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {cmd.adresseLivraison && (
        <div className="card mt-4">
          <h3 className="font-bold text-slate-800 mb-2">Adresse de livraison</h3>
          <p className="text-slate-600">{cmd.adresseLivraison}</p>
          {cmd.noteClient && <p className="text-slate-500 text-sm mt-2 italic">Note : {cmd.noteClient}</p>}
        </div>
      )}
    </div>
  )
}
