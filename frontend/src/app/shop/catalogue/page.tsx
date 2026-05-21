'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { ShoppingCart, Search, SlidersHorizontal } from 'lucide-react'
import { getProduits, getCategories, ajouterPanier } from '@/lib/api'
import { isClientLoggedIn } from '@/lib/auth'
import type { Produit, Categorie } from '@/types'

export default function CataloguePage() {
  const params = useSearchParams()
  const [produits,    setProduits]    = useState<Produit[]>([])
  const [categories,  setCategories]  = useState<Categorie[]>([])
  const [loading,     setLoading]     = useState(true)
  const [filters,     setFilters]     = useState({ q: params.get('q')||'', cat: '', pMin: '', pMax: '' })

  useEffect(() => {
    getCategories().then(r => setCategories(r.data.data))
    fetchProduits()
  }, [])

  const fetchProduits = async (f = filters) => {
    setLoading(true)
    try {
      const p: Record<string,string|number|null> = {}
      if (f.q)    p.q    = f.q
      if (f.cat)  p.cat  = f.cat
      if (f.pMin) p.pMin = f.pMin
      if (f.pMax) p.pMax = f.pMax
      const r = await getProduits(p)
      setProduits(r.data.data)
    } finally { setLoading(false) }
  }

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchProduits() }

  const addToCart = async (produitId: number) => {
    if (!isClientLoggedIn()) { toast.error('Connectez-vous pour ajouter au panier'); return }
    try {
      await ajouterPanier(produitId, 1)
      toast.success('Ajouté au panier !')
    } catch { toast.error('Erreur') }
  }

  return (
    <div>
      {/* Filters */}
      <div className="card mb-6">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-48">
            <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Recherche</label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="Nom, référence…"
                value={filters.q} onChange={e => setFilters({...filters, q: e.target.value})} />
            </div>
          </div>
          <div className="min-w-40">
            <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Catégorie</label>
            <select className="input" value={filters.cat} onChange={e => setFilters({...filters, cat: e.target.value})}>
              <option value="">Toutes</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </select>
          </div>
          <div className="w-32">
            <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Prix min</label>
            <input type="number" className="input" placeholder="0"
              value={filters.pMin} onChange={e => setFilters({...filters, pMin: e.target.value})} />
          </div>
          <div className="w-32">
            <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Prix max</label>
            <input type="number" className="input" placeholder="99999"
              value={filters.pMax} onChange={e => setFilters({...filters, pMax: e.target.value})} />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2">
            <SlidersHorizontal size={16} /> Filtrer
          </button>
          <button type="button" className="btn-secondary"
            onClick={() => { const f={q:'',cat:'',pMin:'',pMax:''}; setFilters(f); fetchProduits(f) }}>
            Reset
          </button>
        </form>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-slate-800">
          {loading ? 'Chargement…' : `${produits.length} produit(s)`}
        </h2>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_,i) => (
            <div key={i} className="bg-white rounded-xl h-64 animate-pulse border border-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {produits.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col">
              <div className="h-40 bg-slate-50 rounded-t-xl flex items-center justify-center">
                <span className="text-5xl">📦</span>
              </div>
              <div className="p-4 flex flex-col flex-1">
                <span className="text-xs text-slate-400 mb-1">{p.categorieNom}</span>
                <h3 className="font-semibold text-slate-800 text-sm leading-tight mb-2 flex-1">{p.nom}</h3>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-bold text-amber-600">{p.prix.toLocaleString('fr')} DH</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    p.enRupture ? 'bg-red-100 text-red-700' :
                    p.stockBas  ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'}`}>
                    {p.enRupture ? 'Rupture' : p.stockBas ? `Stock: ${p.stock}` : `En stock`}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link href={`/shop/catalogue/${p.id}`}
                    className="flex-1 text-center text-xs border border-slate-300 rounded-lg py-1.5 hover:bg-slate-50 transition-colors">
                    Détail
                  </Link>
                  {!p.enRupture && (
                    <button onClick={() => addToCart(p.id)}
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-white text-xs rounded-lg py-1.5 flex items-center justify-center gap-1 transition-colors">
                      <ShoppingCart size={13} /> Ajouter
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
