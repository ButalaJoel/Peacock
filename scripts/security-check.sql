-- READ-ONLY security check. Paste into Supabase → SQL Editor → Run. Changes nothing.
-- Send Claude the three result tables (screenshots are fine).

-- 1. Every table in the public schema: is row-level security on?
select c.relname as "table",
       c.relrowsecurity as "RLS on",
       c.relforcerowsecurity as "RLS forced"
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by c.relrowsecurity, c.relname;

-- 2. What visitors who are NOT logged in (anon) may do, table by table.
--    Expected: INSERT only on the public forms (quote_requests, enquiries, feedback, subscribers,
--    applications, dealer_applications, professional_requests, scans); SELECT only on published
--    content (awards, projects, news_items, reviews, media). Anything else needs a look.
select tablename as "table", policyname as "rule", cmd as "action", roles, qual as "who can see rows", with_check as "what may be written"
from pg_policies
where schemaname = 'public' and ('anon' = any(roles) or 'public' = any(roles))
order by tablename, cmd;

-- 3. Database functions anyone can call (the dashboard's rpc functions should check the caller is staff).
select p.proname as "function",
       p.prosecdef as "runs with owner rights",
       has_function_privilege('anon', p.oid, 'execute') as "anon can call"
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
order by 3 desc, 1;
