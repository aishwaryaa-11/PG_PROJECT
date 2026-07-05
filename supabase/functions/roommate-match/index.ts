import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.31.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      })
    }

    // 1. Get current user's profile
    const { data: myProfile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !myProfile || !myProfile.has_roommate_profile) {
      return new Response(JSON.stringify({ error: 'Roommate profile not setup' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    // 2. Fetch potential roommates
    const { data: peers, error: peersError } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .eq('has_roommate_profile', true)
      .neq('id', user.id)

    if (peersError) {
      throw peersError;
    }

    // 3. Compute matching scores
    const scoredPeers = (peers || []).map(peer => {
      let score = 0;
      let totalWeights = 0;
      
      const matchDimensions = { budget: 0, cleanliness: 0, sleep: 0, study: 0 };

      // Budget (30% weight) - Max difference ~ 5000
      const budgetWeight = 30;
      totalWeights += budgetWeight;
      const budgetDiff = Math.abs((myProfile.budget || 10000) - (peer.budget || 10000));
      const budgetScore = Math.max(0, 100 - (budgetDiff / 5000) * 100);
      score += (budgetScore * budgetWeight) / 100;
      matchDimensions.budget = Math.round(budgetScore);

      // Cleanliness (25% weight)
      const cleanlinessWeight = 25;
      totalWeights += cleanlinessWeight;
      let cleanlinessScore = 50; // Default
      if (myProfile.cleanliness === peer.cleanliness || myProfile.cleanliness === 'Any' || peer.cleanliness === 'Any') {
        cleanlinessScore = 100;
      } else if (
        (myProfile.cleanliness === 'Clean Freak' && peer.cleanliness === 'Moderate') ||
        (myProfile.cleanliness === 'Moderate' && peer.cleanliness === 'Clean Freak')
      ) {
        cleanlinessScore = 75;
      } else {
        cleanlinessScore = 20;
      }
      score += (cleanlinessScore * cleanlinessWeight) / 100;
      matchDimensions.cleanliness = Math.round(cleanlinessScore);

      // Sleep Time (25% weight)
      const sleepWeight = 25;
      totalWeights += sleepWeight;
      let sleepScore = 100;
      if (myProfile.sleep_time !== peer.sleep_time) {
        // Very basic time string comparison fallback
        sleepScore = 60;
      }
      score += (sleepScore * sleepWeight) / 100;
      matchDimensions.sleep = Math.round(sleepScore);

      // Study Habits (20% weight)
      const studyWeight = 20;
      totalWeights += studyWeight;
      let studyScore = 100;
      if (myProfile.study_habits !== peer.study_habits && myProfile.study_habits !== 'Any' && peer.study_habits !== 'Any') {
        studyScore = 50;
      }
      score += (studyScore * studyWeight) / 100;
      matchDimensions.study = Math.round(studyScore);

      // Total Score
      const compatibilityScore = Math.round(score);

      return {
        _id: peer.id,
        id: peer.id,
        name: peer.name,
        email: peer.email,
        college: peer.college,
        course: peer.course,
        year: peer.year,
        avatarUrl: peer.avatar_url,
        budget: peer.budget,
        bio: peer.bio,
        foodPreference: peer.food_preference,
        smoking: peer.smoking,
        drinking: peer.drinking,
        sleepTime: peer.sleep_time,
        wakeTime: peer.wake_time,
        studyHabits: peer.study_habits,
        cleanliness: peer.cleanliness,
        compatibilityScore,
        matchDimensions
      };
    });

    // Sort by descending score
    scoredPeers.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

    return new Response(JSON.stringify({ success: true, data: scoredPeers }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
