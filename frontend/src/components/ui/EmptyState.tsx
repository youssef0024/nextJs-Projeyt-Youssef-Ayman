import { type LucideIcon } from 'lucide-react'
import Link from 'next/link'

interface Props {
  icon: LucideIcon
  title: string
  description?: string
  action?: { label: string; href: string }
}

export default function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <Icon size={64} className="text-slate-200 mb-4" />
      <h2 className="text-xl font-bold text-slate-700 mb-2">{title}</h2>
      {description && <p className="text-slate-400 mb-6 max-w-sm">{description}</p>}
      {action && (
        <Link href={action.href} className="btn-primary inline-block">{action.label}</Link>
      )}
    </div>
  )
}
