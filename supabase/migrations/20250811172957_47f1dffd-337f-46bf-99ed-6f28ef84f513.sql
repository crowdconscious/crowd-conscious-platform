-- Fix linter: enable RLS on manifest_metrics and add policies
alter table public.manifest_metrics enable row level security;

-- Allow public read
create policy "Public can view manifest metrics"
  on public.manifest_metrics for select
  using (true);

-- Optional: only admins can modify (no policy means blocked, but add explicit one)
create policy "Admins manage manifest metrics"
  on public.manifest_metrics for all
  using (has_role(auth.uid(),'admin'::user_role))
  with check (has_role(auth.uid(),'admin'::user_role));