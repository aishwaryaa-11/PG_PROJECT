import Link from 'next/link'
import NavBar from '@/components/NavBar'
import { Search, Users, ShieldCheck, MapPin, Tag, Heart, MessageCircle, ArrowUp, ArrowRight, MoreVertical, CheckCircle2 } from 'lucide-react'

export default async function Home() {

  return (
    <div className="flex flex-col min-h-screen">
      <NavBar />

      <main className="flex-grow w-full max-w-7xl mx-auto px-8 relative z-10 flex flex-col items-center">
        
        {/* Decorative squiggle */}
        <div className="absolute top-12 right-24 opacity-10 pointer-events-none hidden lg:block">
          <svg width="150" height="150" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 90 C 20 10, 40 10, 50 50 C 60 90, 80 90, 90 10" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          </svg>
        </div>

        {/* Hero Section */}
        <section className="w-full pt-20 pb-16 flex flex-col items-start max-w-5xl self-start">
          <h1 className="font-serif text-[4.5rem] leading-[1.05] tracking-tight text-foreground font-bold lowercase">
            find a room.<br/>
            find your people.
          </h1>
          <p className="font-handwriting text-3xl text-primary mt-6 mb-8 transform -rotate-2">
            ditch the clinical listings. meet your people.
          </p>
          <p className="text-text-muted text-lg max-w-lg mb-10 leading-relaxed">
            StayMate helps you discover verified PGs and compatible roommates — so you feel at home, everywhere.
          </p>
          
          <div className="flex flex-wrap gap-4 mb-12">
            <Link 
              href="/pgs" 
              className="bg-primary hover:bg-primary-hover text-white font-medium px-8 py-3.5 rounded-lg transition-all shadow-sm flex items-center gap-2"
            >
              <Search size={20} />
              FIND A PG
            </Link>
            <Link 
              href="/roommates" 
              className="bg-white hover:bg-surface border border-border text-foreground font-medium px-8 py-3.5 rounded-lg transition-all shadow-sm flex items-center gap-2"
            >
              <Users size={20} />
              FIND A ROOMMATE
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white overflow-hidden shadow-sm">
                 <img src="https://i.pravatar.cc/100?img=1" alt="Student" className="w-full h-full object-cover" />
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white overflow-hidden shadow-sm">
                 <img src="https://i.pravatar.cc/100?img=2" alt="Student" className="w-full h-full object-cover" />
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white overflow-hidden shadow-sm">
                 <img src="https://i.pravatar.cc/100?img=3" alt="Student" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="text-sm text-text-muted">
              Trusted by <span className="font-semibold text-foreground">10K+</span> students
              <div className="flex text-primary text-xs mt-0.5">
                ★ ★ ★ ★ ★
              </div>
            </div>
          </div>
        </section>

        {/* Stat Strip */}
        <section className="w-full mb-16">
          <div className="bg-surface/50 border border-primary/20 rounded-2xl py-5 px-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="flex items-center gap-3 font-medium text-sm text-foreground">
              <ShieldCheck className="text-primary" size={24} />
              VERIFIED LISTINGS ONLY
            </div>
            <div className="hidden md:block w-px h-6 bg-primary/20"></div>
            <div className="flex items-center gap-3 font-medium text-sm text-foreground">
              <Tag className="text-primary" size={20} />
              <span className="text-primary font-bold">15</span> NEW LISTINGS TODAY
            </div>
            <div className="hidden md:block w-px h-6 bg-primary/20"></div>
            <div className="flex items-center gap-3 font-medium text-sm text-foreground">
              <MapPin className="text-primary" size={20} />
              <span className="text-primary font-bold">42</span> PLACES OPEN NEAR YOU
            </div>
          </div>
        </section>

        {/* Card Grid */}
        <section className="w-full grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          
          {/* Card 1: PG Listing */}
          <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-soft hover:shadow-soft-hover transition-shadow group flex flex-col">
            <div className="relative h-56 w-full">
              <div className="absolute top-4 left-4 bg-primary text-white text-sm font-semibold px-3 py-1.5 rounded-lg z-10 shadow-sm">
                ₹8,500/mo
              </div>
              <img 
                src="https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=600&auto=format&fit=crop" 
                alt="PG Room" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5 flex-grow flex flex-col">
              <h3 className="font-serif text-2xl font-bold text-foreground mb-2">Sunrise Residency</h3>
              <p className="flex items-center gap-1.5 text-text-muted text-sm mb-4">
                <MapPin size={16} /> North Campus, Delhi
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="bg-surface text-foreground text-xs px-2.5 py-1 rounded-full border border-border">Wi-Fi</span>
                <span className="bg-surface text-foreground text-xs px-2.5 py-1 rounded-full border border-border">Meals</span>
                <span className="bg-surface text-foreground text-xs px-2.5 py-1 rounded-full border border-border">Laundry</span>
                <span className="bg-surface text-foreground text-xs px-2.5 py-1 rounded-full border border-border">24x7 Security</span>
              </div>
              <div className="mt-auto pt-4 border-t border-border flex justify-between items-center">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <CheckCircle2 size={16} /> Verified
                </span>
                <Link href="#" className="text-sm font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1">
                  View Details <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: Roommate Match */}
          <div className="bg-white border border-border rounded-2xl p-6 shadow-soft hover:shadow-soft-hover transition-shadow flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <img 
                src="https://i.pravatar.cc/150?img=68" 
                alt="Rahul S." 
                className="w-16 h-16 rounded-xl object-cover shadow-sm grayscale-[20%]"
              />
              <div className="bg-surface text-primary font-bold px-4 py-1.5 rounded-lg border border-primary/20 text-sm">
                98% Match
              </div>
            </div>
            <h3 className="font-serif text-2xl font-bold text-foreground mb-1">Rahul S.</h3>
            <p className="text-text-muted text-sm mb-6">Looking for a place in Koramangala.</p>
            
            <div className="flex flex-wrap gap-x-4 gap-y-2 mb-8 text-xs text-text-muted font-medium">
              <span className="flex items-center gap-1.5"><span className="text-lg">🌙</span> Night owl</span>
              <span className="flex items-center gap-1.5"><span className="text-lg">☕</span> Coffee {'>'} Tea</span>
              <span className="flex items-center gap-1.5"><span className="text-lg">✨</span> Clean freak</span>
            </div>
            
            <div className="mt-auto flex gap-3">
              <Link href="#" className="flex-grow bg-surface hover:bg-surface-hover text-primary font-semibold text-sm text-center py-2.5 rounded-lg transition-colors border border-primary/20">
                VIEW PROFILE
              </Link>
              <button className="p-2.5 rounded-lg border border-border hover:bg-surface transition-colors text-text-muted hover:text-primary">
                <Heart size={20} />
              </button>
            </div>
          </div>

          {/* Card 3: Community Post */}
          <div className="bg-surface/60 border border-primary/10 rounded-2xl p-6 shadow-soft hover:shadow-soft-hover transition-shadow flex flex-col relative overflow-hidden">
             {/* decorative background element */}
             <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
             
            <div className="flex justify-between items-center mb-6 relative z-10">
              <span className="bg-white border border-border text-foreground text-xs font-medium px-3 py-1 rounded-md shadow-sm">
                General
              </span>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <span>2h ago</span>
                <button className="hover:text-foreground"><MoreVertical size={16}/></button>
              </div>
            </div>
            
            <h3 className="font-serif text-[1.35rem] leading-snug font-bold text-foreground mb-4 relative z-10">
              Anyone have notes for CS101?
            </h3>
            
            <div className="bg-white border border-border rounded-xl p-4 mb-6 relative z-10">
              <p className="font-mono text-sm text-text-muted leading-relaxed">
                Missed the lecture on pointers today. Willing to trade for cold coffee at the canteen! ☕
              </p>
            </div>
            
            <div className="mt-auto flex justify-between items-center relative z-10 text-text-muted text-sm font-medium">
              <div className="flex gap-4">
                <button className="flex items-center gap-1.5 hover:text-primary transition-colors">
                  <MessageCircle size={16} /> 14
                </button>
                <button className="flex items-center gap-1.5 hover:text-primary transition-colors">
                  <ArrowUp size={16} /> 32
                </button>
              </div>
              <Link href="#" className="text-primary text-xs font-bold flex items-center gap-1 hover:underline underline-offset-4">
                JOIN DISCUSSION <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          
        </section>

        {/* Footer CTA */}
        <div className="mb-24">
           <Link href="/pgs" className="text-primary font-bold text-sm tracking-wide border border-primary/20 bg-white hover:bg-surface px-6 py-3 rounded-full flex items-center gap-2 shadow-sm transition-all">
              EXPLORE ALL LISTINGS <ArrowRight size={16} />
           </Link>
        </div>

      </main>
    </div>
  )
}
