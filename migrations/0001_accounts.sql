CREATE TABLE workspaces (id TEXT PRIMARY KEY, name TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL, password_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE memberships (workspace_id TEXT NOT NULL REFERENCES workspaces(id), user_id TEXT NOT NULL REFERENCES users(id), role TEXT NOT NULL CHECK(role IN ('admin','member')), disabled INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, PRIMARY KEY(workspace_id,user_id));
CREATE INDEX memberships_user ON memberships(user_id);
CREATE TABLE sessions (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), workspace_id TEXT NOT NULL REFERENCES workspaces(id), expires_at TEXT NOT NULL);
CREATE INDEX sessions_user ON sessions(user_id,workspace_id);
CREATE TABLE invitations (id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), email TEXT NOT NULL COLLATE NOCASE, role TEXT NOT NULL CHECK(role IN ('admin','member')), hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, used_at TEXT);
CREATE UNIQUE INDEX pending_invitation ON invitations(workspace_id,email) WHERE used_at IS NULL;
CREATE TABLE login_attempts (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, until_at TEXT NOT NULL);
CREATE TRIGGER protect_last_admin BEFORE UPDATE OF disabled,role ON memberships WHEN OLD.role='admin' AND OLD.disabled=0 AND (NEW.role<>'admin' OR NEW.disabled<>0) BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM memberships WHERE workspace_id=OLD.workspace_id AND role='admin' AND disabled=0 AND user_id<>OLD.user_id) THEN RAISE(ABORT,'last_admin') END;
END;
