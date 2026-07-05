'use client'

import { useState } from 'react'
import { createItem } from './actions'

const CATEGORIES = ['Electronics', 'Furniture', 'Books', 'Vehicles', 'Other']
const CONDITIONS = ['Like New', 'Good', 'Fair']

export default function CreateItemModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function action(formData: FormData) {
    setStatus('loading')
    const res = await createItem(formData)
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
        SELL AN ITEM
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="font-serif text-xl font-bold text-ink">List an Item</h2>
          <button onClick={() => setIsOpen(false)} className="text-text-muted hover:text-ink text-2xl leading-none">&times;</button>
        </div>
        
        <form action={action} className="p-6 space-y-4">
          
          <div>
            <label className="block text-sm font-semibold text-ink mb-1">Title</label>
            <input type="text" name="title" required placeholder="E.g. Study Table, Mini Fridge" className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-ink mb-1">Price (₹)</label>
              <input type="number" name="price" required placeholder="E.g. 1500" className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink mb-1">Category</label>
              <select name="category" required className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary">
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-1">Condition</label>
            <select name="condition" required className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary">
              {CONDITIONS.map(cond => <option key={cond} value={cond}>{cond}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-1">Description</label>
            <textarea name="description" required rows={3} placeholder="Describe the item..." className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"></textarea>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-ink mb-1">Upload Photo (Optional)</label>
            <input type="file" name="image" accept="image/*" className="w-full text-sm text-text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
          </div>

          {status === 'error' && <p className="text-crimson text-xs">{errorMsg}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setIsOpen(false)} className="flex-1 bg-surface hover:bg-surface-hover text-ink font-mono text-sm font-semibold py-2.5 rounded-lg transition-colors border border-border">CANCEL</button>
            <button type="submit" disabled={status === 'loading'} className="flex-1 bg-primary hover:bg-primary-hover text-white font-mono text-sm font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-70">
              {status === 'loading' ? 'LISTING...' : 'LIST ITEM'}
            </button>
          </div>
          
        </form>
      </div>
    </div>
  )
}
