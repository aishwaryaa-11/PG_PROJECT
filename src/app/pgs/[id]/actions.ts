'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function saveToShortlist(pgId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if already saved
  const { data: existing } = await supabase
    .from('saved_pgs')
    .select('id')
    .eq('pg_id', pgId)
    .eq('user_id', user.id)
    .single()

  if (existing) {
    // Unsave
    await supabase.from('saved_pgs').delete().eq('id', existing.id)
  } else {
    // Save
    await supabase.from('saved_pgs').insert({
      user_id: user.id,
      pg_id: pgId
    })
  }

  revalidatePath(`/pgs/${pgId}`)
}

export async function submitEnquiry(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const pgId = formData.get('pg_id') as string
  const ownerId = formData.get('owner_id') as string
  const message = formData.get('message') as string

  if (!pgId || !ownerId || !message) {
    return { error: 'Missing required fields' }
  }

  const { error } = await supabase.from('enquiries').insert({
    student_id: user.id,
    pg_id: pgId,
    owner_id: ownerId,
    message: message,
    status: 'Pending'
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/pgs/${pgId}`)
  return { success: true }
}

export async function recordView(pgId: string) {
  const supabase = await createClient()
  
  // Try inserting view. RLS allows anyone to insert.
  await supabase.from('listing_views').insert({
    pg_id: pgId
  })
}
