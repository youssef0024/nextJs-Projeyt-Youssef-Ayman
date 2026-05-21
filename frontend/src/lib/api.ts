import axios from 'axios'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/nexshop-backend/api'

const api = axios.create({ baseURL: API })

// Inject auth headers from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const clientId = localStorage.getItem('clientId')
    const adminId  = localStorage.getItem('adminId')
    if (clientId) config.headers['X-Client-Id'] = clientId
    if (adminId)  config.headers['X-Admin-Id']  = adminId
  }
  return config
})

// ── Auth ─────────────────────────────────────────────────────
export const loginClient  = (email: string, password: string) =>
  api.post('/auth/login-client', { email, password })
export const loginAdmin   = (email: string, password: string) =>
  api.post('/auth/login-admin', { email, password })
export const register     = (data: Record<string, string>) =>
  api.post('/auth/register', data)

// ── Produits : consomme le CRUD complet de la table produits ─────────────────────────────────────────────────
export const getProduits  = (params?: Record<string, string|number|null>) =>
  api.get('/produits', { params })
export const getProduit   = (id: number) => api.get(`/produits/${id}`)
export const createProduit= (data: unknown) => api.post('/produits', data)
export const updateProduit= (id: number, data: unknown) => api.put(`/produits/${id}`, data)
export const deleteProduit= (id: number) => api.delete(`/produits/${id}`)

// ── Catégories ───────────────────────────────────────────────
export const getCategories = () => api.get('/categories')

// ── Panier ───────────────────────────────────────────────────
export const getPanier      = () => api.get('/commandes/panier')
export const ajouterPanier  = (produitId: number, quantite: number) =>
  api.post('/commandes/panier/ajouter', { produitId, quantite })
export const modifierLigne  = (ligneId: number, quantite: number) =>
  api.put(`/commandes/lignes/${ligneId}`, { quantite })
export const supprimerLigne = (ligneId: number) =>
  api.delete(`/commandes/lignes/${ligneId}`)
export const passerCommande = (adresse: string, note: string) =>
  api.post('/commandes/passer', { adresse, note })

// ── Commandes client ─────────────────────────────────────────
export const getMesCommandes    = () => api.get('/commandes/client')
export const getCommandeDetail  = (id: number) => api.get(`/commandes/${id}`)

// ── Commandes admin ──────────────────────────────────────────
export const getAllCommandes    = (statut?: string) =>
  api.get('/commandes/admin', { params: statut ? { statut } : {} })
export const changerStatut     = (id: number, statut: string, commentaire: string) =>
  api.put(`/commandes/${id}/statut`, { statut, commentaire })
export const updateNoteAdmin   = (id: number, note: string) =>
  api.put(`/commandes/${id}/note-admin`, { note })
export const getStats          = () => api.get('/commandes/stats')

// ── Clients admin ────────────────────────────────────────────
export const getAllClients = () => api.get('/clients')

// ── PDF Facture ──────────────────────────────────────────────
export const downloadFacture = (id: number) => {
  window.open(`${API}/commandes/${id}/facture`, '_blank')
}

export default api
