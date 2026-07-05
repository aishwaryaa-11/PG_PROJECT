-- ==========================================
-- StayMate Database Schema + RLS Policies
-- Run this in your Supabase SQL Editor
-- ==========================================

-- ENUMS (safe - skips if already exists)
DO $$ BEGIN CREATE TYPE user_role AS ENUM ('student', 'owner', 'admin'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE food_pref AS ENUM ('Veg', 'Non-Veg', 'Any'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE smoking_pref AS ENUM ('Smoker', 'Non-Smoker', 'Any'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE drinking_pref AS ENUM ('Regular', 'Occasional', 'Non-Drinker', 'Any'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE sleep_time_pref AS ENUM ('Early Bird (Before 10 PM)', 'Normal (10 PM - 12 AM)', 'Night Owl (After 12 AM)', 'Any'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE wake_time_pref AS ENUM ('Early Bird (Before 7 AM)', 'Normal (7 AM - 9 AM)', 'Late Riser (After 9 AM)', 'Any'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE study_habits_pref AS ENUM ('Silent', 'Needs music', 'Group study', 'Any'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE cleanliness_pref AS ENUM ('Clean Freak', 'Moderate', 'Messy', 'Any'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE report_status AS ENUM ('Pending', 'Reviewed', 'Dismissed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE enquiry_status AS ENUM ('Pending', 'Contacted', 'Closed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE post_category AS ENUM ('Placements', 'Internships', 'Accommodation', 'Notes', 'General'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE item_condition AS ENUM ('New', 'Like New', 'Good', 'Fair'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- PROFILES (Linked to auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name text,
  email text,
  role user_role DEFAULT 'student',
  college text,
  course text,
  year text,
  avatar_url text,
  bio text,
  has_roommate_profile boolean DEFAULT false,
  budget numeric,
  food_preference food_pref,
  smoking smoking_pref,
  drinking drinking_pref,
  sleep_time sleep_time_pref,
  wake_time wake_time_pref,
  study_habits study_habits_pref,
  cleanliness cleanliness_pref,
  created_at timestamptz DEFAULT now()
);

-- Trigger to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ENUMS for PGs
DO $$ BEGIN
  CREATE TYPE pg_sharing_type AS ENUM ('Single', 'Double', 'Triple', 'Multiple');
  CREATE TYPE pg_gender_type AS ENUM ('Boys', 'Girls', 'Unisex');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;


-- PGS (Listings)
CREATE TABLE IF NOT EXISTS pgs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  rent numeric NOT NULL,
  deposit numeric,
  location text,
  city text NOT NULL,
  sharing pg_sharing_type,
  gender pg_gender_type,
  facilities text[],
  images text[],
  verified boolean DEFAULT false,
  approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);


-- LISTING VIEWS (For owner dashboard analytics)
-- NOTE: Named 'listing_views' to avoid conflict with PostgreSQL system view 'pg_views'
CREATE TABLE IF NOT EXISTS listing_views (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  pg_id uuid REFERENCES pgs(id) ON DELETE CASCADE,
  viewer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);


-- REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  pg_id uuid REFERENCES pgs(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  review text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(pg_id, user_id)
);


-- REPORTS
CREATE TABLE IF NOT EXISTS reports (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  pg_id uuid REFERENCES pgs(id) ON DELETE CASCADE,
  reported_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  reason text NOT NULL,
  status report_status DEFAULT 'Pending',
  created_at timestamptz DEFAULT now()
);


-- SAVED PGS
CREATE TABLE IF NOT EXISTS saved_pgs (
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  pg_id uuid REFERENCES pgs(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, pg_id)
);


-- SAVED ROOMMATES
CREATE TABLE IF NOT EXISTS saved_roommates (
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  saved_user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, saved_user_id)
);


-- ENQUIRIES
CREATE TABLE IF NOT EXISTS enquiries (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  pg_id uuid REFERENCES pgs(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  owner_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  message text,
  status enquiry_status DEFAULT 'Pending',
  created_at timestamptz DEFAULT now()
);


-- MESSAGES (Real-time chat)
CREATE TABLE IF NOT EXISTS messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id text NOT NULL,
  sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  message text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS messages_conversation_id_idx ON messages(conversation_id);


-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  content text NOT NULL,
  related_id text,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);


-- POSTS (Community)
CREATE TABLE IF NOT EXISTS posts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  category post_category NOT NULL,
  content text NOT NULL,
  images text[],
  created_at timestamptz DEFAULT now()
);


-- COMMENTS
CREATE TABLE IF NOT EXISTS comments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);


-- POST LIKES
CREATE TABLE IF NOT EXISTS post_likes (
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);


-- MARKETPLACE ITEMS
CREATE TABLE IF NOT EXISTS marketplace_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  price numeric NOT NULL,
  category text,
  condition item_condition,
  images text[],
  sold boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);


-- ACTIVITY LOGS
-- Drop and recreate to ensure correct schema on fresh setup
DROP TABLE IF EXISTS activity_logs CASCADE;
CREATE TABLE activity_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  actor_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  action text NOT NULL,
  target_table text,
  target_id text,
  created_at timestamptz DEFAULT now()
);


-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pgs ENABLE ROW LEVEL SECURITY;
  ALTER TABLE listing_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_pgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_roommates ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- PGs
CREATE POLICY "Approved PGs are viewable by everyone." ON pgs FOR SELECT USING (approved = true OR auth.uid() = owner_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Owners can insert own PGs." ON pgs FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update own PGs." ON pgs FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete own PGs." ON pgs FOR DELETE USING (auth.uid() = owner_id);
CREATE POLICY "Admins can update any PG." ON pgs FOR UPDATE USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Listing Views
CREATE POLICY "Anyone can insert listing_views." ON listing_views FOR INSERT WITH CHECK (true);
CREATE POLICY "Owners can read their own listing_views." ON listing_views FOR SELECT USING (EXISTS (SELECT 1 FROM pgs WHERE pgs.id = listing_views.pg_id AND pgs.owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Reviews
CREATE POLICY "Reviews are viewable by everyone." ON reviews FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert reviews." ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own reviews." ON reviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own reviews." ON reviews FOR DELETE USING (auth.uid() = user_id);

-- Reports
CREATE POLICY "Admins can view all reports." ON reports FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Users can insert reports." ON reports FOR INSERT WITH CHECK (auth.uid() = reported_by);
CREATE POLICY "Admins can update reports." ON reports FOR UPDATE USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Saved PGs
CREATE POLICY "Users can view own saved_pgs." ON saved_pgs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own saved_pgs." ON saved_pgs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own saved_pgs." ON saved_pgs FOR DELETE USING (auth.uid() = user_id);

-- Saved Roommates
CREATE POLICY "Users can view own saved_roommates." ON saved_roommates FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own saved_roommates." ON saved_roommates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own saved_roommates." ON saved_roommates FOR DELETE USING (auth.uid() = user_id);

-- Enquiries
CREATE POLICY "Users can view related enquiries." ON enquiries FOR SELECT USING (auth.uid() = student_id OR auth.uid() = owner_id);
CREATE POLICY "Students can insert enquiries." ON enquiries FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Owners and Students can update enquiries." ON enquiries FOR UPDATE USING (auth.uid() = student_id OR auth.uid() = owner_id);

-- Messages
CREATE POLICY "Users can view own messages." ON messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can insert own messages." ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update messages (read status)." ON messages FOR UPDATE USING (auth.uid() = receiver_id);

-- Notifications
CREATE POLICY "Users can view own notifications." ON notifications FOR SELECT USING (auth.uid() = user_id);

-- Posts
CREATE POLICY "Posts are viewable by everyone." ON posts FOR SELECT USING (true);
CREATE POLICY "Users can insert own posts." ON posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Users can update own posts." ON posts FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Users can delete own posts." ON posts FOR DELETE USING (auth.uid() = author_id);

-- Comments
CREATE POLICY "Comments are viewable by everyone." ON comments FOR SELECT USING (true);
CREATE POLICY "Users can insert own comments." ON comments FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Users can update own comments." ON comments FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Users can delete own comments." ON comments FOR DELETE USING (auth.uid() = author_id);

-- Post Likes
CREATE POLICY "Post likes are viewable by everyone." ON post_likes FOR SELECT USING (true);
CREATE POLICY "Users can insert own likes." ON post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own likes." ON post_likes FOR DELETE USING (auth.uid() = user_id);

-- Marketplace Items
CREATE POLICY "Marketplace items are viewable by everyone." ON marketplace_items FOR SELECT USING (true);
CREATE POLICY "Users can insert own items." ON marketplace_items FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Users can update own items." ON marketplace_items FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Users can delete own items." ON marketplace_items FOR DELETE USING (auth.uid() = seller_id);

-- Activity Logs
CREATE POLICY "Admins can view activity logs." ON activity_logs FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Users can insert own activity logs." ON activity_logs FOR INSERT WITH CHECK (auth.uid() = actor_id);
