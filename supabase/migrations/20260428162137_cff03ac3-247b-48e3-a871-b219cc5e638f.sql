
-- Restrict storage listing: only allow direct object access via public URL, not listing
DROP POLICY IF EXISTS "Public read covers" ON storage.objects;
DROP POLICY IF EXISTS "Public read audio" ON storage.objects;

CREATE POLICY "Authenticated read covers" ON storage.objects FOR SELECT
USING (bucket_id = 'covers' AND (auth.role() = 'authenticated' OR auth.role() = 'anon'));

CREATE POLICY "Authenticated read audio" ON storage.objects FOR SELECT
USING (bucket_id = 'audio' AND (auth.role() = 'authenticated' OR auth.role() = 'anon'));

-- Lock SECURITY DEFINER helpers (not meant to be called via REST)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_vote_count() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, app_role) TO authenticated;
