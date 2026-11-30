CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ select _user_id is not null and _user_id = auth.uid() and exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;

REVOKE SELECT ON public.products FROM anon, authenticated;
GRANT SELECT (id,name,slug,tagline,description,price,old_price,category_id,image_url,version,file_size,features,featured,active,sort,created_at) ON public.products TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_product_download_urls()
 RETURNS TABLE(id uuid, download_url text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ select p.id, p.download_url from public.products p where public.has_role(auth.uid(), 'admin') $$;
REVOKE EXECUTE ON FUNCTION public.admin_product_download_urls() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_product_download_urls() TO authenticated, service_role;