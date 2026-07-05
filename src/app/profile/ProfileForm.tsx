'use client'

import { useState } from 'react'
import { updateProfile } from './actions'

export default function ProfileForm({ profile }: { profile: any }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function action(formData: FormData) {
    setStatus('loading')
    const res = await updateProfile(formData)
    if (res?.error) {
      setStatus('error')
      setErrorMsg(res.error)
    } else {
      setStatus('success')
      setTimeout(() => setStatus('idle'), 3000)
    }
  }

  return (
    <form action={action} className="space-y-6">
      
      <div className="flex items-center gap-6">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-surface border-2 border-border">
          <img src={profile.avatar_url || 'https://i.pravatar.cc/150'} alt="Avatar" className="w-full h-full object-cover" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-ink mb-1">Update Avatar</label>
          <input type="file" name="avatar" accept="image/*" className="w-full text-sm text-text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-ink mb-1">Full Name</label>
        <input type="text" name="name" defaultValue={profile.name || ''} required className="w-full bg-white border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary" />
      </div>

      <div>
        <label className="block text-sm font-semibold text-ink mb-1">Bio</label>
        <textarea name="bio" defaultValue={profile.bio || ''} rows={4} placeholder="Tell us about yourself..." className="w-full bg-white border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"></textarea>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold text-ink mb-1">College/University</label>
          <input type="text" name="college" defaultValue={profile.college || ''} className="w-full bg-white border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-ink mb-1">Course</label>
          <input type="text" name="course" defaultValue={profile.course || ''} className="w-full bg-white border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-ink mb-1">Year</label>
          <input type="text" name="year" defaultValue={profile.year || ''} placeholder="e.g. 2nd Year" className="w-full bg-white border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary" />
        </div>
      </div>

      {status === 'error' && <p className="text-crimson text-sm">{errorMsg}</p>}
      {status === 'success' && <p className="text-forest text-sm font-semibold">Profile updated successfully!</p>}

      <div className="pt-4 border-t border-border flex justify-end">
        <button 
          type="submit" 
          disabled={status === 'loading'}
          className="bg-primary hover:bg-primary-hover text-white font-mono text-sm font-semibold px-8 py-3 rounded-lg transition-colors shadow-sm disabled:opacity-70"
        >
          {status === 'loading' ? 'SAVING...' : 'SAVE CHANGES'}
        </button>
      </div>

    </form>
  )
}
