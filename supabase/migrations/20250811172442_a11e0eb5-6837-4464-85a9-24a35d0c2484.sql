-- Retry migration with PostgreSQL-compatible statements

-- 1) Buckets for certification assets
insert into storage.buckets (id, name, public)
values
  ('certification-media', 'certification-media', true),
  ('certification-documents', 'certification-documents', false)
on conflict (id) do nothing;

-- 1.a) Storage policies
-- Public read for logos and media
create policy "Public read: certification-media & logos"
  on storage.objects for select
  using ( bucket_id in ('certification-media','certification-logos') );

-- Collaborators/admins can upload/update/delete to certification-media and certification-logos under cert folder
create policy "Collaborators manage media uploads"
  on storage.objects for insert
  with check (
    bucket_id in ('certification-media','certification-logos') and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  );

create policy "Collaborators update media"
  on storage.objects for update
  using (
    bucket_id in ('certification-media','certification-logos') and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  )
  with check (
    bucket_id in ('certification-media','certification-logos') and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  );

create policy "Collaborators delete media"
  on storage.objects for delete
  using (
    bucket_id in ('certification-media','certification-logos') and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  );

-- Documents: private, collaborators/admins only
create policy "Docs read: collaborators only"
  on storage.objects for select
  using (
    bucket_id = 'certification-documents' and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  );

create policy "Docs write: collaborators only"
  on storage.objects for insert
  with check (
    bucket_id = 'certification-documents' and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  );

create policy "Docs update: collaborators only"
  on storage.objects for update
  using (
    bucket_id = 'certification-documents' and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  )
  with check (
    bucket_id = 'certification-documents' and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  );

create policy "Docs delete: collaborators only"
  on storage.objects for delete
  using (
    bucket_id = 'certification-documents' and
    (
      has_role(auth.uid(), 'admin'::user_role) or
      is_cert_collaborator_or_creator(auth.uid(), (storage.foldername(name))[1]::uuid)
    )
  );

-- 2) Metrics model
create type if not exists public.manifest_metric as enum (
  'water',
  'air',
  'cities',
  'fair_trade',
  'circular_economy'
);

create table if not exists public.manifest_metrics (
  key public.manifest_metric primary key,
  label text not null,
  description text not null
);

insert into public.manifest_metrics (key, label, description) values
  ('water','Conscious handling of water resources','Responsible water sourcing, conservation and wastewater practices.'),
  ('air','Conscious handling of emissions & clean air','Reducing emissions and improving air quality.'),
  ('cities','Inclusive, resilient & safe cities','Community well-being, accessibility and resilience.'),
  ('fair_trade','Fair trade practices','Ethical sourcing and fair treatment across the supply chain.'),
  ('circular_economy','Circular economy & zero waste practices','Waste reduction, reuse, recycling and circular design.')
on conflict (key) do nothing;

-- Link selected metrics per certification and track current progress
create table if not exists public.certification_metrics (
  id uuid primary key default gen_random_uuid(),
  certification_id uuid not null references public.certifications(id) on delete cascade,
  metric_key public.manifest_metric not null,
  progress_percent integer not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (certification_id, metric_key)
);

alter table public.certification_metrics enable row level security;

create policy "View metrics for published certs or collaborators"
  on public.certification_metrics for select
  using (
    has_role(auth.uid(),'admin'::user_role) or
    is_cert_collaborator_or_creator(auth.uid(), certification_id) or
    exists (select 1 from public.certifications c where c.id = certification_id and c.is_published = true)
  );

create policy "Collaborators manage metrics"
  on public.certification_metrics for all
  using (
    has_role(auth.uid(),'admin'::user_role) or is_cert_collaborator_or_creator(auth.uid(), certification_id)
  )
  with check (
    has_role(auth.uid(),'admin'::user_role) or is_cert_collaborator_or_creator(auth.uid(), certification_id)
  );

-- trigger to update updated_at
-- drop first to avoid duplicates
drop trigger if exists trg_update_cert_metrics_updated_at on public.certification_metrics;
create trigger trg_update_cert_metrics_updated_at
before update on public.certification_metrics
for each row execute function public.update_updated_at_column();

-- Media linked to certifications (images/videos/logo/documents/evidence)
create type if not exists public.cert_media_type as enum ('logo','image','video','document','evidence');

