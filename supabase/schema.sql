-- ============================================
-- Kidz Sphere — Supabase Database Schema
-- ============================================
-- Run this SQL in your Supabase SQL Editor to create all required tables.

-- 1. User Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  age INTEGER CHECK (age >= 2 AND age <= 15),
  avatar_url TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

-- 2. Story History (tracks viewed/generated stories)
CREATE TABLE IF NOT EXISTS story_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  story_title TEXT NOT NULL,
  story_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_story_history_user ON story_history(user_id);
CREATE INDEX idx_story_history_hash ON story_history(story_hash);

-- 3. Image History (tracks generated images)
CREATE TABLE IF NOT EXISTS image_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  image_url TEXT,
  type TEXT CHECK (type IN ('text', 'drawing')) DEFAULT 'text',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_image_history_user ON image_history(user_id);

-- 4. Quiz History (tracks quiz scores)
CREATE TABLE IF NOT EXISTS quiz_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  age_group TEXT NOT NULL,
  score INTEGER DEFAULT 0,
  total INTEGER DEFAULT 0,
  questions JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_quiz_history_user ON quiz_history(user_id);

-- 5. Drawing History
CREATE TABLE IF NOT EXISTS drawing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  drawing_data_url TEXT,
  ai_image_url TEXT,
  ai_guess TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_drawing_history_user ON drawing_history(user_id);

-- 6. Alphabet Progress
CREATE TABLE IF NOT EXISTS alphabet_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  letter CHAR(1) NOT NULL,
  seen_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_alphabet_progress_user ON alphabet_progress(user_id);
CREATE UNIQUE INDEX idx_alphabet_unique ON alphabet_progress(user_id, letter);

-- 7. User Preferences
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_voice TEXT DEFAULT 'default',
  theme TEXT DEFAULT 'light',
  last_activity TEXT,
  age_group TEXT DEFAULT '6-8',
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

-- ============================================
-- Row Level Security (RLS)
-- Users can only access their own data
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE image_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE drawing_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE alphabet_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read/write their own rows
CREATE POLICY "Users can manage own profile" ON profiles
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own stories" ON story_history
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own images" ON image_history
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own quizzes" ON quiz_history
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own drawings" ON drawing_history
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own alphabet progress" ON alphabet_progress
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own preferences" ON user_preferences
  FOR ALL USING (auth.uid() = user_id);

-- Allow service role to bypass RLS (for backend server)
-- The backend uses the service role key, which automatically bypasses RLS.
