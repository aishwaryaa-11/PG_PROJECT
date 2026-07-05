import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import Link from 'next/link'
import { Home, Heart, MessageSquare, Plus, Users, ShoppingBag } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch profile to determine role
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return <div>Loading profile...</div>
  }

  const role = profile.role

  // Data fetching based on role
  let savedPgs: any[] = []
  let myPgs: any[] = []
  let myItems: any[] = []
  let studentEnquiries: any[] = []
  let ownerEnquiries: any[] = []

  if (role === 'student') {
    const { data: spgs } = await supabase
      .from('saved_pgs')
      .select('pg:pg_id(*)')
      .eq('user_id', user.id)
    if (spgs) savedPgs = spgs.map(s => s.pg)

    const { data: senqs } = await supabase
      .from('enquiries')
      .select('*, pg:pg_id(name)')
      .eq('student_id', user.id)
    if (senqs) studentEnquiries = senqs
  } else if (role === 'owner') {
    const { data: mPgs } = await supabase
      .from('pgs')
      .select('*')
      .eq('owner_id', user.id)
    if (mPgs) myPgs = mPgs

    const { data: oenqs } = await supabase
      .from('enquiries')
      .select('*, pg:pg_id(name), student:student_id(name, phone, email)')
      .eq('owner_id', user.id)
    if (oenqs) ownerEnquiries = oenqs
  }

  // Common: My Marketplace Items
  const { data: items } = await supabase
    .from('marketplace_items')
    .select('*')
    .eq('seller_id', user.id)
  if (items) myItems = items

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      
      <main className="flex-grow w-full max-w-6xl mx-auto px-8 py-10 relative z-10">
        
        <div className="mb-10">
          <h1 className="font-serif text-[2.5rem] font-bold text-ink mb-2">Welcome back, {profile.name?.split(' ')[0]}</h1>
          <p className="text-text-muted">Here's what's happening with your account.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Main Dashboard Content */}
          <div className="md:col-span-2 space-y-8">
            
            {role === 'student' && (
              <>
                {/* Saved PGs */}
                <div className="bg-white border border-border rounded-2xl p-8 shadow-soft">
                  <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
                    <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
                      <Heart className="text-crimson" size={20} /> Shortlisted PGs
                    </h2>
                    <Link href="/pgs" className="text-sm font-semibold text-primary hover:underline">Explore More</Link>
                  </div>
                  
                  {savedPgs.length === 0 ? (
                    <p className="text-text-muted text-sm py-4">You haven't saved any PGs yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {savedPgs.map((pg: any) => (
                        <Link key={pg.id} href={`/pgs/${pg.id}`} className="flex items-center gap-4 p-3 rounded-xl border border-border hover:bg-surface transition-colors">
                           {pg.photos && pg.photos.length > 0 ? (
                             <img src={pg.photos[0]} className="w-16 h-16 rounded-lg object-cover" />
                           ) : (
                             <div className="w-16 h-16 rounded-lg bg-surface flex items-center justify-center text-xs text-text-muted">No IMG</div>
                           )}
                           <div>
                             <h4 className="font-bold text-ink text-sm line-clamp-1">{pg.name}</h4>
                             <p className="font-mono text-xs text-primary font-bold">₹{pg.rent}/mo</p>
                           </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* My Enquiries */}
                <div className="bg-white border border-border rounded-2xl p-8 shadow-soft">
                  <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2 mb-6 border-b border-border pb-4">
                    <MessageSquare className="text-forest" size={20} /> My Enquiries
                  </h2>
                  {studentEnquiries.length === 0 ? (
                    <p className="text-text-muted text-sm py-4">No enquiries sent yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {studentEnquiries.map((enq: any) => (
                        <div key={enq.id} className="bg-surface p-4 rounded-xl border border-border flex justify-between items-center">
                          <div>
                            <div className="text-xs text-text-muted font-mono mb-1">{new Date(enq.created_at).toLocaleDateString()}</div>
                            <div className="font-semibold text-ink text-sm">{(enq.pg as any)?.name}</div>
                            <div className="text-sm text-text-muted line-clamp-1 mt-1">"{enq.message}"</div>
                          </div>
                          <span className={`text-xs font-mono font-bold px-3 py-1 rounded ${
                            enq.status === 'Pending' ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-green-100 text-green-700 border border-green-200'
                          }`}>
                            {enq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {role === 'owner' && (
              <>
                {/* My Properties */}
                <div className="bg-white border border-border rounded-2xl p-8 shadow-soft">
                  <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
                    <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
                      <Home className="text-primary" size={20} /> My Properties
                    </h2>
                    <Link href="/dashboard/pgs/new" className="bg-primary hover:bg-primary-hover text-white text-xs font-mono font-bold px-4 py-2 rounded-lg flex items-center gap-1 transition-colors">
                      <Plus size={14} /> ADD NEW
                    </Link>
                  </div>
                  
                  {myPgs.length === 0 ? (
                    <p className="text-text-muted text-sm py-4">You haven't listed any properties yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {myPgs.map((pg: any) => (
                        <Link key={pg.id} href={`/pgs/${pg.id}`} className="flex items-center gap-4 p-3 rounded-xl border border-border hover:bg-surface transition-colors relative">
                           {pg.photos && pg.photos.length > 0 ? (
                             <img src={pg.photos[0]} className="w-16 h-16 rounded-lg object-cover" />
                           ) : (
                             <div className="w-16 h-16 rounded-lg bg-surface flex items-center justify-center text-xs text-text-muted">No IMG</div>
                           )}
                           <div>
                             <h4 className="font-bold text-ink text-sm line-clamp-1">{pg.name}</h4>
                             <p className="text-xs text-text-muted">{pg.is_verified ? 'Verified' : 'Pending Verification'}</p>
                           </div>
                           {!pg.approved && <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-orange-400"></div>}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Received Enquiries */}
                <div className="bg-white border border-border rounded-2xl p-8 shadow-soft">
                  <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2 mb-6 border-b border-border pb-4">
                    <MessageSquare className="text-forest" size={20} /> Student Enquiries
                  </h2>
                  {ownerEnquiries.length === 0 ? (
                    <p className="text-text-muted text-sm py-4">No enquiries received yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {ownerEnquiries.map((enq: any) => (
                        <div key={enq.id} className="bg-surface p-4 rounded-xl border border-border">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <div className="font-semibold text-ink text-sm">{(enq.student as any)?.name} - {(enq.pg as any)?.name}</div>
                              <div className="text-xs text-text-muted font-mono">{new Date(enq.created_at).toLocaleDateString()}</div>
                            </div>
                            <span className="bg-white border border-border px-3 py-1 rounded text-xs font-mono font-bold text-ink">{enq.status}</span>
                          </div>
                          <p className="text-sm text-ink bg-white p-3 border border-border rounded-lg mb-3">"{enq.message}"</p>
                          <div className="flex gap-2 text-xs font-mono">
                             <a href={`tel:${(enq.student as any)?.phone}`} className="bg-white border border-border px-3 py-1.5 rounded hover:bg-surface text-ink">CALL</a>
                             <a href={`https://wa.me/${(enq.student as any)?.phone}`} target="_blank" rel="noopener noreferrer" className="bg-white border border-border px-3 py-1.5 rounded hover:bg-surface text-ink">WHATSAPP</a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* My Marketplace Listings */}
            <div className="bg-white border border-border rounded-2xl p-8 shadow-soft">
              <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
                <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
                  <ShoppingBag className="text-ink" size={20} /> My Listings
                </h2>
                <Link href="/marketplace" className="text-sm font-semibold text-primary hover:underline">Marketplace</Link>
              </div>
              
              {myItems.length === 0 ? (
                <p className="text-text-muted text-sm py-4">No items listed in marketplace.</p>
              ) : (
                <div className="space-y-4">
                  {myItems.map((item: any) => (
                    <div key={item.id} className="flex justify-between items-center p-4 rounded-xl border border-border">
                      <div>
                        <div className="font-bold text-ink text-sm">{item.title}</div>
                        <div className="text-xs text-text-muted">₹{item.price} • {item.status}</div>
                      </div>
                      <button className="text-xs font-mono font-bold text-crimson hover:underline">MARK SOLD</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Quick Links Sidebar */}
          <div className="md:col-span-1 space-y-6">
            
            <div className="bg-white border border-border rounded-2xl p-6 shadow-soft">
              <h3 className="font-serif text-lg font-bold text-ink mb-4">Quick Links</h3>
              <div className="space-y-2">
                <Link href="/profile" className="block p-3 rounded-lg hover:bg-surface text-ink font-semibold text-sm transition-colors">Edit Profile</Link>
                {role === 'student' && (
                   <Link href="/roommates" className="block p-3 rounded-lg hover:bg-surface text-ink font-semibold text-sm transition-colors">Find a Roommate</Link>
                )}
                <Link href="/chat" className="block p-3 rounded-lg hover:bg-surface text-ink font-semibold text-sm transition-colors">Messages</Link>
                <Link href="/community" className="block p-3 rounded-lg hover:bg-surface text-ink font-semibold text-sm transition-colors">Community Forum</Link>
              </div>
            </div>

            {role === 'student' && !profile.has_roommate_profile && (
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Users size={64} />
                </div>
                <h3 className="font-serif text-lg font-bold text-primary mb-2">Roommate Profile Incomplete</h3>
                <p className="text-sm text-text-muted mb-4">Set up your lifestyle preferences to find the perfect match.</p>
                <Link href="/roommates" className="inline-block bg-primary hover:bg-primary-hover text-white text-xs font-mono font-bold px-4 py-2 rounded-lg transition-colors">
                  SET UP NOW
                </Link>
              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  )
}
