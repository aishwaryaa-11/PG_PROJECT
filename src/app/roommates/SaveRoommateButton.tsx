'use client'

import { useTransition } from 'react'
import { Heart } from 'lucide-react'
import { saveRoommate } from './actions'

export default function SaveRoommateButton({ roommateId, initialSaved }: { roommateId: string, initialSaved: boolean }) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      onClick={() => startTransition(() => saveRoommate(roommateId))}
      disabled={isPending}
      className={`p-2.5 rounded-lg border transition-colors flex items-center justify-center
        ${initialSaved 
          ? 'border-primary bg-primary/5 text-primary hover:bg-primary/10' 
          : 'border-border bg-white text-text-muted hover:bg-surface hover:text-primary hover:border-primary/20'
        } ${isPending ? 'opacity-50' : ''}`}
    >
      <Heart size={20} className={initialSaved ? 'fill-primary' : ''} />
    </button>
  )
}
