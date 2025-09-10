-- Create enums safely
DO $$ BEGIN
  CREATE TYPE public.decision_status AS ENUM ('proposed', 'accepted', 'rejected', 'deprecated');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.roadmap_status AS ENUM ('planned', 'in_progress', 'done', 'blocked');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.roadmap_priority AS ENUM ('low', 'medium', 'high');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Utility function to auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Decision Logs table
CREATE TABLE IF NOT EXISTS public.decision_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certification_id uuid NOT NULL,
  created_by uuid NOT NULL,
  title text NOT NULL,
  summary text,
  decision text,
  status public.decision_status NOT NULL DEFAULT 'proposed',
  decided_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Roadmap Items table
CREATE TABLE IF NOT EXISTS public.roadmap_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certification_id uuid NOT NULL,
  created_by uuid NOT NULL,
  title text NOT NULL,
  description text,
  status public.roadmap_status NOT NULL DEFAULT 'planned',
  priority public.roadmap_priority NOT NULL DEFAULT 'medium',
  order_index integer NOT NULL DEFAULT 0,
  target_date timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_decision_logs_cert ON public.decision_logs (certification_id);
CREATE INDEX IF NOT EXISTS idx_decision_logs_status ON public.decision_logs (status);
CREATE INDEX IF NOT EXISTS idx_roadmap_items_cert ON public.roadmap_items (certification_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_items_status ON public.roadmap_items (status);
CREATE INDEX IF NOT EXISTS idx_roadmap_items_order ON public.roadmap_items (certification_id, order_index);

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trg_decision_logs_updated_at ON public.decision_logs;
CREATE TRIGGER trg_decision_logs_updated_at
BEFORE UPDATE ON public.decision_logs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_roadmap_items_updated_at ON public.roadmap_items;
CREATE TRIGGER trg_roadmap_items_updated_at
BEFORE UPDATE ON public.roadmap_items
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.decision_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_items ENABLE ROW LEVEL SECURITY;

-- Policies for decision_logs
DO $$ BEGIN
  -- View: collaborators/creators/admins
  CREATE POLICY "Decision logs viewable by cert collaborators or admin"
  ON public.decision_logs
  FOR SELECT
  USING (
    public.is_cert_collaborator_or_creator(auth.uid(), certification_id)
    OR public.has_role(auth.uid(), 'admin'::public.user_role)
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Insert: collaborators/creators only; must be the creator
  CREATE POLICY "Decision logs insert by collaborators (self only)"
  ON public.decision_logs
  FOR INSERT
  WITH CHECK (
    created_by = auth.uid()
    AND (
      public.is_cert_collaborator_or_creator(auth.uid(), certification_id)
      OR public.has_role(auth.uid(), 'admin'::public.user_role)
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Update: author or admin; keep within certification access
  CREATE POLICY "Decision logs update by author or admin"
  ON public.decision_logs
  FOR UPDATE
  USING (
    created_by = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.user_role)
  )
  WITH CHECK (
    public.is_cert_collaborator_or_creator(auth.uid(), certification_id)
    OR public.has_role(auth.uid(), 'admin'::public.user_role)
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Delete: author or admin
  CREATE POLICY "Decision logs delete by author or admin"
  ON public.decision_logs
  FOR DELETE
  USING (
    created_by = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.user_role)
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Policies for roadmap_items
DO $$ BEGIN
  -- View: collaborators/creators/admins
  CREATE POLICY "Roadmap items viewable by cert collaborators or admin"
  ON public.roadmap_items
  FOR SELECT
  USING (
    public.is_cert_collaborator_or_creator(auth.uid(), certification_id)
    OR public.has_role(auth.uid(), 'admin'::public.user_role)
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Insert: collaborators/creators only; must be the creator
  CREATE POLICY "Roadmap items insert by collaborators (self only)"
  ON public.roadmap_items
  FOR INSERT
  WITH CHECK (
    created_by = auth.uid()
    AND (
      public.is_cert_collaborator_or_creator(auth.uid(), certification_id)
      OR public.has_role(auth.uid(), 'admin'::public.user_role)
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Update: author or admin; keep within certification access
  CREATE POLICY "Roadmap items update by author or admin"
  ON public.roadmap_items
  FOR UPDATE
  USING (
    created_by = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.user_role)
  )
  WITH CHECK (
    public.is_cert_collaborator_or_creator(auth.uid(), certification_id)
    OR public.has_role(auth.uid(), 'admin'::public.user_role)
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  -- Delete: author or admin
  CREATE POLICY "Roadmap items delete by author or admin"
  ON public.roadmap_items
  FOR DELETE
  USING (
    created_by = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.user_role)
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
