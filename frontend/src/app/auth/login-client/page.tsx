'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Store, Mail, Lock } from 'lucide-react'
import { loginClient } from '@/lib/api'
import { saveClientSession } from '@/lib/auth'

export default function LoginClientPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await loginClient(form.email, form.password)
      saveClientSession(res.data.data)
      toast.success(`Bienvenue ${res.data.data.nomComplet} !`)
      router.push('/shop/catalogue')
    } catch {
      toast.error('Email ou mot de passe incorrect')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-2xl mb-4">
            <Store size={32} className="text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">NexShop</h1>
          <p className="text-slate-500 mt-1">Espace Client</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="email" required placeholder="votre@email.com"
                className="input pl-9"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Mot de passe</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="password" required placeholder="••••••"
                className="input pl-9"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="btn-accent w-full py-3 text-base disabled:opacity-60">
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <p className="text-sm text-slate-500">
            Pas encore de compte ?{' '}
            <Link href="/auth/register" className="text-blue-600 font-semibold hover:underline">S'inscrire</Link>
          </p>
          <Link href="/auth/login-admin" className="text-xs text-slate-400 hover:text-slate-600 block">
            → Accès administrateur
          </Link>
        </div>

        <div className="mt-6 p-4 bg-slate-50 rounded-xl text-xs text-slate-500">
          <p className="font-semibold mb-1">Comptes test :</p>
          <p>ahmed@email.com / ahmed123</p>
          <p>fatima@email.com / fatima123</p>
        </div>
      </div>
    </div>
  )
}
