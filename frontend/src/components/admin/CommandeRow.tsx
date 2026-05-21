import Link from 'next/link'
import { Eye, FileText } from 'lucide-react'
import { downloadFacture } from '@/lib/api'
import type { Commande } from '@/types'

export default function CommandeRow({ cmd }: { cmd: Commande }) {
  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3"><code className="text-blue-600 font-bold text-sm">{cmd.reference}</code></td>
      <td className="px-4 py-3">
        <p className="text-sm font-medium text-slate-800">{cmd.clientNom}</p>
        <p className="text-xs text-slate-400">{cmd.clientEmail}</p>
      </td>
      <td className="px-4 py-3 text-sm text-slate-500">
        {new Date(cmd.dateCommande).toLocaleDateString('fr-FR')}
      </td>
      <td className="px-4 py-3">
        <span className={`badge-${cmd.statut}`}>{cmd.statutLabel}</span>
      </td>
      <td className="px-4 py-3 font-bold text-amber-600 text-sm">
        {cmd.total.toLocaleString('fr')} DH
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <Link href={`/admin/commandes/${cmd.id}`}
            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors" title="Détail">
            <Eye size={15} />
          </Link>
          <button onClick={() => downloadFacture(cmd.id)}
            className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors" title="Télécharger facture">
            <FileText size={15} />
          </button>
        </div>
      </td>
    </tr>
  )
}
