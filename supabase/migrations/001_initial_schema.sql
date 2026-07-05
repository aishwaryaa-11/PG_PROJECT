-- Drop existing tables if re-running
DROP TABLE IF EXISTS public.post_likes CASCADE;
DROP TABLE IF EXISTS public.post_comments CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.marketplace_items CASCADE;
DROP TABLE IF EXISTS public.saved_pgs CASCADE;
DROP TABLE IF EXISTS public.enquiries CASCADE;
DROP TABLE IF EXISTS public.pgs CASCADE;
DROP TABLE IF EXISTS public.messages CASCADE;
DROP TABLE IF EXISTS public.activity_logs CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop existing types if re-running
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS food_preference CASCADE;
DROP TYPE IF EXISTS smoking_pref CASCADE;
DROP TYPE IF EXISTS drinking_pref CASCADE;
DROP TYPE IF EXISTS sleep_time_pref CASCADE;
DROP TYPE IF EXISTS wake_time_pref CASCADE;
DROP TYPE IF EXISTS study_habits_pref CASCADE;
DROP TYPE IF EXISTS cleanliness_pref CASCADE;
DROP TYPE IF EXISTS pg_gender CASCADE;
DROP TYPE IF EXISTS pg_sharing CASCADE;
DROP TYPE IF EXISTS enquiry_status CASCADE;
DROP TYPE IF EXISTS item_condition CASCADE;
DROP TYPE IF EXISTS item_category CASCADE;
DROP TYPE IF EXISTS post_category CASCADE;

-- User role
CREATE TYPE user_role AS ENUM ('student', 'owner', 'admin');

-- Roommate preference enums
CREATE TYPE food_preference AS ENUM ('Veg', 'Non-Veg', 'Any');
CREATE TYPE smoking_pref     AS ENUM ('Smoker', 'Non-Smoker', 'Any');
CREATE TYPE drinking_pref    AS ENUM ('Occasional', 'Regular', 'Non-Drinker', 'Any');
CREATE TYPE sleep_time_pref  AS ENUM ('9:00 PM', '10:00 PM', '11:00 PM', '12:00 AM', '1:00 AM', '2:00 AM+');
CREATE TYPE wake_time_pref   AS ENUM ('5:00 AM', '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM+');
CREATE TYPE study_habits_pref AS ENUM ('Silent environment', 'Needs music', 'Group study', 'Any');
CREATE TYPE cleanliness_pref AS ENUM ('Clean Freak', 'Moderate', 'Messy', 'Any');

-- PG enums
CREATE TYPE pg_gender  AS ENUM ('Boys', 'Girls', 'Unisex');
CREATE TYPE pg_sharing AS ENUM ('Single', 'Double', 'Triple', 'Multiple');

-- Enquiry status
CREATE TYPE enquiry_status AS ENUM ('Pending', 'Contacted', 'Closed');

-- Item condition
CREATE TYPE item_condition AS ENUM ('New', 'Like New', 'Excellent', 'Good', 'Fair');
CREATE TYPE item_category  AS ENUM ('Sports / Travel', 'Furniture', 'Books & Notes', 'Electronics', 'Other');

-- Post category
CREATE TYPE post_category AS ENUM ('Placements', 'Accommodation', 'Notes', 'Internships', 'General');

-- Table: profiles
CREATE TABLE public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  role            user_role NOT NULL DEFAULT 'student',
  college         TEXT,
  course          TEXT,
  year            TEXT,
  avatar_url      TEXT DEFAULT '',
  phone           TEXT,

  -- Roommate profile
  has_roommate_profile  BOOLEAN NOT NULL DEFAULT false,
  budget                INTEGER DEFAULT 10000,
  food_preference       food_preference DEFAULT 'Any',
  smoking               smoking_pref DEFAULT 'Non-Smoker',
  drinking              drinking_pref DEFAULT 'Non-Drinker',
  sleep_time            sleep_time_pref DEFAULT '11:00 PM',
  wake_time             wake_time_pref DEFAULT '7:00 AM',
  study_habits          study_habits_pref DEFAULT 'Any',
  cleanliness           cleanliness_pref DEFAULT 'Moderate',
  bio                   TEXT DEFAULT '',

  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Table: pgs
CREATE TABLE public.pgs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  description     TEXT NOT NULL,
  location        TEXT NOT NULL,
  city            TEXT NOT NULL,
  rent            INTEGER NOT NULL,
  gender          pg_gender NOT NULL,
  sharing         pg_sharing NOT NULL,
  photos          TEXT[] DEFAULT '{}',
  rules           TEXT[] DEFAULT '{}',
  amenities       TEXT[] DEFAULT '{}',
  deposit         INTEGER NOT NULL DEFAULT 0,
  notice_period   TEXT,
  rating          NUMERIC(3,2) DEFAULT 0,
  views_count     INTEGER DEFAULT 0,
  saves_count     INTEGER DEFAULT 0,
  reports_count   INTEGER DEFAULT 0,
  is_verified     BOOLEAN DEFAULT false,
  safety_score    INTEGER DEFAULT 85,
  approved        BOOLEAN DEFAULT false,

  -- Facilities
  facilities      JSONB DEFAULT '{
    "ac": false, "wifi": false, "food": false, "cctv": false,
    "laundry": false, "powerBackup": false, "gym": false, "cleaning": false
  }'::jsonb,

  -- Owner contact snapshot
  owner_id        UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  owner_name      TEXT NOT NULL,
  owner_phone     TEXT NOT NULL,
  owner_email     TEXT NOT NULL,

  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Table: pg_reviews
