import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'

export default async function NavBar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('avatar_url, name').eq('id', user.id).single()
    profile = data
  }

  return (
    <nav className="flex justify-between items-center py-6 px-8 max-w-7xl mx-auto w-full relative z-10 border-b border-border">
      <Link href="/" className="font-serif text-2xl font-bold text-primary tracking-tight">
        StayMate
      </Link>
      <div className="hidden md:flex gap-8 items-center text-sm font-medium text-foreground">
        <Link href="/pgs" className="hover:text-primary transition-colors">Find PGs</Link>
        <Link href="/roommates" className="hover:text-primary transition-colors">Roommate Match</Link>
        <Link href="/community" className="hover:text-primary transition-colors">Community</Link>
        <Link href="/marketplace" className="hover:text-primary transition-colors">Marketplace</Link>
        <Link href="/chat" className="hover:text-primary transition-colors">Messages</Link>
      </div>
      <div>
        {user ? (
          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard" 
              className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors inline-block"
            >
              Dashboard
            </Link>
            <Link href="/profile" className="block w-10 h-10 rounded-full border-2 border-border overflow-hidden bg-surface hover:border-primary transition-colors">
              <img src={profile?.avatar_url || 'https://i.pravatar.cc/150'} alt="Profile" className="w-full h-full object-cover" />
            </Link>
          </div>
        ) : (
          <Link 
            href="/login" 
            className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors inline-block tracking-wide shadow-sm"
          >
            SIGN UP
          </Link>
        )}
      </div>
    </nav>
  )
}
