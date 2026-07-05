import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import NavBar from '@/components/NavBar'
import { MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react'
import EnquireForm from './EnquireForm'
import SaveButton from './SaveButton'
import { recordView } from './actions'

export default async function PGDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: pgId } = await params;
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Increment view count asynchronously (fire and forget)
  recordView(pgId)

  // Fetch PG details
  const { data: pg } = await supabase
    .from('pgs')
    .select(`
      *,
      profiles:owner_id (
        name,
        avatar_url,
        phone,
        email
      )
    `)
    .eq('id', pgId)
    .single()

  if (!pg) {
    notFound()
  }

  // Enforce access control (approved = true OR owner)
  if (!pg.approved && pg.owner_id !== user?.id) {
    notFound()
  }

  // Fetch Reviews
  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      id,
      rating,
      comment,
      created_at,
      profiles:user_id (
        name,
        avatar_url
      )
    `)
    .eq('pg_id', pgId)
    .order('rating', { ascending: false })

  // Check if saved
  let isSaved = false
  if (user) {
    const { data: savedRow } = await supabase
      .from('saved_pgs')
      .select('id')
      .eq('pg_id', pgId)
      .eq('user_id', user.id)
      .single()
    
    isSaved = !!savedRow
  }

  const topReview = reviews && reviews.length > 0 ? reviews[0] : null
  const ownerProfile = Array.isArray(pg.profiles) ? pg.profiles[0] : pg.profiles

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      
      <main className="flex-grow w-full max-w-7xl mx-auto px-8 py-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Header */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                {pg.is_verified && (
                  <span className="flex items-center gap-1.5 text-xs font-mono font-semibold text-primary bg-primary/5 px-2.5 py-1 rounded border border-primary/20">
                    <CheckCircle2 size={14} /> VERIFIED
                  </span>
                )}
                <span className="bg-blush text-ink text-xs font-mono font-semibold px-2.5 py-1 rounded">
                  {pg.gender} • {pg.sharing} Sharing
                </span>
              </div>
              <h1 className="font-serif text-[3rem] leading-tight font-bold text-ink mb-4">{pg.name}</h1>
              <p className="flex items-center gap-2 text-text-muted text-lg">
                <MapPin size={20} className="text-primary" /> {pg.location}, {pg.city}
              </p>
            </div>

            {/* Image Gallery */}
            <div className="space-y-4">
              {pg.photos && pg.photos.length > 0 ? (
                <div className="grid grid-cols-4 gap-4 h-[400px]">
                  <div className="col-span-4 md:col-span-3 h-full rounded-xl overflow-hidden border border-border">
                    <img src={pg.photos[0]} alt="Main view" className="w-full h-full object-cover" />
                  </div>
                  <div className="hidden md:flex flex-col gap-4 col-span-1 h-full">
                    {pg.photos.slice(1, 3).map((photo: string, idx: number) => (
                      <div key={idx} className="flex-1 rounded-xl overflow-hidden border border-border">
                        <img src={photo} alt={`View ${idx + 2}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                    {pg.photos.length < 2 && (
                       <div className="flex-1 rounded-xl overflow-hidden border border-border bg-surface flex items-center justify-center text-text-muted text-sm">No image</div>
                    )}
                     {pg.photos.length < 3 && (
                       <div className="flex-1 rounded-xl overflow-hidden border border-border bg-surface flex items-center justify-center text-text-muted text-sm">No image</div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="w-full h-[300px] bg-surface rounded-xl border border-border flex items-center justify-center text-text-muted">
                  No images available
                </div>
              )}
            </div>

            {/* Facilities Pill Row */}
            {pg.amenities && pg.amenities.length > 0 && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-ink mb-6">Facilities</h2>
                <div className="flex flex-wrap gap-3">
                  {pg.amenities.map((fac: string) => (
                    <span key={fac} className="bg-surface text-ink text-sm px-4 py-2 rounded-full border border-border">
                      {fac}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {pg.description && (
              <div>
                <h2 className="font-serif text-2xl font-bold text-ink mb-4">About this PG</h2>
                <p className="text-text-muted leading-relaxed whitespace-pre-wrap">{pg.description}</p>
              </div>
            )}

            {/* Reviews Section */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-ink mb-8">What students say</h2>
              
              {topReview && (
                <div className="mb-10 pl-6 border-l-4 border-primary">
                  <p className="font-handwriting text-3xl text-primary mb-4 leading-relaxed tracking-wide">
                    "{topReview.comment}"
                  </p>
                  <div className="flex items-center gap-3">
                    <img 
                      src={(topReview.profiles as any)?.avatar_url || 'https://i.pravatar.cc/150'} 
                      alt="Reviewer" 
                      className="w-8 h-8 rounded-full border border-border"
                    />
                    <span className="text-sm font-semibold text-ink">
                      {(topReview.profiles as any)?.name || 'Anonymous Student'}
                    </span>
                    <span className="text-xs text-text-muted">
                      • {topReview.rating}/5 Rating
                    </span>
                  </div>
                </div>
              )}

              {reviews && reviews.length > 1 && (
                <div className="space-y-6">
                  {reviews.slice(1, 4).map((r) => (
                    <div key={r.id} className="bg-surface rounded-xl p-6 border border-border">
                       <div className="flex justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-border" />
                            <span className="font-semibold text-ink text-sm">{(r.profiles as any)?.name || 'Student'}</span>
                          </div>
                          <div className="text-primary text-sm">
                             {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                          </div>
                       </div>
                       <p className="text-text-muted text-sm">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
              
              {!reviews || reviews.length === 0 && (
                <p className="text-text-muted">No reviews yet. Be the first to leave a review!</p>
              )}
            </div>

          </div>

          {/* Sidebar / Action Sticky Bar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 bg-white border border-border rounded-2xl p-6 shadow-soft space-y-8">
              
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-sm text-text-muted font-semibold mb-1">RENT</div>
                  <div className="font-serif text-3xl font-bold text-crimson">₹{pg.rent}<span className="text-lg text-text-muted font-sans font-normal">/mo</span></div>
                </div>
                {pg.deposit && (
                  <div className="text-right">
                    <div className="text-xs text-text-muted font-semibold mb-1">DEPOSIT</div>
                    <div className="text-ink font-mono font-bold">₹{pg.deposit}</div>
                  </div>
                )}
              </div>

              {/* Safety Score Stamp */}
              {pg.safety_score != null && (
                <div className="bg-surface rounded-xl p-4 border border-border relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2 relative z-10">
                    <span className="font-semibold text-sm text-ink flex items-center gap-2">
                      <ShieldCheck size={18} className="text-forest" /> Trust & Safety
                    </span>
                    <span className="font-mono font-bold text-forest text-lg">{pg.safety_score}%</span>
                  </div>
                  <p className="text-xs text-text-muted relative z-10">
                    Based on verified owner ID, transparent rules, and past student reviews.
                  </p>
                  
                  {/* Visual stamp effect */}
                  <div className="absolute -right-4 -bottom-4 text-forest/5 font-serif font-bold text-7xl transform -rotate-12 select-none pointer-events-none">
                    SAFE
                  </div>
                </div>
              )}

              <div className="border-t border-border pt-6">
                <div className="text-sm font-semibold text-ink mb-4">Contact {ownerProfile?.name || pg.owner_name || 'Owner'}</div>
                
                <div className="flex gap-3 mb-4">
                  <SaveButton pgId={pgId} initialSaved={isSaved} />
                  <div className="flex-1">
                    <EnquireForm pgId={pgId} ownerId={pg.owner_id} />
                  </div>
                </div>
              </div>
              
            </div>
          </div>
          
        </div>
      </main>
    </div>
  )
}
