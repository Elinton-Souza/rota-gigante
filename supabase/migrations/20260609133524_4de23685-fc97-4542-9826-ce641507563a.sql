
-- 1) Realtime: restrict topic subscriptions to conversation participants
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participants can subscribe to their chat channels" ON realtime.messages;
CREATE POLICY "Participants can subscribe to their chat channels"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  -- Topic format: "chat-<conversation_id>"
  CASE
    WHEN realtime.topic() LIKE 'chat-%' THEN EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id::text = substring(realtime.topic() from 6)
        AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
    )
    ELSE true
  END
);

-- 2) feed_posts: prevent owners from tampering with likes_count
DROP POLICY IF EXISTS "Users can update own posts" ON public.feed_posts;
CREATE POLICY "Users can update own posts"
ON public.feed_posts
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

REVOKE UPDATE (likes_count) ON public.feed_posts FROM authenticated, anon, PUBLIC;
GRANT UPDATE (likes_count) ON public.feed_posts TO service_role;

-- 3) user_achievements: remove user-writable policies; only server-side writes
DROP POLICY IF EXISTS "Users can insert own achievements" ON public.user_achievements;
DROP POLICY IF EXISTS "Users can update own achievements" ON public.user_achievements;
REVOKE INSERT, UPDATE, DELETE ON public.user_achievements FROM authenticated, anon, PUBLIC;
GRANT ALL ON public.user_achievements TO service_role;

-- 4) Lock down SECURITY DEFINER functions

-- Trigger-only functions: revoke direct EXECUTE from clients
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_feed_likes_count() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_conversation_last_message() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.process_alert_vote() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cleanup_old_api_usage() FROM PUBLIC, anon, authenticated;

-- Rate limit: only edge functions (which run as authenticated via user JWT) need it; revoke from anon
REVOKE ALL ON FUNCTION public.check_rate_limit(uuid, text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(uuid, text, integer, integer) TO authenticated, service_role;

-- find_or_create_conversation: only authenticated users
REVOKE ALL ON FUNCTION public.find_or_create_conversation(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.find_or_create_conversation(uuid) TO authenticated, service_role;
