import BottomNav from './BottomNav'

export default function PageLayout({ title, children }) {
  return (
    <div className="min-h-screen bg-brand-50 max-w-lg mx-auto relative">
      {title && (
        <header className="bg-white border-b border-brand-100 px-4 py-4 sticky top-0 z-40">
          <h1 className="text-xl font-bold text-brand-600">{title}</h1>
        </header>
      )}
      <main className="pb-20 px-4 pt-4">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
