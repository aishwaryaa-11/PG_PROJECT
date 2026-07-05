-- Phase 0D: Drop legacy empty tables
DROP TABLE IF EXISTS items CASCADE;
DROP TABLE IF EXISTS pg_reviews CASCADE;

-- Phase 0D: Add missing RLS on comments
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Comments are viewable by everyone."
  ON comments FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert comments."
  ON comments FOR INSERT
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own comments."
  ON comments FOR UPDATE
  USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own comments."
  ON comments FOR DELETE
  USING (auth.uid() = author_id);

-- Phase 0D: Add missing RLS on activity_logs
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can view activity logs."
  ON activity_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "System can insert activity logs."
  ON activity_logs FOR INSERT
  WITH CHECK (auth.uid() = actor_id);
