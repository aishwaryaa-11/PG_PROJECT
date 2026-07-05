import { createClient } from '@/utils/supabase/server'
import NavBar from '@/components/NavBar'
import Link from 'next/link'
import { MessageCircle, ArrowRight, MoreVertical } from 'lucide-react'
import LikeButton from './LikeButton'
import CreatePostModal from './CreatePostModal'

export default async function CommunityPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const params = await searchParams
  const categoryFilter = params.category as string | undefined

  let query = supabase
    .from('posts')
    .select(`
      *,
      profiles:author_id (name, avatar_url),
      comments:id (count),
      post_likes:id (count)
    `)
    .order('created_at', { ascending: false })

  if (categoryFilter) {
    query = query.eq('category', categoryFilter)
  }

  const { data: posts } = await query

  // Also fetch the user's likes to pass initial state to the LikeButton
  let userLikes = new Set<string>()
  if (user && posts && posts.length > 0) {
    const postIds = posts.map(p => p.id)
    const { data: likes } = await supabase
      .from('post_likes')
      .select('post_id')
      .eq('user_id', user.id)
      .in('post_id', postIds)
    
    if (likes) {
      userLikes = new Set(likes.map(l => l.post_id))
    }
  }

  const CATEGORIES = ['All', 'Placements', 'Accommodation', 'Notes', 'Internships', 'General']

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      
      <main className="flex-grow w-full max-w-4xl mx-auto px-8 py-10 relative z-10">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-serif text-[2.5rem] font-bold text-ink mb-2">Community Feed</h1>
            <p className="text-text-muted">Ask questions, share notes, and connect.</p>
          </div>
          <CreatePostModal />
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map(cat => {
            const isActive = cat === 'All' ? !categoryFilter : categoryFilter === cat
            const href = cat === 'All' ? '/community' : `/community?category=${cat}`
            return (
              <Link key={cat} href={href} className={`px-4 py-2 rounded-full font-mono text-sm font-semibold transition-colors whitespace-nowrap ${
                isActive 
                  ? 'bg-blush text-ink border border-blush' 
                  : 'bg-white border border-border text-text-muted hover:bg-surface'
              }`}>
                {cat}
              </Link>
            )
          })}
        </div>

        {/* Feed */}
        <div className="space-y-6">
          {!posts || posts.length === 0 ? (
            <div className="bg-white border border-border rounded-2xl p-12 text-center shadow-sm">
              <p className="text-text-muted">No posts found in this category.</p>
            </div>
          ) : (
            posts.map(post => {
              const commentCount = (post.comments as any)[0]?.count || 0
              const likeCount = (post.post_likes as any)[0]?.count || 0
              const isLikedByMe = userLikes.has(post.id)
              
              return (
                <div key={post.id} className="bg-surface/60 border border-primary/10 rounded-2xl p-6 shadow-soft hover:shadow-soft-hover transition-shadow flex flex-col relative overflow-hidden group">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none group-hover:bg-primary/10 transition-colors"></div>
                  
                  <div className="flex justify-between items-center mb-4 relative z-10">
                    <span className="bg-white border border-border text-ink text-xs font-mono font-semibold px-3 py-1 rounded shadow-sm">
                      {post.category}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-text-muted font-mono">
                      <span>{new Date(post.created_at).toLocaleDateString()}</span>
                      <button className="hover:text-ink"><MoreVertical size={16}/></button>
                    </div>
                  </div>
                  
                  <h3 className="font-serif text-[1.5rem] leading-snug font-bold text-ink mb-4 relative z-10">
                    {post.title}
                  </h3>
                  
                  <div className="bg-white border border-border rounded-xl p-4 mb-6 relative z-10">
                    <p className="text-sm text-text-muted leading-relaxed whitespace-pre-wrap">
                      {post.content}
                    </p>
                    {post.image && (
                      <div className="mt-4 rounded-lg overflow-hidden border border-border">
                        <img src={post.image} alt="Attached" className="max-w-full h-auto max-h-64 object-cover" />
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-auto flex justify-between items-center relative z-10 text-text-muted text-sm font-medium">
                    <div className="flex gap-6">
                      <Link href={`/community/${post.id}`} className="flex items-center gap-1.5 hover:text-primary transition-colors font-mono">
                        <MessageCircle size={16} /> {commentCount}
                      </Link>
                      <LikeButton postId={post.id} initialLiked={isLikedByMe} initialCount={likeCount} />
                    </div>
                    <Link href={`/community/${post.id}`} className="text-primary text-xs font-mono font-bold flex items-center gap-1 hover:underline underline-offset-4">
                      JOIN DISCUSSION <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              )
            })
          )}
        </div>

      </main>
    </div>
  )
}
