export interface Produit {
  id: number
  categorieId: number | null
  categorieNom: string | null
  reference: string
  nom: string
  description: string | null
  prix: number
  stock: number
  stockMin: number
  dateExpiration: string | null
  actif: boolean
  stockBas: boolean
  enRupture: boolean
}

export interface Categorie {
  id: number
  nom: string
  description: string | null
}

export interface LigneCommande {
  id: number
  commandeId: number
  produitId: number
  nomProduit: string
  quantite: number
  prixUnitaire: number
  sousTotal: number
}

export interface HistoriqueStatut {
  id: number
  commandeId: number
  statut: string
  statutLabel: string
  commentaire: string | null
  adminNom: string | null
  createdAt: string
}

export interface Commande {
  id: number
  clientId: number
  clientNom: string
  clientEmail: string
  reference: string
  statut: string
  statutLabel: string
  adresseLivraison: string | null
  total: number
  noteClient: string | null
  noteAdmin: string | null
  dateCommande: string
  dateMaj: string
  lignes: LigneCommande[]
  historique: HistoriqueStatut[]
  statutsSuivants: string[]
}

export interface Client {
  id: number
  nom: string
  prenom: string
  email: string
  telephone: string | null
  adresse: string | null
  actif: boolean
  createdAt: string
}

export interface Stats {
  nbProduits: number
  nbClients: number
  nbEnAttente: number
  nbExpediees: number
  chiffreAff: number
  stockBas: Produit[]
}
