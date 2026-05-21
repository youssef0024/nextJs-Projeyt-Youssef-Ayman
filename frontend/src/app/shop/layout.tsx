import ShopHeader from '@/components/layout/ShopHeader'

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <ShopHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="bg-slate-900 text-slate-400 text-center py-6 text-sm mt-auto">
        <p>© 2026 NexShop — Formation Jakarta EE + Next.js</p>
      </footer>
    </div>
  )
}
