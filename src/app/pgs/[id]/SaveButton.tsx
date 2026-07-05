'use client'

import { useTransition } from 'react'
import { Heart } from 'lucide-react'
import { saveToShortlist } from './actions'

export default function SaveButton({ pgId, initialSaved }: { pgId: string, initialSaved: boolean }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      onClick={() => startTransition(() => saveToShortlist(pgId))}
      disabled={isPending}
      className={`p-3.5 rounded-lg border transition-colors flex items-center justify-center
        ${initialSaved 
          ? 'border-primary bg-primary/5 text-primary hover:bg-primary/10' 
          : 'border-border bg-white text-text-muted hover:bg-surface hover:text-primary hover:border-primary/20'
        } ${isPending ? 'opacity-50' : ''}`}
    >
      <Heart size={20} className={initialSaved ? 'fill-primary' : ''} />
    </button>
  )
}
