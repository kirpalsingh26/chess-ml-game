-- CHECKMATE Database Schema
-- Supabase PostgreSQL Migration

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  avatar_url TEXT,
  rating INTEGER DEFAULT 1200 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. GAMES TABLE
CREATE TABLE IF NOT EXISTS public.games (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  opponent_type TEXT NOT NULL CHECK (opponent_type IN ('stockfish', 'human', 'coach')),
  opponent_name TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  player_color TEXT NOT NULL CHECK (player_color IN ('w', 'b')),
  result TEXT NOT NULL CHECK (result IN ('win', 'loss', 'draw')),
  time_control TEXT DEFAULT '10m' NOT NULL,
  pgn TEXT NOT NULL,
  final_fen TEXT NOT NULL,
  duration_seconds INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. GAME ANALYSIS TABLE
CREATE TABLE IF NOT EXISTS public.game_analysis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  game_id UUID REFERENCES public.games(id) ON DELETE CASCADE NOT NULL UNIQUE,
  white_accuracy NUMERIC(5, 2) NOT NULL,
  black_accuracy NUMERIC(5, 2) NOT NULL,
  average_centipawn_loss NUMERIC(6, 2) NOT NULL,
  blunders INTEGER DEFAULT 0 NOT NULL,
  mistakes INTEGER DEFAULT 0 NOT NULL,
  inaccuracies INTEGER DEFAULT 0 NOT NULL,
  analysis_data JSONB DEFAULT '[]'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. PLAYER STATISTICS TABLE
CREATE TABLE IF NOT EXISTS public.player_statistics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  total_games INTEGER DEFAULT 0 NOT NULL,
  wins INTEGER DEFAULT 0 NOT NULL,
  losses INTEGER DEFAULT 0 NOT NULL,
  draws INTEGER DEFAULT 0 NOT NULL,
  current_streak INTEGER DEFAULT 0 NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. COACH CONVERSATIONS TABLE
CREATE TABLE IF NOT EXISTS public.coach_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  game_id UUID REFERENCES public.games(id) ON DELETE SET NULL,
  messages JSONB DEFAULT '[]'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_games_user_id ON public.games(user_id);
CREATE INDEX IF NOT EXISTS idx_games_created_at ON public.games(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_games_result ON public.games(result);
CREATE INDEX IF NOT EXISTS idx_game_analysis_game_id ON public.game_analysis(game_id);
CREATE INDEX IF NOT EXISTS idx_coach_conversations_user_id ON public.coach_conversations(user_id);

-- ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coach_conversations ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES FOR PROFILES
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- RLS POLICIES FOR GAMES
CREATE POLICY "Users can view their own games"
  ON public.games FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own games"
  ON public.games FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own games"
  ON public.games FOR DELETE
  USING (auth.uid() = user_id);

-- RLS POLICIES FOR GAME ANALYSIS
CREATE POLICY "Users can view analysis for their games"
  ON public.game_analysis FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.games
      WHERE public.games.id = public.game_analysis.game_id
      AND public.games.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert analysis for their games"
  ON public.game_analysis FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.games
      WHERE public.games.id = public.game_analysis.game_id
      AND public.games.user_id = auth.uid()
    )
  );

-- RLS POLICIES FOR PLAYER STATISTICS
CREATE POLICY "Users can view their own statistics"
  ON public.player_statistics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert/update their own statistics"
  ON public.player_statistics FOR ALL
  USING (auth.uid() = user_id);

-- RLS POLICIES FOR COACH CONVERSATIONS
CREATE POLICY "Users can view their own coaching chats"
  ON public.coach_conversations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own coaching chats"
  ON public.coach_conversations FOR ALL
  USING (auth.uid() = user_id);

-- AUTOMATIC PROFILE & STATS TRIGGER ON AUTH SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url, rating)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    1200
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.player_statistics (user_id, total_games, wins, losses, draws, current_streak)
  VALUES (NEW.id, 0, 0, 0, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ATOMIC STATS UPDATE TRIGGER ON GAME INSERT
CREATE OR REPLACE FUNCTION public.handle_game_recorded()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.player_statistics (user_id, total_games, wins, losses, draws, current_streak)
  VALUES (
    NEW.user_id,
    1,
    CASE WHEN NEW.result = 'win' THEN 1 ELSE 0 END,
    CASE WHEN NEW.result = 'loss' THEN 1 ELSE 0 END,
    CASE WHEN NEW.result = 'draw' THEN 1 ELSE 0 END,
    CASE WHEN NEW.result = 'win' THEN 1 ELSE 0 END
  )
  ON CONFLICT (user_id) DO UPDATE SET
    total_games = public.player_statistics.total_games + 1,
    wins = public.player_statistics.wins + CASE WHEN NEW.result = 'win' THEN 1 ELSE 0 END,
    losses = public.player_statistics.losses + CASE WHEN NEW.result = 'loss' THEN 1 ELSE 0 END,
    draws = public.player_statistics.draws + CASE WHEN NEW.result = 'draw' THEN 1 ELSE 0 END,
    current_streak = CASE
      WHEN NEW.result = 'win' THEN public.player_statistics.current_streak + 1
      WHEN NEW.result = 'loss' THEN 0
      ELSE public.player_statistics.current_streak
    END,
    updated_at = TIMEZONE('utc'::text, NOW());

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_game_created ON public.games;
CREATE TRIGGER on_game_created
  AFTER INSERT ON public.games
  FOR EACH ROW EXECUTE FUNCTION public.handle_game_recorded();
