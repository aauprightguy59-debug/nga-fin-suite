import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const schema = await readFile(new URL('../database/schema.mysql.sql', import.meta.url), 'utf8');
const api = await readFile(new URL('../public/api.php', import.meta.url), 'utf8');
const roleAccessUpgrade = await readFile(new URL('../database/role-access-upgrade.mysql.sql', import.meta.url), 'utf8');

const requiredTables = [
  'users', 'organizations', 'organization_memberships', 'platform_staff', 'projects', 'grants',
  'accounts', 'budgets', 'vendors', 'purchase_orders', 'transactions', 'journal_entries',
  'journal_lines', 'approvals', 'compliance_filings', 'organization_invites', 'audit_logs',
  'enterprise_plan_sales', 'enterprise_sales_audit', 'auth_rate_limits',
];

test('MySQL schema contains every Live workspace and sales table', () => {
  for (const table of requiredTables) {
    assert.match(schema, new RegExp(`CREATE TABLE ${table}\\s*\\(`, 'i'), `${table} table should be present`);
  }
});

test('MySQL schema protects verified payment references and tenant relationships', () => {
  assert.match(schema, /UNIQUE KEY uq_sales_verified_payment/);
  assert.match(schema, /verified_payment_key[\s\S]*?GENERATED ALWAYS/);
  assert.match(schema, /FOREIGN KEY \(organization_id, project_id\) REFERENCES projects\(organization_id, id\)/);
  assert.match(schema, /FOREIGN KEY \(organization_id, grant_id\) REFERENCES grants\(organization_id, id\)/);
  assert.match(schema, /password_hash VARCHAR\(255\) NOT NULL/);
  assert.doesNotMatch(schema, /CREATE USER|IDENTIFIED BY|PASSWORD\s*=/i);
});

test('role access schema supports forced password changes and owner attribution', () => {
  assert.match(schema, /password_change_required TINYINT\(1\) NOT NULL DEFAULT 0/);
  assert.match(schema, /CREATE TABLE projects[\s\S]*?created_by CHAR\(36\) NOT NULL/);
  assert.match(schema, /CREATE TABLE grants[\s\S]*?created_by CHAR\(36\) NOT NULL/);
  assert.match(roleAccessUpgrade, /ALTER TABLE users[\s\S]*?password_change_required/);
  assert.match(roleAccessUpgrade, /UPDATE projects[\s\S]*?SET p\.created_by = o\.created_by/);
  assert.match(roleAccessUpgrade, /UPDATE grants[\s\S]*?SET g\.created_by = o\.created_by/);
});

test('live API restricts records and provisions forced-change role accounts', () => {
  assert.match(api, /function createOrganizationUser[\s\S]*?requireOrganizationRole\(\$pdo, \$userId, \$organizationId, \['executive_director'\]\)/);
  assert.match(api, /password_hash\(\$temporaryPassword, PASSWORD_DEFAULT\)/);
  assert.match(api, /password_change_required = 0/);
  assert.match(api, /if \(\(int\)\$user\['password_change_required'\] === 1\) fail/);
  assert.match(api, /AND created_by = \?/);
  assert.match(api, /t\.entered_by = \?/);
  assert.match(api, /AND requested_by = \?/);
  assert.match(api, /AND actor_id = \?/);
  assert.match(api, /AND approver_id = \?/);
});
