'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react'
import { getProduits, getCategories, createProduit, updateProduit, deleteProduit } from '@/lib/api'
import { isAdminLoggedIn } from '@/lib/auth'
import type { Produit, Categorie } from '@/types'

const emptyForm = { categorieId:'', reference:'', nom:'', description:'', prix:'', stock:'', stockMin:'5', dateExpiration:'', actif: true }

export default function AdminProduitsPage() {
  const router = useRouter()
  const [produits,    setProduits]    = useState<Produit[]>([])
  const [categories,  setCategories]  = useState<Categorie[]>([])
  const [loading,     setLoading]     = useState(true)
  const [showForm,    setShowForm]    = useState(false)
  const [editId,      setEditId]      = useState<number|null>(null)
  const [form,        setForm]        = useState<typeof emptyForm>({...emptyForm})
  const [saving,      setSaving]      = useState(false)
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) =>
    setForm(f => ({...f, [k]: e.target.value}))

  useEffect(() => {
    if (!isAdminLoggedIn()) { router.push('/auth/login-admin'); return }
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    const [pr, ca] = await Promise.all([getProduits({ mode:'all' }), getCategories()])
    setProduits(pr.data.data); setCategories(ca.data.data)
    setLoading(false)
  }

  const openNew  = () => { setForm({...emptyForm}); setEditId(null); setShowForm(true) }
  const openEdit = (p: Produit) => {
    setForm({ categorieId: p.categorieId?.toString()||'', reference: p.reference, nom: p.nom,
      description: p.description||'', prix: p.prix.toString(), stock: p.stock.toString(),
      stockMin: p.stockMin.toString(), dateExpiration: p.dateExpiration||'', actif: p.actif })
    setEditId(p.id); setShowForm(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    const payload = { ...form, categorieId: form.categorieId ? Number(form.categorieId) : null,
      prix: Number(form.prix), stock: Number(form.stock), stockMin: Number(form.stockMin) }
    try {
      if (editId) { await updateProduit(editId, payload); toast.success('Produit modifié') }
      else        { await createProduit(payload);          toast.success('Produit créé') }
      setShowForm(false); fetchAll()
    } catch { toast.error('Erreur') } finally { setSaving(false) }
  }

  const handleDelete = async (id: number, nom: string) => {
    if (!confirm(`Désactiver "${nom}" ?`)) return
    await deleteProduit(id); toast.success('Produit désactivé'); fetchAll()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Produits</h1>
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nouveau produit
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold">{editId ? 'Modifier produit' : 'Nouveau produit'}</h2>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nom *</label>
                <input className="input" required value={form.nom} onChange={set('nom')} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Référence *</label>
                <input className="input" required value={form.reference} onChange={set('reference')} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Catégorie</label>
                <select className="input" value={form.categorieId} onChange={set('categorieId')}>
                  <option value="">-- Aucune --</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Prix (DH) *</label>
                <input type="number" className="input" required min="0" step="0.01" value={form.prix} onChange={set('prix')} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Stock *</label>
                <input type="number" className="input" required min="0" value={form.stock} onChange={set('stock')} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Stock minimum</label>
                <input type="number" className="input" min="0" value={form.stockMin} onChange={set('stockMin')} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Date expiration</label>
                <input type="date" className="input" value={form.dateExpiration} onChange={set('dateExpiration')} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                <textarea className="input" rows={3} value={form.description} onChange={set('description')} />
              </div>
              <div className="col-span-2 flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
                  <Check size={16} /> {saving ? 'Enregistrement…' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>{['Réf.','Nom','Catégorie','Prix','Stock','Statut','Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {produits.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-xs text-slate-400 font-mono">{p.reference}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-sm text-slate-800">{p.nom}</p>
                    {p.description && <p className="text-xs text-slate-400 truncate max-w-xs">{p.description}</p>}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{p.categorieNom || '—'}</td>
                  <td className="px-4 py-3 font-bold text-amber-600 text-sm">{p.prix.toLocaleString('fr')} DH</td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${p.enRupture ? 'text-red-600' : p.stockBas ? 'text-amber-600' : 'text-green-600'}`}>
                      {p.stock}
                    </span>
                    <span className="text-xs text-slate-400"> / min {p.stockMin}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.actif ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {p.actif ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)}
                        className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(p.id, p.nom)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                        <Trash2 size={14} />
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