create table if not exists public.certification_media (
  id uuid primary key default gen_random_uuid(),
  certification_id uuid not null references public.certifications(id) on delete cascade,
  media_type public.cert_media_type not null,
  storage_bucket text not null,
  path text not null,
  url text not null,
  metric_key public.manifest_metric,
  uploaded_by uuid references auth.users(id),
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.certification_media enable row level security;

create policy "Public can view published cert media (non-docs)"
  on public.certification_media for select
  using (
    (
      exists (
        select 1 from public.certifications c
        where c.id = certification_id and c.is_published = true
      ) and media_type in ('logo','image','video')
    ) or has_role(auth.uid(),'admin'::user_role) or is_cert_collaborator_or_creator(auth.uid(), certification_id)
  );

create policy "Collaborators manage certification media"
  on public.certification_media for all
  using (has_role(auth.uid(),'admin'::user_role) or is_cert_collaborator_or_creator(auth.uid(), certification_id))
  with check (has_role(auth.uid(),'admin'::user_role) or is_cert_collaborator_or_creator(auth.uid(), certification_id));

-- Progress updates per metric (append-only)
create table if not exists public.certification_metric_progress (
  id uuid primary key default gen_random_uuid(),
  certification_id uuid not null references public.certifications(id) on delete cascade,
  metric_key public.manifest_metric not null,
  percent integer not null check (percent >= 0 and percent <= 100),
  source text not null default 'manual', -- manual|event|poll|challenge|system
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.certification_metric_progress enable row level security;

create policy "View progress for published certs or collaborators"
  on public.certification_metric_progress for select
  using (
    has_role(auth.uid(),'admin'::user_role) or
    is_cert_collaborator_or_creator(auth.uid(), certification_id) or
    exists (select 1 from public.certifications c where c.id = certification_id and c.is_published = true)
  );

create policy "Collaborators add progress"
  on public.certification_metric_progress for insert
  with check (has_role(auth.uid(),'admin'::user_role) or is_cert_collaborator_or_creator(auth.uid(), certification_id));

-- Function + trigger: apply latest progress to certification_metrics
create or replace function public.apply_metric_progress()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.certification_metrics cm
  set progress_percent = new.percent, updated_at = now()
  where cm.certification_id = new.certification_id and cm.metric_key = new.metric_key;
  return new;
end;
$$;

drop trigger if exists trg_apply_metric_progress on public.certification_metric_progress;
create trigger trg_apply_metric_progress
after insert on public.certification_metric_progress
for each row execute function public.apply_metric_progress();

-- 4) Version history
create table if not exists public.certification_versions (
  id uuid primary key default gen_random_uuid(),
  certification_id uuid not null references public.certifications(id) on delete cascade,
  editor_id uuid references auth.users(id),
  edited_at timestamptz not null default now(),
  entity text not null default 'certifications',
  entity_id uuid,
  snapshot jsonb not null,
  summary text
);

alter table public.certification_versions enable row level security;

create policy "View versions for collaborators or admins"
  on public.certification_versions for select
  using (has_role(auth.uid(),'admin'::user_role) or is_cert_collaborator_or_creator(auth.uid(), certification_id));

create policy "Collaborators write versions"
  on public.certification_versions for insert
  with check (has_role(auth.uid(),'admin'::user_role) or is_cert_collaborator_or_creator(auth.uid(), certification_id));

-- Generic logger for changes on core entities
create or replace function public.log_certification_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  cert_id uuid;
  ent_id uuid;
  snap jsonb;
  editor uuid;
begin
  if tg_table_name = 'certifications' then
    cert_id := new.id;
    ent_id := new.id;
    snap := row_to_json(new)::jsonb;
  else
    cert_id := coalesce(new.certification_id, old.certification_id);
    ent_id := coalesce(new.id, old.id);
    snap := coalesce(row_to_json(new)::jsonb, row_to_json(old)::jsonb);
  end if;

  editor := auth.uid();

  insert into public.certification_versions (certification_id, editor_id, entity, entity_id, snapshot, summary)
  values (cert_id, editor, tg_table_name, ent_id, snap, initcap(tg_op) || ' on ' || tg_table_name);
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_version_certifications on public.certifications;
create trigger trg_version_certifications
after insert or update on public.certifications
for each row execute function public.log_certification_change();

drop trigger if exists trg_version_certification_metrics on public.certification_metrics;
create trigger trg_version_certification_metrics
after insert or update on public.certification_metrics
for each row execute function public.log_certification_change();

drop trigger if exists trg_version_certification_media on public.certification_media;
create trigger trg_version_certification_media
after insert or update on public.certification_media
for each row execute function public.log_certification_change();

-- 6) Email notifications
-- a) On collaborator invite link creation
create or replace function public.handle_collaborator_invite()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform net.http_post(
    url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-collab-invite',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
    body := json_build_object('invite_id', new.id)::jsonb
  );
  return new;
end;
$$;

drop trigger if exists trg_handle_collab_invite on public.certification_invite_links;
create trigger trg_handle_collab_invite
after insert on public.certification_invite_links
for each row execute function public.handle_collaborator_invite();

-- b) On certification granted (approved application)
create or replace function public.notify_certification_granted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'approved' and (old is null or old.status <> 'approved') then
    perform net.http_post(
      url := 'https://dxgkksyyrrwiuiyawuxg.supabase.co/functions/v1/send-certification-granted',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"}'::jsonb,
      body := json_build_object('application_id', new.id)::jsonb
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_certification_granted on public.certification_applications;
create trigger trg_notify_certification_granted
after update on public.certification_applications
for each row execute function public.notify_certification_granted();