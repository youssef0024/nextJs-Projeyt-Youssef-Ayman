interface Props { statut: string; label: string; className?: string }

export default function StatutBadge({ statut, label, className = '' }: Props) {
  return (
    <span className={`badge-${statut} ${className}`}>{label}</span>
  )
}
