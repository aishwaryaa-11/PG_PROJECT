'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function parseWithAI(freeText: string) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return { error: 'GROQ_API_KEY is not set on the server.' }
  }

  const prompt = `
Extract the roommate preferences from the following text and output ONLY valid JSON matching this schema:
{
  "food_preference": "Veg" | "Non-Veg" | "Any",
  "smoking": "Smoker" | "Non-Smoker" | "Any",
  "drinking": "Occasional" | "Regular" | "Non-Drinker" | "Any",
  "sleep_time": "9:00 PM" | "10:00 PM" | "11:00 PM" | "12:00 AM" | "1:00 AM" | "2:00 AM+",
  "wake_time": "5:00 AM" | "6:00 AM" | "7:00 AM" | "8:00 AM" | "9:00 AM" | "10:00 AM+",
  "study_habits": "Silent environment" | "Needs music" | "Group study" | "Any",
  "cleanliness": "Clean Freak" | "Moderate" | "Messy" | "Any"
}
If a preference is not explicitly mentioned, use the most reasonable default or "Any" / null where applicable, but it MUST be from the allowed enum strings exactly. Output ONLY JSON, no markdown formatting or other text.

Text:
"${freeText}"
`

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' }
      })
    })

    const data = await response.json()
    if (data.error) {
      return { error: data.error.message }
    }
    
    return { data: JSON.parse(data.choices[0].message.content) }
  } catch (err: any) {
    return { error: err.message || 'Failed to parse' }
  }
}

export async function savePreferences(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const updates = {
    food_preference: formData.get('food_preference') || 'Any',
    smoking: formData.get('smoking') || 'Any',
    drinking: formData.get('drinking') || 'Any',
    sleep_time: formData.get('sleep_time') || '11:00 PM',
    wake_time: formData.get('wake_time') || '8:00 AM',
    study_habits: formData.get('study_habits') || 'Any',
    cleanliness: formData.get('cleanliness') || 'Any',
    has_roommate_profile: true
  }

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/roommates')
  return { success: true }
}

export async function saveRoommate(roommateId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: existing } = await supabase
    .from('saved_roommates')
    .select('id')
    .eq('user_id', user.id)
    .eq('saved_user_id', roommateId)
    .single()

  if (existing) {
    await supabase.from('saved_roommates').delete().eq('id', existing.id)
  } else {
    await supabase.from('saved_roommates').insert({
      user_id: user.id,
      saved_user_id: roommateId
    })
  }

  revalidatePath('/roommates')
}
