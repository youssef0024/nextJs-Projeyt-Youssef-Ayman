/**
 * DIRECTIVE & IMPORTS
 * 'use client' : Obligatoire pour interroger localStorage via isAdminLoggedIn et pour gérer le useEffect.
 * getAllClients : Appel Axios vers ClientApiServlet qui interroge ClientDao en Java.
 * isAdminLoggedIn : Middleware/Garde frontend pour bloquer l'accès si la personne n'est pas admin.
 */
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users } from 'lucide-react' // Icône pour l'état vide (aucun client)
import { getAllClients } from '@/lib/api' //
import { isAdminLoggedIn } from '@/lib/auth'
import type { Client } from '@/types'

export default function AdminClientsPage() {
  const router  = useRouter()
  
  // --- ETATS MEMOIRES ---
  // Un tableau vide au départ pour stocker la liste des clients reçus du backend Java
  const [clients,  setClients]  = useState<Client[]>([])
  // Un indicateur de chargement initialisé à true pour afficher le spinner au démarrage
  const [loading,  setLoading]  = useState(true)

  // --- CONTROLE D'ACCÈS & CHARGEMENT ---
  useEffect(() => {
    // SECURITY GUARD : Si le gars n'est pas admin, on le dégage immédiatement vers le login admin
    if (!isAdminLoggedIn()) { 
      router.push('/auth/login-admin') //
      return 
    }
    
    // Si OK, on appelle le servlet Java via Axios
    getAllClients()
      .then(r => setClients(r.data.data)) // Extraction du JSON renvoyé par JsonUtil.java
      .finally(() => setLoading(false))   // Quoi qu'il arrive (succès/erreur), on coupe le spinner
  }, [router]) // Ajout de router dans les dépendances pour la propreté des règles React

  return (
    <div>
      {/* EN-TÊTE DE LA PAGE */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
        {/* Compteur dynamique basé sur la taille du tableau d'état */}
        <span className="text-slate-400 text-sm">{clients.length} client(s) inscrit(s)</span>
      </div>

      {/* CONDITION DE CHARGEMENT */}
      {loading ? (
        // Affichage du spinner de chargement centré pendant l'appel SQL
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        // TABLEAU DE DONNÉES (Affiché une fois le loading à false)
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full">
            {/* GÉNÉRATION DYNAMIQUE DES EN-TÊTES */}
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Nom complet','Email','Téléphone','Adresse','Inscrit le','Statut'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-50">
              {/* CAS INTERNE 1 : Aucun client retourné de la BDD */}
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    <Users size={32} className="mx-auto mb-2 text-slate-200" />
                    Aucun client inscrit
                  </td>
                </tr>
              ) : (
                // CAS INTERNE 2 : On boucle (map) sur chaque client présent dans la liste
                clients.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    
                    {/* AVATAR + PRÉNOM + NOM */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* Bulle avatar générée avec les premières lettres du prénom et du nom */}
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                          {c.prenom[0]}{c.nom[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-slate-800">{c.prenom} {c.nom}</p>
                        </div>
                      </div>
                    </td>
                    
                    {/* EMAIL (Avec lien d'action mailto) */}
                    <td className="px-4 py-3 text-sm text-blue-600">
                      <a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a>
                    </td>
                    
                    {/* TÉLÉPHONE (Gestion de la valeur nulle avec un fallback '—') */}
                    <td className="px-4 py-3 text-sm text-slate-500">{c.telephone || '—'}</td>
                    
                    {/* ADRESSE (Tronquée avec Tailwind pour ne pas casser le tableau si elle est trop longue) */}
                    <td className="px-4 py-3 text-sm text-slate-400 max-w-xs truncate">{c.adresse || '—'}</td>
                    
                    {/* DATE D'INSCRIPTION FORMATÉE */}
                    <td className="px-4 py-3 text-sm text-slate-400">
                      {/* Transformation du timestamp MySQL en format lisible JJ/MM/AAAA */}
                      {new Date(c.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    
                    {/* BADGE DE STATUT (Actif / Inactif) */}
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        c.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                      }`}>
                        {c.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}