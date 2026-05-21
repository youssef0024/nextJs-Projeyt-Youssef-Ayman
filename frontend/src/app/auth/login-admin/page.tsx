'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Shield, Mail, Lock } from 'lucide-react'
import { loginAdmin } from '@/lib/api'
import { saveAdminSession } from '@/lib/auth'

export default function LoginAdminPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await loginAdmin(form.email, form.password)
      saveAdminSession(res.data.data)
      toast.success(`Bienvenue ${res.data.data.nomComplet} !`)
      router.push('/admin/dashboard')
    } catch {
      toast.error('Identifiants incorrects')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
            <Shield size={32} className="text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Administration</h1>
          <p className="text-slate-500 mt-1">NexShop Back-Office</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Email admin</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="email" required placeholder="admin@nexshop.ma"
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
            className="btn-primary w-full py-3 text-base disabled:opacity-60">
            {loading ? 'Connexion…' : 'Accéder au back-office'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link href="/auth/login-client" className="text-xs text-slate-400 hover:text-slate-600">
            → Retour à la boutique
          </Link>
        </div>

        <div className="mt-6 p-4 bg-slate-50 rounded-xl text-xs text-slate-500">
          <p className="font-semibold mb-1">Comptes admin :</p>
          <p>admin@nexshop.ma / admin123</p>
          <p>youssef@nexshop.ma / youssef123</p>
        </div>
      </div>
    </div>
  )
}
