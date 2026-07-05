import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import NavBar from '@/components/NavBar'
import Link from 'next/link'
import { ArrowLeft, User } from 'lucide-react'
import CommentForm from './CommentForm'
import LikeButton from '../LikeButton'

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: postId } = await params;
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      profiles:author_id (name, avatar_url),
      post_likes:id (count)
    `)
    .eq('id', postId)
    .single()

  if (!post) {
    notFound()
  }

  const { data: comments } = await supabase
    .from('comments')
    .select(`
      *,
      profiles:author_id (name, avatar_url)
    `)
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  let isLikedByMe = false
  if (user) {
    const { data: like } = await supabase
      .from('post_likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .single()
    isLikedByMe = !!like
  }

  const likeCount = (post.post_likes as any)[0]?.count || 0
  const authorProfile = Array.isArray(post.profiles) ? post.profiles[0] : post.profiles

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      
      <main className="flex-grow w-full max-w-3xl mx-auto px-8 py-10 relative z-10">
        
        <Link href="/community" className="inline-flex items-center gap-2 text-sm font-mono font-semibold text-text-muted hover:text-ink mb-8 transition-colors">
          <ArrowLeft size={16} /> BACK TO FEED
        </Link>

        <div className="bg-white border border-border rounded-3xl p-8 shadow-soft">
          
          {/* Post Header */}
          <div className="flex items-center justify-between mb-6">
            <span className="bg-blush text-ink text-xs font-mono font-semibold px-3 py-1 rounded shadow-sm">
              {post.category}
            </span>
            <span className="text-sm font-mono text-text-muted">
              {new Date(post.created_at).toLocaleDateString()}
            </span>
          </div>

          <h1 className="font-serif text-3xl font-bold text-ink mb-6">
            {post.title}
          </h1>

          <div className="flex items-center gap-3 mb-8 pb-8 border-b border-border">
            {authorProfile?.avatar_url ? (
              <img src={authorProfile.avatar_url} alt="Author" className="w-10 h-10 rounded-full object-cover border border-border" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted"><User size={20}/></div>
            )}
            <div>
              <div className="font-semibold text-ink text-sm">{authorProfile?.name || 'Anonymous Student'}</div>
              <div className="text-xs text-text-muted">StayMate Member</div>
            </div>
          </div>

          {/* Post Body */}
          <div className="prose prose-sm sm:prose max-w-none text-ink mb-8 whitespace-pre-wrap leading-relaxed">
            {post.content}
          </div>
          
          {post.image && (
            <div className="mb-8 rounded-xl overflow-hidden border border-border">
              <img src={post.image} alt="Attached to post" className="w-full h-auto" />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-4">
             <LikeButton postId={post.id} initialLiked={isLikedByMe} initialCount={likeCount} />
          </div>

          {/* Comments Section */}
          <div className="mt-12 pt-8 border-t border-border">
            <h2 className="font-serif text-2xl font-bold text-ink mb-8">Comments ({comments?.length || 0})</h2>
            
            <div className="space-y-6">
              {comments && comments.length > 0 ? (
                comments.map(comment => {
                  const commentAuthor = Array.isArray(comment.profiles) ? comment.profiles[0] : comment.profiles
                  return (
                    <div key={comment.id} className="flex gap-4">
                      {commentAuthor?.avatar_url ? (
                        <img src={commentAuthor.avatar_url} alt="Author" className="w-8 h-8 rounded-full object-cover border border-border flex-shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted flex-shrink-0"><User size={16}/></div>
                      )}
                      <div className="bg-surface rounded-xl p-4 flex-1 border border-border">
                        <div className="flex justify-between items-baseline mb-2">
                          <span className="font-semibold text-ink text-sm">{commentAuthor?.name || 'Student'}</span>
                          <span className="text-xs font-mono text-text-muted">{new Date(comment.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-text-muted leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    </div>
                  )
                })
              ) : (
                <p className="text-text-muted text-sm text-center py-8">No comments yet.</p>
              )}
            </div>

            {user && (
              <CommentForm postId={post.id} />
            )}
          </div>
          
        </div>

      </main>
    </div>
  )
}
