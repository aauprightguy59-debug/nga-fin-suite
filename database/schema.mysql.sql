SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE users (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  password_change_required TINYINT(1) NOT NULL DEFAULT 0,
  email_verified_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE organizations (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  registration_no VARCHAR(80) NULL,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  created_by CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_organizations_registration (registration_no),
  CONSTRAINT fk_organizations_creator FOREIGN KEY (created_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE organization_memberships (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  role ENUM('executive_director','finance_manager','accountant','finance_officer','programme_manager','procurement_officer','project_officer','auditor','board_member') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_membership_org_user (organization_id, user_id),
  UNIQUE KEY uq_membership_org_id (organization_id, id),
  CONSTRAINT fk_membership_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_membership_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE platform_staff (
  user_id CHAR(36) NOT NULL,
  role ENUM('enterprise_support','finance_verifier','provisioning_admin') NOT NULL,
  granted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, role),
  CONSTRAINT fk_platform_staff_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE projects (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  created_by CHAR(36) NOT NULL,
  name VARCHAR(180) NOT NULL,
  code VARCHAR(64) NOT NULL,
  donor VARCHAR(180) NULL,
  starts_on DATE NULL,
  ends_on DATE NULL,
  status ENUM('draft','active','closed','cancelled') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_project_org_id (organization_id, id),
  UNIQUE KEY uq_project_org_code (organization_id, code),
  KEY ix_projects_org_created (organization_id, created_at),
  KEY ix_projects_org_creator (organization_id, created_by),
  CONSTRAINT fk_projects_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_projects_creator FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT chk_project_dates CHECK (ends_on IS NULL OR starts_on IS NULL OR ends_on >= starts_on)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE grants (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  created_by CHAR(36) NOT NULL,
  project_id CHAR(36) NULL,
  donor VARCHAR(180) NOT NULL,
  reference_no VARCHAR(120) NULL,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  award_amount DECIMAL(14,2) NOT NULL,
  starts_on DATE NULL,
  ends_on DATE NULL,
  status ENUM('draft','active','closed','cancelled') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_grants_org_id (organization_id, id),
  KEY ix_grants_org_created (organization_id, created_at),
  KEY ix_grants_org_creator (organization_id, created_by),
  CONSTRAINT fk_grants_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_grants_creator FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT fk_grants_project FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  CONSTRAINT chk_grant_amount CHECK (award_amount >= 0),
  CONSTRAINT chk_grant_dates CHECK (ends_on IS NULL OR starts_on IS NULL OR ends_on >= starts_on)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE accounts (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  code VARCHAR(40) NOT NULL,
  name VARCHAR(160) NOT NULL,
  account_type ENUM('asset','liability','equity','income','expense') NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_accounts_org_id (organization_id, id),
  UNIQUE KEY uq_accounts_org_code (organization_id, code),
  CONSTRAINT fk_accounts_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE budgets (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  project_id CHAR(36) NULL,
  grant_id CHAR(36) NULL,
  category VARCHAR(120) NOT NULL,
  fiscal_year SMALLINT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  amount DECIMAL(14,2) NOT NULL,
  notes TEXT NULL,
  created_by CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_budgets_org_id (organization_id, id),
  KEY ix_budgets_org_year (organization_id, fiscal_year),
  CONSTRAINT fk_budgets_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_budgets_project FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  CONSTRAINT fk_budgets_grant FOREIGN KEY (organization_id, grant_id) REFERENCES grants(organization_id, id),
  CONSTRAINT fk_budgets_user FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT chk_budget_amount CHECK (amount >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE vendors (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  name VARCHAR(180) NOT NULL,
  email VARCHAR(254) NULL,
  phone VARCHAR(40) NULL,
  tax_id VARCHAR(80) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_vendors_org_id (organization_id, id),
  CONSTRAINT fk_vendors_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE purchase_orders (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  project_id CHAR(36) NULL,
  vendor_id CHAR(36) NULL,
  reference_no VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  amount DECIMAL(14,2) NOT NULL,
  status ENUM('draft','submitted','approved','posted','rejected') NOT NULL DEFAULT 'draft',
  requested_by CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_purchase_order_org_id (organization_id, id),
  UNIQUE KEY uq_purchase_order_reference (organization_id, reference_no),
  KEY ix_purchase_orders_org_created (organization_id, created_at),
  CONSTRAINT fk_purchase_orders_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_purchase_orders_project FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  CONSTRAINT fk_purchase_orders_vendor FOREIGN KEY (organization_id, vendor_id) REFERENCES vendors(organization_id, id),
  CONSTRAINT fk_purchase_orders_user FOREIGN KEY (requested_by) REFERENCES users(id),
  CONSTRAINT chk_purchase_order_amount CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE transactions (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  project_id CHAR(36) NULL,
  grant_id CHAR(36) NULL,
  entered_by CHAR(36) NOT NULL,
  approved_by CHAR(36) NULL,
  transaction_date DATE NOT NULL,
  transaction_type ENUM('income','expense','transfer') NOT NULL,
  category VARCHAR(120) NOT NULL,
  description VARCHAR(500) NOT NULL,
  vendor_name VARCHAR(180) NULL,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  amount DECIMAL(14,2) NOT NULL,
  status ENUM('draft','submitted','approved','posted','rejected') NOT NULL DEFAULT 'draft',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_transactions_org_id (organization_id, id),
  KEY ix_transactions_org_date (organization_id, transaction_date),
  KEY ix_transactions_org_status (organization_id, status),
  CONSTRAINT fk_transactions_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_transactions_project FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
  CONSTRAINT fk_transactions_grant FOREIGN KEY (organization_id, grant_id) REFERENCES grants(organization_id, id),
  CONSTRAINT fk_transactions_entered_by FOREIGN KEY (entered_by) REFERENCES users(id),
  CONSTRAINT fk_transactions_approved_by FOREIGN KEY (approved_by) REFERENCES users(id),
  CONSTRAINT chk_transaction_amount CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE journal_entries (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  reference_no VARCHAR(100) NOT NULL,
  entry_date DATE NOT NULL,
  description VARCHAR(500) NOT NULL,
  status ENUM('draft','posted','void') NOT NULL DEFAULT 'draft',
  created_by CHAR(36) NOT NULL,
  posted_by CHAR(36) NULL,
  posted_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_journal_entries_org_id (organization_id, id),
  UNIQUE KEY uq_journal_entries_reference (organization_id, reference_no),
  KEY ix_journal_entries_org_date (organization_id, entry_date),
  CONSTRAINT fk_journal_entries_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_journal_entries_creator FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT fk_journal_entries_poster FOREIGN KEY (posted_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE journal_lines (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  journal_entry_id CHAR(36) NOT NULL,
  account_id CHAR(36) NOT NULL,
  description VARCHAR(500) NULL,
  debit DECIMAL(14,2) NOT NULL DEFAULT 0,
  credit DECIMAL(14,2) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_journal_lines_entry (organization_id, journal_entry_id),
  CONSTRAINT fk_journal_lines_entry FOREIGN KEY (organization_id, journal_entry_id) REFERENCES journal_entries(organization_id, id) ON DELETE CASCADE,
  CONSTRAINT fk_journal_lines_account FOREIGN KEY (organization_id, account_id) REFERENCES accounts(organization_id, id),
  CONSTRAINT chk_journal_line_sides CHECK ((debit > 0 AND credit = 0) OR (credit > 0 AND debit = 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE approvals (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id CHAR(36) NOT NULL,
  requested_by CHAR(36) NOT NULL,
  approver_id CHAR(36) NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  comment TEXT NULL,
  decided_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_approvals_org_id (organization_id, id),
  KEY ix_approvals_assigned (organization_id, approver_id, status),
  CONSTRAINT fk_approvals_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_approvals_requester FOREIGN KEY (requested_by) REFERENCES users(id),
  CONSTRAINT fk_approvals_approver FOREIGN KEY (approver_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE compliance_filings (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  agency VARCHAR(160) NOT NULL,
  title VARCHAR(240) NOT NULL,
  reference_no VARCHAR(120) NULL,
  status ENUM('current','in_progress','action_required','filed') NOT NULL DEFAULT 'in_progress',
  last_filed_on DATE NULL,
  next_due_on DATE NULL,
  frequency VARCHAR(80) NULL,
  compliance_officer VARCHAR(160) NULL,
  notes TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_filings_org_id (organization_id, id),
  KEY ix_filings_org_due (organization_id, next_due_on),
  CONSTRAINT fk_filings_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE organization_invites (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  email VARCHAR(254) NOT NULL,
  role ENUM('executive_director','finance_manager','accountant','finance_officer','programme_manager','procurement_officer','project_officer','auditor','board_member') NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_by CHAR(36) NOT NULL,
  accepted_by CHAR(36) NULL,
  accepted_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_invites_org_created (organization_id, created_at),
  CONSTRAINT fk_invites_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_invites_creator FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT fk_invites_acceptor FOREIGN KEY (accepted_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_logs (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_id CHAR(36) NOT NULL,
  actor_id CHAR(36) NULL,
  action VARCHAR(80) NOT NULL,
  entity VARCHAR(80) NOT NULL,
  entity_id CHAR(36) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_audit_org_created (organization_id, created_at),
  CONSTRAINT fk_audit_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE enterprise_plan_sales (
  id CHAR(36) NOT NULL PRIMARY KEY,
  organization_name VARCHAR(160) NOT NULL,
  registration_no VARCHAR(80) NULL,
  contact_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(40) NULL,
  plan_code VARCHAR(40) NOT NULL DEFAULT 'enterprise',
  amount DECIMAL(12,2) NOT NULL DEFAULT 20000,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  status ENUM('requested','payment_submitted','payment_verified','approved','rejected') NOT NULL DEFAULT 'requested',
  payment_reference VARCHAR(160) NULL,
  payment_verified_by CHAR(36) NULL,
  payment_verified_at DATETIME NULL,
  organization_id CHAR(36) NULL,
  rejected_by CHAR(36) NULL,
  provisioned_by CHAR(36) NULL,
  provisioned_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  verified_payment_key VARCHAR(160) GENERATED ALWAYS AS (CASE WHEN status IN ('payment_verified','approved') AND payment_reference IS NOT NULL THEN UPPER(TRIM(payment_reference)) ELSE NULL END) STORED,
  UNIQUE KEY uq_sales_verified_payment (verified_payment_key),
  KEY ix_sales_status_created (status, created_at),
  KEY ix_sales_email_created (email, created_at),
  CONSTRAINT fk_sales_payment_verifier FOREIGN KEY (payment_verified_by) REFERENCES users(id),
  CONSTRAINT fk_sales_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
  CONSTRAINT fk_sales_rejector FOREIGN KEY (rejected_by) REFERENCES users(id),
  CONSTRAINT fk_sales_provisioner FOREIGN KEY (provisioned_by) REFERENCES users(id),
  CONSTRAINT chk_sales_plan CHECK (plan_code = 'enterprise' AND amount = 20000 AND currency = 'NGN')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE enterprise_sales_audit (
  id CHAR(36) NOT NULL PRIMARY KEY,
  sale_id CHAR(36) NOT NULL,
  actor_id CHAR(36) NULL,
  action ENUM('request_submitted','payment_verified','request_rejected','sale_provisioned') NOT NULL,
  previous_status VARCHAR(40) NULL,
  new_status VARCHAR(40) NULL,
  payment_reference VARCHAR(160) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_sales_audit_sale_created (sale_id, created_at),
  CONSTRAINT fk_sales_audit_sale FOREIGN KEY (sale_id) REFERENCES enterprise_plan_sales(id) ON DELETE CASCADE,
  CONSTRAINT fk_sales_audit_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE auth_rate_limits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  bucket_hash CHAR(64) NOT NULL,
  action VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_auth_rate_bucket (bucket_hash, action, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
