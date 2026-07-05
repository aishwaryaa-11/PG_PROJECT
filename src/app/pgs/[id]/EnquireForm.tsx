'use client'

import { useState } from 'react'
import { submitEnquiry } from './actions'

export default function EnquireForm({ pgId, ownerId }: { pgId: string, ownerId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function action(formData: FormData) {
    setStatus('loading')
    const res = await submitEnquiry(formData)
    if (res?.error) {
      setStatus('error')
      setErrorMsg(res.error)
    } else {
      setStatus('success')
      setTimeout(() => setIsOpen(false), 3000)
    }
  }

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="w-full bg-primary hover:bg-primary-hover text-white font-mono text-sm font-semibold py-3.5 rounded-lg transition-colors shadow-sm"
      >
        CONTACT OWNER
      </button>
    )
  }

  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      {status === 'success' ? (
        <div className="text-forest text-sm font-semibold flex items-center justify-center py-4">
          Enquiry sent successfully! The owner will get back to you.
        </div>
      ) : (
        <form action={action} className="space-y-4">
          <input type="hidden" name="pg_id" value={pgId} />
          <input type="hidden" name="owner_id" value={ownerId} />
          
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1">Message</label>
            <textarea 
              name="message"
              required
              rows={3}
              placeholder="Hi, I am interested in this PG..."
              className="w-full bg-white border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
            />
          </div>

          {status === 'error' && (
            <p className="text-crimson text-xs">{errorMsg}</p>
          )}

          <div className="flex gap-3">
            <button 
              type="button" 
              onClick={() => setIsOpen(false)}
              className="flex-1 bg-transparent hover:bg-black/5 text-text-muted font-mono text-xs font-semibold py-2.5 rounded-md transition-colors"
            >
              CANCEL
            </button>
            <button 
              type="submit"
              disabled={status === 'loading'}
              className="flex-1 bg-primary hover:bg-primary-hover text-white font-mono text-xs font-semibold py-2.5 rounded-md transition-colors disabled:opacity-70"
            >
              {status === 'loading' ? 'SENDING...' : 'SEND'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
