import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import PreferencesForm from './PreferencesForm'
import SaveRoommateButton from './SaveRoommateButton'
import Link from 'next/link'

export default async function RoommatesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch current user's profile
  const { data: currentUserProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!currentUserProfile) {
    // Edge case if profile hasn't been created by trigger yet
    return <div>Loading profile...</div>
  }

  const hasProfile = currentUserProfile.has_roommate_profile

  let matches: any[] = []
  let savedIds: string[] = []

  if (hasProfile) {
    // 1. Fetch other profiles that have roommate profile set up
    const { data: otherProfiles } = await supabase
      .from('profiles')
      .select('*')
      .eq('has_roommate_profile', true)
      .neq('id', user.id)

    // 2. Fetch user's saved roommates
    const { data: savedRowData } = await supabase
      .from('saved_roommates')
      .select('saved_user_id')
      .eq('user_id', user.id)
    
    savedIds = savedRowData?.map(r => r.saved_user_id) || []

    // 3. Calculate match score
    const scoreProfile = (other: any) => {
      let points = 0
      let maxPoints = 7

      const check = (key: string) => {
        const myPref = (currentUserProfile as any)[key]
        const theirPref = (other as any)[key]
        if (myPref === theirPref) return 1
        if (myPref === 'Any' || theirPref === 'Any') return 0.5
        return 0
      }

      points += check('food_preference')
      points += check('smoking')
      points += check('drinking')
      points += check('sleep_time')
      points += check('wake_time')
      points += check('study_habits')
      points += check('cleanliness')

      return Math.round((points / maxPoints) * 100)
    }

    if (otherProfiles) {
      matches = otherProfiles.map(p => ({
        ...p,
        matchScore: scoreProfile(p)
      })).sort((a, b) => b.matchScore - a.matchScore)
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      
      <main className="flex-grow w-full max-w-5xl mx-auto px-8 py-10 relative z-10">
        
        <div className="mb-10 text-center">
          <h1 className="font-serif text-[3rem] leading-tight font-bold text-ink mb-4">
            Find your <span className="text-primary">perfect roommate.</span>
          </h1>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            {hasProfile 
              ? "We've matched you with compatible students based on your lifestyle preferences." 
              : "Tell us about your lifestyle, and our AI will find the best matches for you."}
          </p>
        </div>

        {!hasProfile ? (
          // Setup Mode
          <div className="max-w-3xl mx-auto">
            <PreferencesForm initialData={currentUserProfile} />
          </div>
        ) : (
          // Results Mode
          <div className="space-y-8">
            <div className="flex justify-between items-center border-b border-border pb-4">
              <h2 className="font-serif text-2xl font-bold text-ink">Your Top Matches</h2>
              <button 
                // Using a form action or router push would be better, but we can just use a simple state or link if we wanted to edit
                // For simplicity, we just render the form below if they want to edit, or we can just link to profile settings.
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Edit Preferences
              </button>
            </div>

            {matches.length === 0 ? (
              <div className="bg-white border border-border rounded-2xl p-12 text-center shadow-sm">
                <p className="text-text-muted mb-4">No other roommate profiles found yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {matches.map(match => (
                  <div key={match.id} className="bg-white border border-border rounded-2xl p-6 shadow-soft hover:shadow-soft-hover transition-shadow flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                        <img 
                          src={match.avatar_url || `https://i.pravatar.cc/150?u=${match.id}`} 
                          alt={match.name} 
                          className="w-16 h-16 rounded-xl object-cover shadow-sm grayscale-[20%]"
                        />
                        <div>
                          <h3 className="font-serif text-2xl font-bold text-ink mb-1">{match.name || 'Student'}</h3>
                          <p className="text-text-muted text-sm">{match.course} • Year {match.year}</p>
                        </div>
                      </div>
                      <div className="bg-blush text-crimson font-bold px-3 py-1.5 rounded-lg border border-primary/20 text-sm">
                        {match.matchScore}% Match
                      </div>
                    </div>
                    
                    <p className="text-text-muted text-sm mb-6 line-clamp-2">{match.bio || 'Looking for a roommate.'}</p>
                    
                    <div className="flex flex-wrap gap-x-4 gap-y-2 mb-8 text-xs text-ink font-mono font-medium">
                      <span className="flex items-center gap-1.5 bg-surface px-2 py-1 rounded">🌙 {match.sleep_time?.split(' ')[0]}</span>
                      <span className="flex items-center gap-1.5 bg-surface px-2 py-1 rounded">🧹 {match.cleanliness?.split(' ')[0]}</span>
                      <span className="flex items-center gap-1.5 bg-surface px-2 py-1 rounded">🍽️ {match.food_preference}</span>
                    </div>
                    
                    <div className="mt-auto flex gap-3">
                      <Link href={`/profile/${match.id}`} className="flex-grow bg-white hover:bg-surface text-crimson border border-primary font-mono text-xs font-semibold flex items-center justify-center py-2.5 rounded-lg transition-colors">
                        VIEW PROFILE
                      </Link>
                      <SaveRoommateButton roommateId={match.id} initialSaved={savedIds.includes(match.id)} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-12 max-w-3xl mx-auto pt-12 border-t border-border">
              <h3 className="font-serif text-xl font-bold text-ink mb-6 text-center">Update your preferences</h3>
              <PreferencesForm initialData={currentUserProfile} />
            </div>
          </div>
        )}

      </main>
    </div>
  )
}
