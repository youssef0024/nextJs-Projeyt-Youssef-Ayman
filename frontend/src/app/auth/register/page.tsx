'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { UserPlus } from 'lucide-react'
import { register } from '@/lib/api'
import { saveClientSession } from '@/lib/auth'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ nom:'', prenom:'', email:'', password:'', telephone:'', adresse:'' })
  const [loading, setLoading] = useState(false)
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>) =>
    setForm(f => ({...f, [k]: e.target.value}))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await register(form)
      saveClientSession(res.data.data)
      toast.success('Compte créé avec succès !')
      router.push('/shop/catalogue')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 flex items-center justify-center p-4 py-12">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-2xl mb-4">
            <UserPlus size={32} className="text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Créer un compte</h1>
          <p className="text-slate-500 mt-1">Rejoignez NexShop</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Prénom *</label>
              <input className="input" required value={form.prenom} onChange={set('prenom')} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nom *</label>
              <input className="input" required value={form.nom} onChange={set('nom')} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Email *</label>
            <input type="email" className="input" required value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Mot de passe *</label>
            <input type="password" className="input" required minLength={6} value={form.password} onChange={set('password')} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Téléphone</label>
            <input className="input" placeholder="06xxxxxxxx" value={form.telephone} onChange={set('telephone')} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Adresse de livraison</label>
            <textarea className="input" rows={2} placeholder="N° rue, ville…"
              value={form.adresse} onChange={set('adresse')} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base disabled:opacity-60">
            {loading ? 'Création…' : 'Créer mon compte'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-4">
          Déjà inscrit ?{' '}
          <Link href="/auth/login-client" className="text-blue-600 font-semibold hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
