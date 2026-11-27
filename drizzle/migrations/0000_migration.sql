create type public.app_role as enum ('admin','user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

-- first signup becomes admin
create or replace function public.handle_new_user_role() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role='admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_role after insert on auth.users for each row execute function public.handle_new_user_role();

create table public.categories (id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique, icon text, sort int not null default 0, created_at timestamptz not null default now());
create table public.products (id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique, tagline text not null default '', description text not null default '', price numeric not null default 0, old_price numeric, category_id uuid references public.categories(id) on delete set null, image_url text, version text, file_size text, features text[] not null default '{}', download_url text, featured boolean not null default false, active boolean not null default true, sort int not null default 0, created_at timestamptz not null default now());
create index on public.products(category_id);
create table public.banners (id uuid primary key default gen_random_uuid(), title text not null, subtitle text, image_url text, link text, sort int not null default 0, active boolean not null default true, created_at timestamptz not null default now());
create table public.site_settings (id int primary key default 1 check (id=1), site_name text not null default 'CodeVault', announcement text, whatsapp text, bkash_number text, nagad_number text, footer_text text);
create table public.orders (id uuid primary key default gen_random_uuid(), product_id uuid references public.products(id) on delete set null, product_name text not null, amount numeric not null, customer_name text not null, email text not null, phone text not null, payment_method text not null, trx_id text not null, status text not null default 'pending', created_at timestamptz not null default now());
create index on public.orders(product_id);

grant select on public.categories, public.products, public.banners, public.site_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.banners, public.site_settings to authenticated;
grant select, update, delete on public.orders to authenticated;
grant all on public.categories, public.products, public.banners, public.site_settings, public.orders to service_role;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.banners enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders enable row level security;

create policy "public read" on public.categories for select to anon, authenticated using (true);
create policy "admin insert" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()),'admin')));
create policy "admin update" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "admin delete" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()),'admin')));

create policy "public read" on public.products for select to anon, authenticated using (active or (select public.has_role((select auth.uid()),'admin')));
create policy "admin insert" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()),'admin')));
create policy "admin update" on public.products for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "admin delete" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()),'admin')));

create policy "public read" on public.banners for select to anon, authenticated using (active or (select public.has_role((select auth.uid()),'admin')));
create policy "admin insert" on public.banners for insert to authenticated with check ((select public.has_role((select auth.uid()),'admin')));
create policy "admin update" on public.banners for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "admin delete" on public.banners for delete to authenticated using ((select public.has_role((select auth.uid()),'admin')));

create policy "public read" on public.site_settings for select to anon, authenticated using (true);
create policy "admin update" on public.site_settings for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));

create policy "admin read" on public.orders for select to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "admin update" on public.orders for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "admin delete" on public.orders for delete to authenticated using ((select public.has_role((select auth.uid()),'admin')));

insert into public.site_settings(id, site_name, announcement, whatsapp, bkash_number, nagad_number, footer_text) values (1,'CodeVault','সকল প্রোডাক্টে ২০% ছাড়! কুপন: WELCOME20','8801700000000','01700000000','01700000000','© CodeVault — নিরাপদ ডিজিটাল ডাউনলোড');
insert into public.categories(name, slug, icon, sort) values ('সফটওয়্যার','software','💻',1),('স্ক্রিপ্ট','script','⚡',2),('টেমপ্লেট','template','🎨',3),('প্লাগইন','plugin','🧩',4);
insert into public.products(name, slug, tagline, description, price, old_price, category_id, version, file_size, features, featured, sort)
select v.name, v.slug, v.tagline, v.tagline, v.price, v.old_price, c.id, v.version, v.size, v.features, v.featured, v.sort from (values
('Invoice Pro','invoice-pro','ছোট ব্যবসার জন্য ইনভয়েস সফটওয়্যার',990,1490,'software','2.4.1','48 MB',array['PDF ইনভয়েস','কাস্টমার তালিকা','লাইফটাইম আপডেট'],true,1),
('SEO Scraper Script','seo-scraper','Python স্ক্রিপ্ট — কিওয়ার্ড ট্র্যাকিং',590,890,'script','1.8.0','2 MB',array['CSV এক্সপোর্ট','শিডিউল রান','সোর্স কোড সহ'],true,2),
('Admin Dashboard Kit','admin-dashboard','React অ্যাডমিন টেমপ্লেট, ৪০+ পেজ',1290,1990,'template','3.0.0','12 MB',array['ডার্ক মোড','চার্ট ও টেবিল','কমার্শিয়াল লাইসেন্স'],true,3),
('AutoBackup Tool','backup-tool','সার্ভার ও ডাটাবেসের অটো ব্যাকআপ',790,null,'software','1.2.3','20 MB',array['ক্লাউড আপলোড','ইমেইল রিপোর্ট','Windows/Linux'],false,4),
('WP Speed Plugin','wp-speed','WordPress সাইট দ্রুত করার প্লাগইন',490,790,'plugin','4.1.0','1 MB',array['ক্যাশিং','ইমেজ কমপ্রেশন','১ সাইট লাইসেন্স'],false,5),
('Telegram Bot Starter','bot-starter','Node.js টেলিগ্রাম বট বয়লারপ্লেট',390,null,'script','2.0.2','3 MB',array['পেমেন্ট কমান্ড','অ্যাডমিন প্যানেল','ডকুমেন্টেশন'],false,6)
) as v(name,slug,tagline,price,old_price,cat,version,size,features,featured,sort) join public.categories c on c.slug=v.cat;
insert into public.banners(title, subtitle, link, sort) values ('প্রিমিয়াম সফটওয়্যার, সেরা দামে','পেমেন্টের পরই ইনস্ট্যান্ট ডাউনলোড','/shop',1),('নতুন টেমপ্লেট কালেকশন','React, WordPress ও আরও অনেক কিছু','/shop',2);