CREATE TABLE workspace_sync (
  workspace_id TEXT PRIMARY KEY REFERENCES workspaces(id),
  version INTEGER NOT NULL DEFAULT 0
);
CREATE TRIGGER sync_workspaces_update AFTER UPDATE ON workspaces BEGIN INSERT INTO workspace_sync(workspace_id,version) VALUES(NEW.id,1) ON CONFLICT(workspace_id) DO UPDATE SET version=version+1; END;
CREATE TRIGGER sync_memberships_insert AFTER INSERT ON memberships BEGIN INSERT INTO workspace_sync(workspace_id,version) VALUES(NEW.workspace_id,1) ON CONFLICT(workspace_id) DO UPDATE SET version=version+1; END;
CREATE TRIGGER sync_memberships_update AFTER UPDATE ON memberships BEGIN INSERT INTO workspace_sync(workspace_id,version) VALUES(NEW.workspace_id,1) ON CONFLICT(workspace_id) DO UPDATE SET version=version+1; END;
CREATE TRIGGER sync_memberships_delete AFTER DELETE ON memberships BEGIN INSERT INTO workspace_sync(workspace_id,version) VALUES(OLD.workspace_id,1) ON CONFLICT(workspace_id) DO UPDATE SET version=version+1; END;
CREATE TRIGGER sync_invitations_insert AFTER INSERT ON invitations BEGIN INSERT INTO workspace_sync(workspace_id,version) VALUES(NEW.workspace_id,1) ON CONFLICT(workspace_id) DO UPDATE SET version=version+1; END;
CREATE TRIGGER sync_invitations_update AFTER UPDATE ON invitations BEGIN INSERT INTO workspace_sync(workspace_id,version) VALUES(NEW.workspace_id,1) ON CONFLICT(workspace_id) DO UPDATE SET version=version+1; END;
CREATE TRIGGER sync_invitations_delete AFTER DELETE ON invitations BEGIN INSERT INTO workspace_sync(workspace_id,version) VALUES(OLD.workspace_id,1) ON CONFLICT(workspace_id) DO UPDATE SET version=version+1; END;
