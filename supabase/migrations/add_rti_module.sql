-- ClearChamber RTI (Right to Information Act, 2005) Workflow Module
-- Scoped by user_id and workspace_mode ('citizen' | 'firm') with strict Row Level Security.

CREATE TABLE IF NOT EXISTS public.rti_applications (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    workspace_mode      TEXT NOT NULL CHECK (workspace_mode IN ('citizen', 'firm')),
    ref_code            TEXT NOT NULL,
    public_authority    TEXT NOT NULL,
    pio_address         TEXT,
    subject             TEXT NOT NULL,
    applicant_name      TEXT NOT NULL,
    applicant_address   TEXT,
    applicant_contact   TEXT,
    bpl_exempt          BOOLEAN NOT NULL DEFAULT FALSE,
    fee_reference       TEXT,
    plain_notes         TEXT NOT NULL DEFAULT '',
    structured_queries  JSONB NOT NULL DEFAULT '[]'::jsonb,
    urgency             TEXT NOT NULL DEFAULT 'standard' CHECK (urgency IN ('standard', 'life_liberty')),
    status              TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'filed', 'replied', 'first_appeal', 'second_appeal', 'closed')),
    filed_at            TIMESTAMPTZ,
    pio_due_at          TIMESTAMPTZ,
    replied_at          TIMESTAMPTZ,
    first_appeal_due_at TIMESTAMPTZ,
    second_appeal_due_at TIMESTAMPTZ,
    language            TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ta')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rti_appeals (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id      UUID NOT NULL REFERENCES public.rti_applications(id) ON DELETE CASCADE,
    user_id             UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    workspace_mode      TEXT NOT NULL CHECK (workspace_mode IN ('citizen', 'firm')),
    appeal_level        TEXT NOT NULL CHECK (appeal_level IN ('first_appeal', 'second_appeal')),
    authority_name      TEXT NOT NULL,
    grounds             TEXT NOT NULL,
    filed_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_at              TIMESTAMPTZ,
    outcome             TEXT,
    status              TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'heard', 'allowed', 'dismissed', 'closed')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rti_documents (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id      UUID NOT NULL REFERENCES public.rti_applications(id) ON DELETE CASCADE,
    user_id             UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    workspace_mode      TEXT NOT NULL CHECK (workspace_mode IN ('citizen', 'firm')),
    doc_type            TEXT NOT NULL CHECK (doc_type IN ('postal_receipt', 'pio_reply', 'application_pdf', 'appeal_copy', 'other')),
    file_name           TEXT NOT NULL,
    mime_type           TEXT,
    file_size_bytes     INTEGER,
    storage_path        TEXT,
    notes               TEXT,
    uploaded_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast workspace-scoped lookups
CREATE INDEX IF NOT EXISTS idx_rti_apps_user_mode
    ON public.rti_applications(user_id, workspace_mode, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rti_apps_status
    ON public.rti_applications(status);
CREATE INDEX IF NOT EXISTS idx_rti_appeals_app_id
    ON public.rti_appeals(application_id, appeal_level);
CREATE INDEX IF NOT EXISTS idx_rti_docs_app_id
    ON public.rti_documents(application_id, doc_type);

-- Keep updated_at current
CREATE OR REPLACE FUNCTION public.touch_rti_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_rti_applications_updated_at ON public.rti_applications;
CREATE TRIGGER trg_rti_applications_updated_at
    BEFORE UPDATE ON public.rti_applications
    FOR EACH ROW
    EXECUTE FUNCTION public.touch_rti_updated_at();

-- Enable Row Level Security
ALTER TABLE public.rti_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rti_appeals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rti_documents ENABLE ROW LEVEL SECURITY;

-- Policies for rti_applications (scoped by user_id and valid workspace_mode)
DROP POLICY IF EXISTS "rti_apps_select_own" ON public.rti_applications;
CREATE POLICY "rti_apps_select_own"
    ON public.rti_applications FOR SELECT
    USING (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'));

DROP POLICY IF EXISTS "rti_apps_insert_own" ON public.rti_applications;
CREATE POLICY "rti_apps_insert_own"
    ON public.rti_applications FOR INSERT
    WITH CHECK (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'));

DROP POLICY IF EXISTS "rti_apps_update_own" ON public.rti_applications;
CREATE POLICY "rti_apps_update_own"
    ON public.rti_applications FOR UPDATE
    USING (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'))
    WITH CHECK (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'));

DROP POLICY IF EXISTS "rti_apps_delete_own" ON public.rti_applications;
CREATE POLICY "rti_apps_delete_own"
    ON public.rti_applications FOR DELETE
    USING (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'));

-- Policies for rti_appeals (scoped by user_id and matching parent workspace_mode)
DROP POLICY IF EXISTS "rti_appeals_select_own" ON public.rti_appeals;
CREATE POLICY "rti_appeals_select_own"
    ON public.rti_appeals FOR SELECT
    USING (
        auth.uid() = user_id
        AND workspace_mode IN ('citizen', 'firm')
        AND EXISTS (
            SELECT 1 FROM public.rti_applications a
            WHERE a.id = application_id
              AND a.user_id = auth.uid()
              AND a.workspace_mode = rti_appeals.workspace_mode
        )
    );

DROP POLICY IF EXISTS "rti_appeals_insert_own" ON public.rti_appeals;
CREATE POLICY "rti_appeals_insert_own"
    ON public.rti_appeals FOR INSERT
    WITH CHECK (
        auth.uid() = user_id
        AND workspace_mode IN ('citizen', 'firm')
        AND EXISTS (
            SELECT 1 FROM public.rti_applications a
            WHERE a.id = application_id
              AND a.user_id = auth.uid()
              AND a.workspace_mode = rti_appeals.workspace_mode
        )
    );

DROP POLICY IF EXISTS "rti_appeals_update_own" ON public.rti_appeals;
CREATE POLICY "rti_appeals_update_own"
    ON public.rti_appeals FOR UPDATE
    USING (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'))
    WITH CHECK (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'));

DROP POLICY IF EXISTS "rti_appeals_delete_own" ON public.rti_appeals;
CREATE POLICY "rti_appeals_delete_own"
    ON public.rti_appeals FOR DELETE
    USING (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'));

-- Policies for rti_documents (scoped by user_id and matching parent workspace_mode)
DROP POLICY IF EXISTS "rti_docs_select_own" ON public.rti_documents;
CREATE POLICY "rti_docs_select_own"
    ON public.rti_documents FOR SELECT
    USING (
        auth.uid() = user_id
        AND workspace_mode IN ('citizen', 'firm')
        AND EXISTS (
            SELECT 1 FROM public.rti_applications a
            WHERE a.id = application_id
              AND a.user_id = auth.uid()
              AND a.workspace_mode = rti_documents.workspace_mode
        )
    );

DROP POLICY IF EXISTS "rti_docs_insert_own" ON public.rti_documents;
CREATE POLICY "rti_docs_insert_own"
    ON public.rti_documents FOR INSERT
    WITH CHECK (
        auth.uid() = user_id
        AND workspace_mode IN ('citizen', 'firm')
        AND EXISTS (
            SELECT 1 FROM public.rti_applications a
            WHERE a.id = application_id
              AND a.user_id = auth.uid()
              AND a.workspace_mode = rti_documents.workspace_mode
        )
    );

DROP POLICY IF EXISTS "rti_docs_update_own" ON public.rti_documents;
CREATE POLICY "rti_docs_update_own"
    ON public.rti_documents FOR UPDATE
    USING (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'))
    WITH CHECK (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'));

DROP POLICY IF EXISTS "rti_docs_delete_own" ON public.rti_documents;
CREATE POLICY "rti_docs_delete_own"
    ON public.rti_documents FOR DELETE
    USING (auth.uid() = user_id AND workspace_mode IN ('citizen', 'firm'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.rti_applications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rti_appeals TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rti_documents TO authenticated;
