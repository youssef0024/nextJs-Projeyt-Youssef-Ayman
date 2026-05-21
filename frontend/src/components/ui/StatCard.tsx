import { type LucideIcon } from 'lucide-react'
import Link from 'next/link'

interface Props {
  label: string
  value: number | string
  icon: LucideIcon
  color: string
  link?: string
}

export default function StatCard({ label, value, icon: Icon, color, link }: Props) {
  const content = (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
        <Icon size={22} />
      </div>
      <div className="text-3xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-500 mt-1">{label}</div>
    </div>
  )
  return link ? <Link href={link}>{content}</Link> : content
}
