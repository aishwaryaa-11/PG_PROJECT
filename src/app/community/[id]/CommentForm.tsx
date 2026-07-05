'use client'

import { useState } from 'react'
import { addComment } from '../actions'

export default function CommentForm({ postId }: { postId: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function action(formData: FormData) {
    setIsSubmitting(true)
    const res = await addComment(formData)
    if (res?.error) {
      setErrorMsg(res.error)
      setIsSubmitting(false)
    } else {
      setIsSubmitting(false)
      // Form resets automatically
    }
  }

  return (
    <form action={action} className="mt-8 border-t border-border pt-8">
      <h3 className="font-serif text-xl font-bold text-ink mb-4">Add a Comment</h3>
      <input type="hidden" name="post_id" value={postId} />
      
      <div className="mb-4">
        <textarea 
          name="content" 
          required 
          rows={3} 
          placeholder="Join the discussion..." 
          className="w-full bg-white border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm"
        />
      </div>

      {errorMsg && <p className="text-crimson text-xs mb-4">{errorMsg}</p>}

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="bg-primary hover:bg-primary-hover text-white font-mono text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors shadow-sm disabled:opacity-70"
      >
        {isSubmitting ? 'POSTING...' : 'POST COMMENT'}
      </button>
    </form>
  )
}