CREATE TABLE public.pg_reviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pg_id       UUID NOT NULL REFERENCES public.pgs(id) ON DELETE CASCADE,
  author_id   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  avatar      TEXT DEFAULT '',
  rating      INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Table: saved_pgs
CREATE TABLE public.saved_pgs (
  user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pg_id      UUID NOT NULL REFERENCES public.pgs(id) ON DELETE CASCADE,
  saved_at   TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, pg_id)
);

-- Table: enquiries
CREATE TABLE public.enquiries (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pg_id       UUID NOT NULL REFERENCES public.pgs(id) ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  owner_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message     TEXT NOT NULL,
  status      enquiry_status NOT NULL DEFAULT 'Pending',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Table: items
CREATE TABLE public.items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  price       INTEGER NOT NULL,
  category    item_category NOT NULL,
  condition   item_condition NOT NULL,
  image       TEXT DEFAULT '',
  seller_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Table: posts
CREATE TABLE public.posts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  author_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category    post_category NOT NULL DEFAULT 'General',
  tags        TEXT[] DEFAULT '{}',
  image       TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Table: post_likes
CREATE TABLE public.post_likes (
  post_id     UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, user_id)
);

-- Table: comments
CREATE TABLE public.comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Table: messages
CREATE TABLE public.messages (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id  TEXT NOT NULL,
  sender_id        UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message          TEXT NOT NULL,
  read             BOOLEAN NOT NULL DEFAULT false,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation_id ON public.messages(conversation_id);

-- Table: activity_logs
CREATE TABLE public.activity_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  details     TEXT NOT NULL,
  ip_address  TEXT DEFAULT '',
  user_agent  TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Helper function for RLS
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- RLS: profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_public" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- RLS: pgs
ALTER TABLE public.pgs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pgs_select_approved" ON public.pgs FOR SELECT USING (approved = true OR owner_id = auth.uid() OR get_my_role() = 'admin');
CREATE POLICY "pgs_insert_own" ON public.pgs FOR INSERT WITH CHECK (auth.uid() = owner_id AND get_my_role() = 'owner');
CREATE POLICY "pgs_update_own" ON public.pgs FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "pgs_approve_admin" ON public.pgs FOR UPDATE USING (get_my_role() = 'admin');
CREATE POLICY "pgs_delete" ON public.pgs FOR DELETE USING (auth.uid() = owner_id OR get_my_role() = 'admin');

-- RLS: pg_reviews
ALTER TABLE public.pg_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pg_reviews_select_all" ON public.pg_reviews FOR SELECT USING (true);
CREATE POLICY "pg_reviews_insert_auth" ON public.pg_reviews FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "pg_reviews_delete_own" ON public.pg_reviews FOR DELETE USING (auth.uid() = author_id OR get_my_role() = 'admin');

-- RLS: saved_pgs
ALTER TABLE public.saved_pgs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "saved_pgs_select_own" ON public.saved_pgs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "saved_pgs_insert_own" ON public.saved_pgs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "saved_pgs_delete_own" ON public.saved_pgs FOR DELETE USING (auth.uid() = user_id);

-- RLS: enquiries
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "enquiries_select" ON public.enquiries FOR SELECT USING (auth.uid() = student_id OR auth.uid() = owner_id OR get_my_role() = 'admin');
CREATE POLICY "enquiries_insert" ON public.enquiries FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "enquiries_update_owner" ON public.enquiries FOR UPDATE USING (auth.uid() = owner_id);

-- RLS: items
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "items_select_all" ON public.items FOR SELECT USING (true);
CREATE POLICY "items_insert_own" ON public.items FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "items_update_own" ON public.items FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "items_delete_own" ON public.items FOR DELETE USING (auth.uid() = seller_id OR get_my_role() = 'admin');

-- RLS: posts, post_likes, comments
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "posts_select_all" ON public.posts FOR SELECT USING (true);
CREATE POLICY "posts_insert_auth" ON public.posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "posts_update_own" ON public.posts FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "posts_delete_own" ON public.posts FOR DELETE USING (auth.uid() = author_id OR get_my_role() = 'admin');

CREATE POLICY "post_likes_all" ON public.post_likes FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "comments_select_all" ON public.comments FOR SELECT USING (true);
CREATE POLICY "comments_insert_auth" ON public.comments FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "comments_delete_own" ON public.comments FOR DELETE USING (auth.uid() = author_id OR get_my_role() = 'admin');

-- RLS: messages
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messages_select_participants" ON public.messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "messages_insert_sender" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "messages_update_read" ON public.messages FOR UPDATE USING (auth.uid() = receiver_id);

-- RLS: activity_logs
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activity_logs_admin" ON public.activity_logs FOR SELECT USING (get_my_role() = 'admin');
