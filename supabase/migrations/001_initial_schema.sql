-- TUS Poker 初期スキーマ
-- Supabase SQL Editor で実行してください

-- メンバー情報（Supabase Authと連携）
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- チップ残高
CREATE TABLE IF NOT EXISTS chip_balances (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  balance INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- チップ取引履歴
CREATE TABLE IF NOT EXISTS chip_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('game', 'admin_add', 'admin_remove')),
  description TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 活動予定/報告
CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  date DATE NOT NULL,
  location TEXT,
  description TEXT,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- お知らせ
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  author_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- お知らせコメント
CREATE TABLE IF NOT EXISTS announcement_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  announcement_id UUID REFERENCES announcements(id) ON DELETE CASCADE,
  author_id UUID REFERENCES profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_chip_transactions_user_id ON chip_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_chip_transactions_created_at ON chip_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_date ON activities(date);
CREATE INDEX IF NOT EXISTS idx_activities_status ON activities(status);
CREATE INDEX IF NOT EXISTS idx_announcements_created_at ON announcements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_announcement_comments_announcement_id ON announcement_comments(announcement_id);

-- Row Level Security (RLS) を有効化
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chip_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE chip_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcement_comments ENABLE ROW LEVEL SECURITY;

-- RLS ポリシー: profiles
CREATE POLICY "プロフィールは誰でも閲覧可能" ON profiles FOR SELECT USING (true);
CREATE POLICY "自分のプロフィールのみ更新可能" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "自分のプロフィールのみ作成可能" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS ポリシー: chip_balances
CREATE POLICY "チップ残高は誰でも閲覧可能" ON chip_balances FOR SELECT USING (true);
CREATE POLICY "自分のチップ残高のみ作成可能" ON chip_balances FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "管理者のみチップ残高を更新可能" ON chip_balances FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- RLS ポリシー: chip_transactions
CREATE POLICY "チップ取引は自分のもののみ閲覧可能" ON chip_transactions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "管理者のみチップ取引を作成可能" ON chip_transactions FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- RLS ポリシー: activities
CREATE POLICY "活動は誰でも閲覧可能" ON activities FOR SELECT USING (true);
CREATE POLICY "ログインユーザーは活動を作成可能" ON activities FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "作成者のみ活動を更新可能" ON activities FOR UPDATE USING (created_by = auth.uid());

-- RLS ポリシー: announcements
CREATE POLICY "お知らせは誰でも閲覧可能" ON announcements FOR SELECT USING (true);
CREATE POLICY "ログインユーザーはお知らせを作成可能" ON announcements FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "作成者のみお知らせを更新可能" ON announcements FOR UPDATE USING (author_id = auth.uid());

-- RLS ポリシー: announcement_comments
CREATE POLICY "コメントは誰でも閲覧可能" ON announcement_comments FOR SELECT USING (true);
CREATE POLICY "ログインユーザーはコメントを作成可能" ON announcement_comments FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "作成者のみコメントを削除可能" ON announcement_comments FOR DELETE USING (author_id = auth.uid());

-- ユーザー作成時に自動でプロフィールを作成するトリガー
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, COALESCE(new.raw_user_meta_data->>'display_name', 'ユーザー'));

  INSERT INTO public.chip_balances (user_id, balance)
  VALUES (new.id, 0);

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- トリガーの作成（既存の場合はスキップ）
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
