import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import ProfileForm from './ProfileForm'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return <div>Loading...</div>
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      
      <main className="flex-grow w-full max-w-3xl mx-auto px-8 py-10 relative z-10">
        
        <div className="mb-10">
          <h1 className="font-serif text-[3rem] leading-tight font-bold text-ink mb-2">Profile Settings</h1>
          <p className="text-text-muted text-lg">Manage your personal information and preferences.</p>
        </div>

        <div className="bg-white border border-border rounded-3xl p-8 shadow-soft">
          <ProfileForm profile={profile} />
        </div>

      </main>
    </div>
  )
}
