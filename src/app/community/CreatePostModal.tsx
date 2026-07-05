'use client'

import { useState } from 'react'
import { createPost } from './actions'

const CATEGORIES = ['Placements', 'Accommodation', 'Notes', 'Internships', 'General']

export default function CreatePostModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function action(formData: FormData) {
    setStatus('loading')
    const res = await createPost(formData)
    if (res?.error) {
      setStatus('error')
      setErrorMsg(res.error)
    } else {
      setStatus('idle')
      setIsOpen(false)
    }
  }

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-primary hover:bg-primary-hover text-white font-mono text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-sm"
      >
        NEW POST
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="font-serif text-xl font-bold text-ink">Create a Post</h2>
          <button onClick={() => setIsOpen(false)} className="text-text-muted hover:text-ink text-2xl leading-none">&times;</button>
        </div>
        
        <form action={action} className="p-6 space-y-4">
          
          <div>
            <label className="block text-sm font-semibold text-ink mb-1">Category</label>
            <select name="category" required className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary">
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-1">Title</label>
            <input type="text" name="title" required placeholder="E.g. Anyone have notes for CS101?" className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-1">Content</label>
            <textarea name="content" required rows={4} placeholder="Type your post here..." className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"></textarea>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-ink mb-1">Attach Image (Optional)</label>
            <input type="file" name="image" accept="image/*" className="w-full text-sm text-text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
          </div>

          {status === 'error' && <p className="text-crimson text-xs">{errorMsg}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setIsOpen(false)} className="flex-1 bg-surface hover:bg-surface-hover text-ink font-mono text-sm font-semibold py-2.5 rounded-lg transition-colors border border-border">CANCEL</button>
            <button type="submit" disabled={status === 'loading'} className="flex-1 bg-primary hover:bg-primary-hover text-white font-mono text-sm font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-70">
              {status === 'loading' ? 'POSTING...' : 'POST'}
            </button>
          </div>
          
        </form>
      </div>
    </div>
  )
}
