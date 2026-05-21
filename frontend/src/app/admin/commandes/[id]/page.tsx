'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { ArrowLeft, FileText, Send } from 'lucide-react'
import { getCommandeDetail, changerStatut, updateNoteAdmin, downloadFacture } from '@/lib/api'
import { isAdminLoggedIn } from '@/lib/auth'
import type { Commande } from '@/types'

const STATUT_LABELS: Record<string,string> = {
  CONFIRMEE:'✓ Confirmer', EN_PREPARATION:'⚙ En préparation',
  EXPEDIEE:'🚚 Expédier', LIVREE:'✅ Livrée', ANNULEE:'✗ Annuler'
}

export default function AdminCommandeDetailPage() {
  const { id }  = useParams()
  const router  = useRouter()
  const [cmd,           setCmd]          = useState<Commande|null>(null)
  const [nouveauStatut, setNouveauStatut]= useState('')
  const [commentaire,   setCommentaire]  = useState('')
  const [noteAdmin,     setNoteAdmin]    = useState('')
  const [loading,       setLoading]      = useState(false)

  useEffect(() => {
    if (!isAdminLoggedIn()) { router.push('/auth/login-admin'); return }
    fetchCmd()
  }, [id])

  const fetchCmd = () => {
    getCommandeDetail(Number(id)).then(r => {
      const c = r.data.data
      setCmd(c)
      setNoteAdmin(c.noteAdmin || '')
    })
  }

  const handleStatut = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nouveauStatut) { toast.error('Choisissez un statut'); return }
    setLoading(true)
    try {
      await changerStatut(Number(id), nouveauStatut, commentaire)
      toast.success('Statut mis à jour !')
      setNouveauStatut(''); setCommentaire('')
      fetchCmd()
    } catch { toast.error('Erreur') } finally { setLoading(false) }
  }

  const handleNote = async () => {
    await updateNoteAdmin(Number(id), noteAdmin)
    toast.success('Note sauvegardée')
  }

  if (!cmd) return <div className="flex justify-center py-24"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Link href="/admin/commandes" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm">
          <ArrowLeft size={16} /> Retour
        </Link>
        <button onClick={() => downloadFacture(cmd.id)}
          className="btn-primary flex items-center gap-2 text-sm">
          <FileText size={15} /> Télécharger Facture PDF
        </button>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 mb-4 flex flex-wrap justify-between gap-4">
        <div>
          <code className="text-2xl font-bold text-blue-600">{cmd.reference}</code>
          <p className="text-slate-400 text-sm mt-1">
            {new Date(cmd.dateCommande).toLocaleDateString('fr-FR', {day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}
          </p>
          <p className="text-slate-600 text-sm mt-1">Client : <strong>{cmd.clientNom}</strong> — {cmd.clientEmail}</p>
        </div>
        <div className="text-right">
          <span className={`badge-${cmd.statut} text-sm`}>{cmd.statutLabel}</span>
          <p className="text-3xl font-bold text-amber-600 mt-2">{cmd.total.toLocaleString('fr')} DH</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Articles + infos */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 font-bold text-slate-800">Articles commandés</div>
            <table className="w-full">
              <thead className="bg-slate-50"><tr>
                <th className="px-4 py-2 text-left text-xs text-slate-500">Produit</th>
                <th className="px-4 py-2 text-center text-xs text-slate-500">Qté</th>
                <th className="px-4 py-2 text-right text-xs text-slate-500">P.U.</th>
                <th className="px-4 py-2 text-right text-xs text-slate-500">Sous-total</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-50">
                {cmd.lignes.map(lc => (
                  <tr key={lc.id}>
                    <td className="px-4 py-3 font-medium text-sm">{lc.nomProduit}</td>
                    <td className="px-4 py-3 text-center text-sm">{lc.quantite}</td>
                    <td className="px-4 py-3 text-right text-sm">{lc.prixUnitaire.toLocaleString('fr')} DH</td>
                    <td className="px-4 py-3 text-right font-bold text-sm">{lc.sousTotal.toLocaleString('fr')} DH</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-900 text-white">
                <tr><td colSpan={3} className="px-4 py-3 font-bold text-right">TOTAL</td>
                  <td className="px-4 py-3 font-bold text-right text-amber-400 text-lg">{cmd.total.toLocaleString('fr')} DH</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {cmd.adresseLivraison && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
              <p className="font-bold text-slate-800 mb-2">Adresse de livraison</p>
              <p className="text-slate-600 text-sm">{cmd.adresseLivraison}</p>
              {cmd.noteClient && <p className="text-slate-400 text-sm mt-2 italic">Note client : {cmd.noteClient}</p>}
            </div>
          )}
        </div>

        {/* Actions panel */}
        <div className="space-y-4">
          {/* Changer statut */}
          {cmd.statutsSuivants.length > 0 && (
            <div className="bg-white rounded-xl border-l-4 border-amber-400 border border-slate-100 shadow-sm p-5">
              <h3 className="font-bold text-slate-800 mb-4">Changer le statut</h3>
              <form onSubmit={handleStatut} className="space-y-3">
                <select className="input" value={nouveauStatut} onChange={e => setNouveauStatut(e.target.value)} required>
                  <option value="">-- Choisir --</option>
                  {cmd.statutsSuivants.map(s => (
                    <option key={s} value={s}>{STATUT_LABELS[s] || s}</option>
                  ))}
                </select>
                <textarea className="input" rows={3} placeholder="Commentaire (ex: numéro de suivi…)"
                  value={commentaire} onChange={e => setCommentaire(e.target.value)} />
                <button type="submit" disabled={loading}
                  className="btn-accent w-full flex items-center justify-center gap-2 disabled:opacity-60">
                  <Send size={15} /> {loading ? 'Mise à jour…' : 'Appliquer'}
                </button>
              </form>
            </div>
          )}

          {/* Note admin */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <h3 className="font-bold text-slate-800 mb-3">Note interne</h3>
            <textarea className="input mb-3" rows={4} placeholder="Note visible uniquement par les admins…"
              value={noteAdmin} onChange={e => setNoteAdmin(e.target.value)} />
            <button onClick={handleNote} className="btn-secondary w-full text-sm">Sauvegarder</button>
          </div>

          {/* Historique */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <h3 className="font-bold text-slate-800 mb-4">Historique</h3>
            <div className="space-y-4">
              {cmd.historique.map(h => (
                <div key={h.id} className="flex gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-800">{h.statutLabel}</p>
                    {h.commentaire && <p className="text-xs text-slate-500 mt-0.5">{h.commentaire}</p>}
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(h.createdAt).toLocaleDateString('fr-FR', {day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}
                      {h.adminNom && <span className="ml-1">· {h.adminNom}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
