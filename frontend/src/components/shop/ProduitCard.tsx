'use client'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'
import { ajouterPanier } from '@/lib/api'
import { isClientLoggedIn } from '@/lib/auth'
import type { Produit } from '@/types'

export default function ProduitCard({ produit: p }: { produit: Produit }) {
  const addToCart = async () => {
    if (!isClientLoggedIn()) { toast.error('Connectez-vous pour ajouter au panier'); return }
    try { await ajouterPanier(p.id, 1); toast.success('Ajouté au panier !') }
    catch { toast.error('Erreur') }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <div className="h-44 bg-slate-50 rounded-t-xl flex items-center justify-center text-5xl">📦</div>
      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs text-slate-400 mb-1">{p.categorieNom}</span>
        <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-2 flex-1">{p.nom}</h3>
        <div className="flex items-center justify-between mb-3">
          <span className="text-lg font-bold text-amber-600">{p.prix.toLocaleString('fr')} DH</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            p.enRupture ? 'bg-red-100 text-red-700' : p.stockBas ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
          }`}>
            {p.enRupture ? 'Rupture' : p.stockBas ? `Stock: ${p.stock}` : 'En stock'}
          </span>
        </div>
        <div className="flex gap-2">
          <Link href={`/shop/catalogue/${p.id}`}
            className="flex-1 text-center text-xs border border-slate-300 rounded-lg py-1.5 hover:bg-slate-50 transition-colors font-medium">
            Voir détail
          </Link>
          {!p.enRupture && (
            <button onClick={addToCart}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-white text-xs rounded-lg py-1.5 flex items-center justify-center gap-1 transition-colors">
              <ShoppingCart size={13} /> Ajouter
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
