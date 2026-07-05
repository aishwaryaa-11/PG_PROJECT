'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { Database } from '@/types/supabase'

export async function createPost(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const category = formData.get('category') as Database['public']['Enums']['post_category']

  if (!title || !content || !category) {
    return { error: 'Missing required fields' }
  }

  // Handle optional image upload if present
  let imageUrl = null
  const imageFile = formData.get('image') as File | null
  
  if (imageFile && imageFile.size > 0) {
    const fileExt = imageFile.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('post-images')
      .upload(`${user.id}/${fileName}`, imageFile)
      
    if (!uploadError && uploadData) {
      const { data: publicUrlData } = supabase.storage
        .from('post-images')
        .getPublicUrl(`${user.id}/${fileName}`)
      imageUrl = publicUrlData.publicUrl
    }
  }

  const { error } = await supabase
    .from('posts')
    .insert({
      title,
      content,
      category,
      author_id: user.id,
      image: imageUrl
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/community')
  return { success: true }
}

export async function toggleLike(postId: string, isLiked: boolean) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return

  if (isLiked) {
    await supabase
      .from('post_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', user.id)
  } else {
    await supabase
      .from('post_likes')
      .insert({
        post_id: postId,
        user_id: user.id
      })
  }
  
  revalidatePath('/community')
  revalidatePath(`/community/${postId}`)
}

export async function addComment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const postId = formData.get('post_id') as string
  const content = formData.get('content') as string

  if (!postId || !content) {
    return { error: 'Missing content' }
  }

  const { error } = await supabase
    .from('comments')
    .insert({
      post_id: postId,
      author_id: user.id,
      content
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/community/${postId}`)
  return { success: true }
}
