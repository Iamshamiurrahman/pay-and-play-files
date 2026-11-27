DROP POLICY IF EXISTS "public read" ON public.site_settings;
CREATE POLICY "public read" ON public.site_settings FOR SELECT TO anon, authenticated USING (id = 1);