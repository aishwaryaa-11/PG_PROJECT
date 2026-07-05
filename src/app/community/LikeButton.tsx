'use client'

import { useTransition, useState } from 'react'
import { toggleLike } from './actions'
import { ArrowUp } from 'lucide-react'

export default function LikeButton({ postId, initialLiked, initialCount }: { postId: string, initialLiked: boolean, initialCount: number }) {
  const [isPending, startTransition] = useTransition()
  
  // Optimistic UI state
  const [optimisticLiked, setOptimisticLiked] = useState(initialLiked)
  const [optimisticCount, setOptimisticCount] = useState(initialCount)

  const handleToggle = () => {
    // Optimistic update
    setOptimisticLiked(!optimisticLiked)
    setOptimisticCount(prev => optimisticLiked ? prev - 1 : prev + 1)
    
    startTransition(() => {
      toggleLike(postId, optimisticLiked)
    })
  }

  return (
    <button 
      onClick={handleToggle}
      disabled={isPending}
      className={`flex items-center gap-1.5 transition-colors font-mono text-sm ${
        optimisticLiked ? 'text-primary' : 'text-text-muted hover:text-primary'
      } ${isPending ? 'opacity-70' : ''}`}
    >
      <ArrowUp size={16} className={optimisticLiked ? 'fill-primary' : ''} /> {optimisticCount}
    </button>
  )
}
