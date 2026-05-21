/**
 * IMPORTATION DES TYPES ET STYLES
 * Metadata : Type TypeScript de Next.js pour configurer le référencement (SEO) et l'onglet du navigateur.
 * Toaster  : Le composant conteneur qui va afficher les alertes (succès/erreurs) de 'react-hot-toast'.
 * globals.css : Importation globale de Tailwind CSS. C'est grâce à ça que le style s'applique sur TOUT le site.
 */
import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css' //

/**
 * CONFIGURATION DU METADATA (SEO & Onglet)
 * Pourquoi ? C'est ce qui définit ce qui apparaît en haut dans l'onglet du navigateur 
 * (ici écrit "NexShop") et ce que les moteurs de recherche comme Google liront comme description.
 */
export const metadata: Metadata = {
  title: 'NexShop',
  description: 'Plateforme E-Commerce Jakarta EE + Next.js',
}

/**
 * LE COMPOSANT ROOT LAYOUT
 * Pourquoi 'children' ? C'est l'élément magique de Next.js. 'children' représente la page actuelle 
 * sur laquelle se trouve l'utilisateur (ex: si tu es sur /shop/panier, 'children' sera le code de ton panier).
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {/* LE TOASTER DE NOTIFICATION
          Pourquoi ici ? En le plaçant dans le Root Layout, il est disponible partout sur le site.
          position="top-right" : Les alertes apparaîtront en haut à droite de l'écran.
          duration={3000} : Chaque alerte restera visible pendant 3 secondes (3000ms) avant de disparaître.
        */}
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        
        {/* L'affichage dynamique de tes pages se fait ici */}
        {children}
      </body>
    </html>
  )
}