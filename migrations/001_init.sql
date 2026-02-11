-- Changes table for tracking all entity changes
CREATE TABLE IF NOT EXISTS changes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL,
    project_id UUID,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    change_type TEXT NOT NULL,
    change_data JSONB,
    user_id UUID,
    user_email TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_changes_workspace_id ON changes(workspace_id);
CREATE INDEX IF NOT EXISTS idx_changes_project_id ON changes(project_id);
CREATE INDEX IF NOT EXISTS idx_changes_entity ON changes(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_changes_entity_type ON changes(entity_type);
CREATE INDEX IF NOT EXISTS idx_changes_timestamp ON changes(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_changes_user_id ON changes(user_id);
CREATE INDEX IF NOT EXISTS idx_changes_change_type ON changes(change_type);
CREATE INDEX IF NOT EXISTS idx_changes_entity_timestamp ON changes(entity_type, entity_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_changes_project_timestamp ON changes(project_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_changes_change_data ON changes USING GIN(change_data);
