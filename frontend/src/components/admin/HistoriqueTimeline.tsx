import type { HistoriqueStatut } from '@/types'

export default function HistoriqueTimeline({ historique }: { historique: HistoriqueStatut[] }) {
  if (!historique.length) return <p className="text-slate-400 text-sm">Aucun historique.</p>

  return (
    <div className="space-y-4">
      {historique.map((h, i) => (
        <div key={h.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${
              h.statut === 'LIVREE' ? 'bg-green-500' :
              h.statut === 'ANNULEE' ? 'bg-red-500' : 'bg-blue-500'
            }`} />
            {i < historique.length - 1 && <div className="w-px flex-1 bg-slate-200 mt-1" />}
          </div>
          <div className="pb-4">
            <p className="text-sm font-bold text-slate-800">{h.statutLabel}</p>
            {h.commentaire && (
              <p className="text-xs text-slate-500 mt-0.5 bg-slate-50 rounded px-2 py-1 italic">{h.commentaire}</p>
            )}
            <p className="text-xs text-slate-400 mt-1">
              {new Date(h.createdAt).toLocaleDateString('fr-FR', {
                day: '2-digit', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
              {h.adminNom && <span className="ml-1 text-blue-500">· {h.adminNom}</span>}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
