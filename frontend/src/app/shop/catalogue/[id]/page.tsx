/**
 * DIRECTIVE 'use client'
 * Pourquoi ? Par défaut, Next.js (App Router) traite les composants comme des "Server Components".
 * Comme nous utilisons des Hooks (useState, useEffect) et des événements (onClick), 
 * nous devons forcer l'exécution côté navigateur.
 */
'use client'

/**
 * HOOKS DE REACT
 * useEffect : Pourquoi ? Pour déclencher l'appel à ton API Java dès que la page est chargée.
 * useState  : Pourquoi ? Pour créer des variables "réactives" (produit, quantité) qui, 
 * une fois modifiées, mettent à jour l'interface sans recharger la page.
 */
import { useEffect, useState } from 'react'

/**
 * NAVIGATION NEXT.JS
 * useParams : Pourquoi ? Pour extraire l'ID du produit depuis l'URL (ex: /catalogue/5). 
 * C'est cet ID que tu passeras à tes requêtes SQL.
 * useRouter : Pourquoi ? Pour rediriger l'utilisateur par programmation (ex: vers le panier 
 * après un succès d'ajout).
 */
import { useParams, useRouter } from 'next/navigation'

/**
 * COMPOSANT LINK
 * Pourquoi ? Pour naviguer entre tes pages (Retour au catalogue) de manière instantanée,
 * sans rafraîchissement complet du navigateur, ce qui donne cet aspect "application".
 */
import Link from 'next/link'

/**
 * NOTIFICATIONS (Hot Toast)
 * Pourquoi ? Pour donner un feedback visuel immédiat à l'utilisateur (succès ou erreur),
 * ce qui améliore grandement l'expérience utilisateur (UX).
 */
import toast from 'react-hot-toast'

/**
 * ICONES (Lucide React)
 * Pourquoi ? Pour rendre l'interface intuitive. Une icône vaut mille mots (un caddie pour acheter, 
 * une flèche pour le retour, un carton pour le produit).
 */
import { ShoppingCart, ArrowLeft, Package } from 'lucide-react'

/**
 * LOGIQUE METIER & API (Ton "Pont" vers Java)
 * getProduit    : Pourquoi ? C'est la fonction qui fait le 'fetch' vers ton ProduitApiServlet.
 * ajouterPanier : Pourquoi ? C'est elle qui envoie la commande à ton backend pour l'enregistrer.
 */
import { getProduit, ajouterPanier } from '@/lib/api'

/**
 * AUTHENTIFICATION
 * isClientLoggedIn : Pourquoi ? Pour vérifier si l'utilisateur est connecté avant de lui
 * permettre d'ajouter un produit au panier. Sécurité de base.
 */
import { isClientLoggedIn } from '@/lib/auth'

/**
 * TYPE TYPESCRIPT
 * type Produit : Pourquoi ? Pour garantir que ton code connaît la structure exacte d'un produit 
 * (id, nom, prix...). Cela t'évite de faire des fautes de frappe sur les noms de colonnes.
 */
import type { Produit } from '@/types'




/**
 * DÉCLARATION DU COMPOSANT
 * Pourquoi 'export default' ? Pour que Next.js puisse reconnaître cette fonction 
 * comme la page principale lors de l'accès à la route /catalogue/[id].
 */
export default function ProduitDetailPage() {

  /**
   * INITIALISATION DES OUTILS DE NAVIGATION
   * useParams : Pourquoi ? Pour extraire l'identifiant unique (id) présent dans l'URL. 
   * C'est cet ID qui sera envoyé à ton ProduitDao en Java pour récupérer le bon article.
   * useRouter : Pourquoi ? Pour donner au code la capacité de déplacer l'utilisateur vers une 
   * autre page (comme le panier) sans qu'il ait besoin de cliquer sur un lien physique.
   */
  const { id }    = useParams()
  const router    = useRouter()

  /**
   * GESTION DE L'ÉTAT DU PRODUIT
   * useState<Produit|null>(null) : Pourquoi ? Au chargement, nous n'avons pas encore les données. 
   * On commence à 'null' (vide) puis, dès que le backend Java répond, on remplit cette variable 
   * pour que React redessine la page avec les vraies infos (nom, prix, etc.).
   */
  const [produit, setProduit] = useState<Produit|null>(null)

  /**
   * GESTION DE LA QUANTITÉ
   * useState(1) : Pourquoi ? On initialise à 1 car un client achète rarement 0 article. 
   * Cette variable est liée aux boutons "+" et "-" de ton interface pour permettre une 
   * mise à jour en temps réel avant l'envoi au panier.
   */
  const [qte,     setQte]     = useState(1)

  /**
   * GESTION DU CHARGEMENT (Loading State)
   * useState(false) : Pourquoi ? C'est une sécurité. Pendant que la requête 'ajouterPanier' 
   * voyage vers le serveur, on passe à 'true' pour griser le bouton. Cela évite que le client 
   * clique 5 fois par impatience et crée 5 commandes identiques dans ta base de données.
   */
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getProduit(Number(id)).then(r => setProduit(r.data.data))
  }, [id])

  const addToCart = async () => {
    if (!isClientLoggedIn()) { toast.error('Connectez-vous pour ajouter au panier'); return }
    setLoading(true)
    try {
      await ajouterPanier(Number(id), qte)
      toast.success('Ajouté au panier !')
      router.push('/shop/panier')
    } catch { toast.error('Erreur') } finally { setLoading(false) }
  }

  if (!produit) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div>
      <Link href="/shop/catalogue" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 text-sm">
        <ArrowLeft size={16} /> Retour au catalogue
      </Link>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-slate-50 rounded-2xl flex items-center justify-center h-80">
          <Package size={96} className="text-slate-300" />
        </div>

        <div className="space-y-4">
          <div>
            <span className="text-sm text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{produit.categorieNom}</span>
            <h1 className="text-2xl font-bold text-slate-900 mt-3">{produit.nom}</h1>
            <p className="text-slate-500 text-sm mt-1">Réf: {produit.reference}</p>
          </div>

          {produit.description && (
            <p className="text-slate-600 leading-relaxed">{produit.description}</p>
          )}

          <div className="text-3xl font-bold text-amber-600">{produit.prix.toLocaleString('fr')} DH</div>

          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
            produit.enRupture ? 'bg-red-100 text-red-700' :
            produit.stockBas  ? 'bg-amber-100 text-amber-700' :
            'bg-green-100 text-green-700'}`}>
            {produit.enRupture ? '❌ Rupture de stock' : `✓ En stock (${produit.stock} disponibles)`}
          </div>

          {!produit.enRupture && (
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                <button onClick={() => setQte(Math.max(1, qte-1))}
                  className="px-4 py-2 hover:bg-slate-50 text-lg font-bold transition-colors">−</button>
                <span className="px-4 py-2 font-semibold border-x border-slate-200">{qte}</span>
                <button onClick={() => setQte(Math.min(produit.stock, qte+1))}
                  className="px-4 py-2 hover:bg-slate-50 text-lg font-bold transition-colors">+</button>
              </div>
              <button onClick={addToCart} disabled={loading}
                className="btn-accent flex items-center gap-2 py-2.5 px-6 disabled:opacity-60">
                <ShoppingCart size={18} />
                {loading ? 'Ajout…' : 'Ajouter au panier'}
              </button>
            </div>
          )}

          {produit.dateExpiration && (
            <p className="text-xs text-slate-400">Date d'expiration : {produit.dateExpiration}</p>
          )}
        </div>
      </div>
    </div>
  )
}
