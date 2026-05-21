export function formatPrix(prix: number): string {
  return prix.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DH'
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric'
  })
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

export function formatDateShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  })
}

export const STATUT_LABELS: Record<string, string> = {
  PANIER:         'Panier',
  EN_ATTENTE:     'En attente',
  CONFIRMEE:      'Confirmée',
  EN_PREPARATION: 'En préparation',
  EXPEDIEE:       'Expédiée',
  LIVREE:         'Livrée',
  ANNULEE:        'Annulée',
}

export const STATUT_NEXT_LABELS: Record<string, string> = {
  CONFIRMEE:      '✓ Confirmer la commande',
  EN_PREPARATION: '⚙ Mettre en préparation',
  EXPEDIEE:       '🚚 Marquer expédiée',
  LIVREE:         '✅ Marquer livrée',
  ANNULEE:        '✗ Annuler',
}
