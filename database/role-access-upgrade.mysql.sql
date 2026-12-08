-- Apply once to an existing NGA-Fin database before deploying the role-access update.
ALTER TABLE users
  ADD COLUMN password_change_required TINYINT(1) NOT NULL DEFAULT 0 AFTER password_hash;

ALTER TABLE projects
  ADD COLUMN created_by CHAR(36) NULL AFTER organization_id;

UPDATE projects p
JOIN organizations o ON o.id = p.organization_id
SET p.created_by = o.created_by
WHERE p.created_by IS NULL;

ALTER TABLE projects
  MODIFY created_by CHAR(36) NOT NULL,
  ADD KEY ix_projects_org_creator (organization_id, created_by),
  ADD CONSTRAINT fk_projects_creator FOREIGN KEY (created_by) REFERENCES users(id);

ALTER TABLE grants
  ADD COLUMN created_by CHAR(36) NULL AFTER organization_id;

UPDATE grants g
JOIN organizations o ON o.id = g.organization_id
SET g.created_by = o.created_by
WHERE g.created_by IS NULL;

ALTER TABLE grants
  MODIFY created_by CHAR(36) NOT NULL,
  ADD KEY ix_grants_org_creator (organization_id, created_by),
  ADD CONSTRAINT fk_grants_creator FOREIGN KEY (created_by) REFERENCES users(id);
