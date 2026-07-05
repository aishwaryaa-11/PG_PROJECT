import NavBar from '@/components/NavBar'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { MapPin, Search, Filter, CheckCircle2, ArrowRight, Heart } from 'lucide-react'
import { redirect } from 'next/navigation'

export default async function PGsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const supabase = await createClient()
  const params = await searchParams

  const locationFilter = (params.location as string) || ''
  const genderFilter = (params.gender as string) || ''
  const sharingFilter = (params.sharing as string) || ''

  // Build the query
  let query = supabase.from('pgs').select('*').eq('approved', true)

  if (locationFilter) {
    query = query.ilike('location', `%${locationFilter}%`)
  }
  if (genderFilter) {
    query = query.eq('gender', genderFilter)
  }
  if (sharingFilter) {
    query = query.eq('sharing', sharingFilter)
  }

  const { data: pgs, error } = await query

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <NavBar />
      
      <main className="flex-grow w-full max-w-7xl mx-auto px-8 py-10 grid grid-cols-1 lg:grid-cols-4 gap-8 relative z-10">
        
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1 space-y-6">
          <form action="/pgs" method="GET" className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-6 sticky top-8">
            <div className="flex items-center gap-2 mb-2 pb-4 border-b border-border">
              <Filter size={20} className="text-primary" />
              <h2 className="font-serif text-xl font-bold text-foreground">Filters</h2>
            </div>
            
            {/* Location */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground">Location</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                <input 
                  type="text" 
                  name="location"
                  defaultValue={locationFilter}
                  placeholder="E.g. North Campus" 
                  className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            </div>
            
            {/* Gender */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground">Gender</label>
              <div className="flex flex-wrap gap-2">
                {['Boys', 'Girls', 'Unisex'].map(gender => (
                  <label key={gender} className="cursor-pointer">
                    <input type="radio" name="gender" value={gender} defaultChecked={genderFilter === gender} className="peer sr-only" />
                    <div className="px-4 py-2 rounded-lg border border-border bg-white text-sm font-medium text-text-muted peer-checked:bg-primary/5 peer-checked:text-primary peer-checked:border-primary/30 hover:bg-surface transition-colors">
                      {gender}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Sharing Type */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground">Sharing</label>
              <div className="flex flex-wrap gap-2">
                {['Single', 'Double', 'Triple', 'Multiple'].map(type => (
                  <label key={type} className="cursor-pointer">
                    <input type="radio" name="sharing" value={type} defaultChecked={sharingFilter === type} className="peer sr-only" />
                    <div className="px-4 py-2 rounded-lg border border-border bg-white text-sm font-medium text-text-muted peer-checked:bg-primary/5 peer-checked:text-primary peer-checked:border-primary/30 hover:bg-surface transition-colors">
                      {type}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-between items-center gap-4">
              <Link href="/pgs" className="text-sm text-text-muted hover:text-foreground font-medium underline-offset-4 hover:underline">
                Clear all
              </Link>
              <button type="submit" className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors flex-grow shadow-sm">
                Apply Filters
              </button>
            </div>
          </form>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-3">
          <div className="mb-6 flex justify-between items-end">
            <h1 className="font-serif text-3xl font-bold text-foreground">
              {pgs?.length || 0} Places Found
            </h1>
          </div>

          {!pgs || pgs.length === 0 ? (
            <div className="bg-white border border-border rounded-2xl p-12 text-center shadow-sm flex flex-col items-center">
               <Search size={48} className="text-border mb-4" />
               <h2 className="font-serif text-2xl font-bold text-foreground mb-2">No places found</h2>
               <p className="text-text-muted mb-6 max-w-md">We couldn't find any listings matching your current filters. Try expanding your search area or clearing some filters.</p>
               <Link href="/pgs" className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-sm">
                 Clear Filters
               </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pgs.map((pg, index) => {
                // Insert Promo Card at index 2
                const isPromoSlot = index === 2
                
                return (
                  <div key={pg.id} className="contents">
                    {isPromoSlot && (
                      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 shadow-soft flex flex-col justify-center items-center text-center">
                        <Heart className="text-primary mb-4" size={40} />
                        <h3 className="font-serif text-2xl font-bold text-foreground mb-2">Looking for a roommate?</h3>
                        <p className="text-sm text-text-muted mb-6">Find compatible students to team up with and rent a place together.</p>
                        <Link href="/roommates" className="bg-white hover:bg-surface border border-primary/20 text-primary text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-sm">
                          Find Roommates
                        </Link>
                      </div>
                    )}
                    
                    {/* Standard PG Card */}
                    <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-soft hover:shadow-soft-hover transition-shadow group flex flex-col">
                      <div className="relative h-56 w-full bg-surface-hover">
                        <div className="absolute top-4 left-4 bg-primary text-white text-sm font-semibold px-3 py-1.5 rounded-lg z-10 shadow-sm">
                          ₹{pg.rent}/mo
                        </div>
                        {pg.photos && pg.photos.length > 0 ? (
                           <img src={pg.photos[0]} alt={pg.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                           <div className="w-full h-full flex items-center justify-center text-text-muted">No Image</div>
                        )}
                      </div>
                      <div className="p-5 flex-grow flex flex-col">
                        <h3 className="font-serif text-xl font-bold text-foreground mb-2 line-clamp-1">{pg.name}</h3>
                        <p className="flex items-center gap-1.5 text-text-muted text-sm mb-4">
                          <MapPin size={16} /> {pg.location || pg.city}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-6">
                          {pg.amenities && pg.amenities.slice(0, 3).map((fac: string) => (
                            <span key={fac} className="bg-surface text-foreground text-xs px-2.5 py-1 rounded-full border border-border">{fac}</span>
                          ))}
                          {pg.amenities && pg.amenities.length > 3 && (
                            <span className="bg-surface text-foreground text-xs px-2.5 py-1 rounded-full border border-border">+{pg.amenities.length - 3} more</span>
                          )}
                        </div>
                        <div className="mt-auto pt-4 border-t border-border flex justify-between items-center">
                          {pg.is_verified ? (
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                              <CheckCircle2 size={16} /> Verified
                            </span>
                          ) : (
                             <span className="text-xs text-text-muted">Unverified</span>
                          )}
                          <Link href={`/pgs/${pg.id}`} className="text-sm font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1">
                            View Details <ArrowRight size={16} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </main>
    </div>
  )
}
