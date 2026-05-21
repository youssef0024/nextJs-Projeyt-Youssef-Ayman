'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { getPanier, modifierLigne, supprimerLigne, passerCommande } from '@/lib/api'
import { isClientLoggedIn, getClientId } from '@/lib/auth'
import type { Commande } from '@/types'

export default function PanierPage() {
  const router  = useRouter()
  const [panier,  setPanier]  = useState<Commande|null>(null)
  const [adresse, setAdresse] = useState('')
  const [note,    setNote]    = useState('')
  const [loading, setLoading] = useState(false)
  const [confirm, setConfirm] = useState(false)

  useEffect(() => {
    if (!isClientLoggedIn()) { router.push('/auth/login-client'); return }
    fetchPanier()
  }, [])

  const fetchPanier = async () => {
    const r = await getPanier()
    const d = r.data.data
    setPanier(d && d.id ? d : null)
  }

  const handleModifier = async (ligneId: number, qte: number) => {
    await modifierLigne(ligneId, qte)
    fetchPanier()
  }

  const handleSupprimer = async (ligneId: number) => {
    await supprimerLigne(ligneId)
    toast.success('Article retiré')
    fetchPanier()
  }

  const handlePasser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adresse.trim()) { toast.error('Veuillez saisir une adresse de livraison'); return }
    setLoading(true)
    try {
      await passerCommande(adresse, note)
      toast.success('Commande passée avec succès ! 🎉')
      router.push('/shop/commandes')
    } catch { toast.error('Erreur lors de la commande') } finally { setLoading(false) }
  }

  const total = panier?.lignes?.reduce((s, l) => s + l.sousTotal, 0) || 0

  if (!panier || !panier.lignes?.length) return (
    <div className="text-center py-24">
      <ShoppingBag size={64} className="mx-auto text-slate-200 mb-4" />
      <h2 className="text-xl font-bold text-slate-700 mb-2">Votre panier est vide</h2>
      <p className="text-slate-400 mb-6">Découvrez nos produits et ajoutez-en au panier !</p>
      <Link href="/shop/catalogue" className="btn-accent inline-flex items-center gap-2">
        Voir le catalogue <ArrowRight size={16} />
      </Link>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Mon Panier</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Articles */}
        <div className="lg:col-span-2 space-y-3">
          {panier.lignes.map(lc => (
            <div key={lc.id} className="card flex items-center gap-4">
              <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl">📦</div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 truncate">{lc.nomProduit}</p>
                <p className="text-amber-600 font-bold">{lc.prixUnitaire.toLocaleString('fr')} DH</p>
              </div>
              <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                <button onClick={() => handleModifier(lc.id, lc.quantite - 1)}
                  className="px-3 py-1.5 hover:bg-slate-50 font-bold transition-colors">−</button>
                <span className="px-3 py-1.5 font-semibold border-x border-slate-200">{lc.quantite}</span>
                <button onClick={() => handleModifier(lc.id, lc.quantite + 1)}
                  className="px-3 py-1.5 hover:bg-slate-50 font-bold transition-colors">+</button>
              </div>
              <p className="font-bold text-slate-800 w-24 text-right">{lc.sousTotal.toLocaleString('fr')} DH</p>
              <button onClick={() => handleSupprimer(lc.id)}
                className="text-red-400 hover:text-red-600 transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* Summary + Checkout */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-bold text-slate-800 mb-4">Récapitulatif</h3>
            <div className="space-y-2 text-sm">
              {panier.lignes.map(lc => (
                <div key={lc.id} className="flex justify-between text-slate-600">
                  <span className="truncate mr-2">{lc.nomProduit} x{lc.quantite}</span>
                  <span className="font-medium flex-shrink-0">{lc.sousTotal.toLocaleString('fr')} DH</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 mt-4 pt-4 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-amber-600">{total.toLocaleString('fr')} DH</span>
            </div>
          </div>

          {!confirm ? (
            <button onClick={() => setConfirm(true)} className="btn-accent w-full py-3 flex items-center justify-center gap-2">
              Passer la commande <ArrowRight size={16} />
            </button>
          ) : (
            <div className="card">
              <h3 className="font-bold text-slate-800 mb-4">Finaliser la commande</h3>
              <form onSubmit={handlePasser} className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Adresse de livraison *</label>
                  <textarea className="input" rows={3} required
                    placeholder="N° rue, quartier, ville…"
                    value={adresse} onChange={e => setAdresse(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Note (optionnel)</label>
                  <input className="input" placeholder="Instructions particulières…"
                    value={note} onChange={e => setNote(e.target.value)} />
                </div>
                <button type="submit" disabled={loading}
                  className="btn-primary w-full py-2.5 disabled:opacity-60">
                  {loading ? 'Envoi…' : '✓ Confirmer la commande'}
                </button>
                <button type="button" onClick={() => setConfirm(false)} className="btn-secondary w-full py-2">
                  Annuler
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
