'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { Database } from '@/types/supabase'

export async function createItem(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const priceStr = formData.get('price') as string
  const category = formData.get('category') as Database['public']['Enums']['item_category']
  const condition = formData.get('condition') as string

  if (!title || !description || !priceStr || !category || !condition) {
    return { error: 'Missing required fields' }
  }

  const price = parseFloat(priceStr)

  let imageUrl = null
  const imageFile = formData.get('image') as File | null
  
  if (imageFile && imageFile.size > 0) {
    const fileExt = imageFile.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('item-images')
      .upload(`${user.id}/${fileName}`, imageFile)
      
    if (!uploadError && uploadData) {
      const { data: publicUrlData } = supabase.storage
        .from('item-images')
        .getPublicUrl(`${user.id}/${fileName}`)
      imageUrl = publicUrlData.publicUrl
    }
  }

  const { error } = await supabase
    .from('marketplace_items')
    .insert({
      title,
      description,
      price,
      category,
      condition,
      status: 'Available',
      seller_id: user.id,
      images: imageUrl ? [imageUrl] : []
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/marketplace')
  return { success: true }
}
