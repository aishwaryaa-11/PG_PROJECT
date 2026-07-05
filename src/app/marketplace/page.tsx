import { createClient } from '@/utils/supabase/server'
import NavBar from '@/components/NavBar'
import Link from 'next/link'
import { Search } from 'lucide-react'
import CreateItemModal from './CreateItemModal'

export default async function MarketplacePage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const supabase = await createClient()
  const params = await searchParams
  const categoryFilter = params.category as string | undefined

  let query = supabase
    .from('marketplace_items')
    .select(`
      *,
      profiles:seller_id (name, avatar_url, phone)
    `)
    .eq('status', 'Available')
    .order('created_at', { ascending: false })

  if (categoryFilter) {
    query = query.eq('category', categoryFilter)
  }

  const { data: items } = await query

  const CATEGORIES = ['All', 'Electronics', 'Furniture', 'Books', 'Vehicles', 'Other']

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      
      <main className="flex-grow w-full max-w-6xl mx-auto px-8 py-10 relative z-10">
        
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="font-serif text-[3rem] leading-tight font-bold text-ink mb-2">Student Marketplace</h1>
            <p className="text-text-muted text-lg">Buy and sell pre-loved items within the StayMate community.</p>
          </div>
          <CreateItemModal />
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map(cat => {
            const isActive = cat === 'All' ? !categoryFilter : categoryFilter === cat
            const href = cat === 'All' ? '/marketplace' : `/marketplace?category=${cat}`
            return (
              <Link key={cat} href={href} className={`px-5 py-2.5 rounded-full font-mono text-sm font-semibold transition-colors whitespace-nowrap ${
                isActive 
                  ? 'bg-ink text-white border border-ink' 
                  : 'bg-white border border-border text-text-muted hover:bg-surface'
              }`}>
                {cat}
              </Link>
            )
          })}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!items || items.length === 0 ? (
            <div className="col-span-full bg-white border border-border rounded-2xl p-16 text-center shadow-sm">
              <Search className="mx-auto text-text-muted mb-4 opacity-30" size={48} />
              <p className="text-text-muted">No items found in this category.</p>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="bg-white border border-border rounded-2xl overflow-hidden shadow-soft hover:shadow-soft-hover transition-shadow flex flex-col">
                <div className="relative h-48 bg-surface">
                  {item.images && item.images.length > 0 ? (
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-muted text-sm border-b border-border">No Image</div>
                  )}
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded text-xs font-mono font-bold text-ink border border-white">
                    {item.condition}
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-serif text-xl font-bold text-ink line-clamp-1">{item.title}</h3>
                    <div className="font-mono text-lg font-bold text-crimson">₹{item.price}</div>
                  </div>
                  
                  <p className="text-sm text-text-muted mb-4 line-clamp-2 flex-1">
                    {item.description}
                  </p>
                  
                  <div className="pt-4 border-t border-border flex justify-between items-center mt-auto">
                    <div className="flex items-center gap-2">
                      <img 
                        src={(item.profiles as any)?.avatar_url || 'https://i.pravatar.cc/150'} 
                        alt="Seller" 
                        className="w-6 h-6 rounded-full border border-border object-cover"
                      />
                      <span className="text-xs font-medium text-ink">{(item.profiles as any)?.name || 'Student'}</span>
                    </div>
                    
                    <a 
                      href={`https://wa.me/${(item.profiles as any)?.phone}?text=Hi, I am interested in your ${item.title} on StayMate.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-surface hover:bg-surface-hover border border-border text-ink text-xs font-mono font-semibold px-4 py-2 rounded transition-colors"
                    >
                      CONTACT
                    </a>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </main>
    </div>
  )
}
