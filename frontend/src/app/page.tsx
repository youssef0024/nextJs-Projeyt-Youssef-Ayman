/**
 * DIRECTIVE CLIENT
 * Pourquoi ? L'utilisation du hook de navigation 'useRouter' et du cycle de vie 'useEffect'
 * impose que ce composant s'exécute sur le navigateur du client.
 */
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  // Initialisation du routeur de Next.js pour manipuler l'historique et la navigation
  const router = useRouter()

  /**
   * RE-DIRECTION AUTOMATIQUE (Le déclencheur)
   * Pourquoi un useEffect ? Dès que le composant est monté (chargé en mémoire par le navigateur),
   * le code à l'intérieur s'exécute automatiquement.
   * * Pourquoi router.replace au lieu de router.push ?
   * - router.push() ajoute une nouvelle ligne dans l'historique du navigateur. Si l'utilisateur clique 
   * sur le bouton "Retour", il reviendra sur la page blanche '/', qui le renverra sur '/shop/catalogue'. 
   * Il se retrouve bloqué dans une boucle infinie !
   * - router.replace() REMPLACE l'URL actuelle. La page blanche '/' disparaît de l'historique, 
   * rendant la navigation fluide et propre pour l'utilisateur.
   */
  useEffect(() => { 
    router.replace('/shop/catalogue') //
  }, [router]) // Le tableau de dépendances contient 'router' pour respecter les règles de React 

  /**
   * LE RENDU (Retourne null)
   * Pourquoi return null ? C'est une page de transition invisible. 
   * Vu que la redirection se fait de manière instantanée (en quelques millisecondes), 
   * nous n'avons besoin d'afficher aucun élément HTML (pas de texte, pas de div).
   */
  return null
}