export type OrganizationRole =
  | 'executive_director'
  | 'finance_manager'
  | 'accountant'
  | 'finance_officer'
  | 'programme_manager'
  | 'procurement_officer'
  | 'project_officer'
  | 'auditor'
  | 'board_member';

export type TransactionStatus = 'draft' | 'submitted' | 'approved' | 'posted' | 'rejected';
export type JournalStatus = 'draft' | 'posted' | 'void';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type FilingStatus = 'current' | 'in_progress' | 'action_required' | 'filed';
export type RecordStatus = 'draft' | 'active' | 'closed' | 'cancelled';
export type EnterpriseSaleStatus = 'requested' | 'payment_submitted' | 'payment_verified' | 'approved' | 'rejected';
export type PlatformStaffRole = 'enterprise_support' | 'finance_verifier' | 'provisioning_admin';
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, RequiredOnInsert extends keyof Row = never> = {
  Row: Row;
  Insert: Pick<Row, RequiredOnInsert> & Partial<Omit<Row, RequiredOnInsert>>;
  Update: Partial<Row>;
  Relationships: [];
};

type Timestamped = { id: string; created_at: string };

export interface Database {
  public: {
    Tables: {
      profiles: Table<{ id: string; full_name: string; email: string | null; created_at: string }, 'id'>;
      organizations: Table<Timestamped & { name: string; registration_no: string | null; currency: string; created_by: string }, 'name' | 'created_by'>;
      organization_memberships: Table<Timestamped & { organization_id: string; user_id: string; role: OrganizationRole }, 'organization_id' | 'user_id' | 'role'>;
      organization_invites: Table<Timestamped & { organization_id: string; email: string | null; role: OrganizationRole; token_hash: string; expires_at: string; created_by: string; accepted_by: string | null; accepted_at: string | null }, 'organization_id' | 'role' | 'token_hash' | 'expires_at'>;
      platform_administrators: Table<{ user_id: string; created_at: string }, 'user_id'>;
      enterprise_plan_sales: Table<Timestamped & { organization_name: string; registration_no: string | null; contact_name: string; email: string; phone: string | null; plan_code: 'enterprise'; amount: number; currency: 'NGN'; status: EnterpriseSaleStatus; payment_reference: string | null; payment_verified_by: string | null; payment_verified_at: string | null; organization_id: string | null; rejected_by: string | null; provisioned_by: string | null; provisioned_at: string | null; updated_at: string }, 'organization_name' | 'contact_name' | 'email'>;
      platform_staff: Table<{ user_id: string; role: PlatformStaffRole; granted_at: string }, 'user_id' | 'role'>;
      enterprise_sales_audit: Table<{ id: string; sale_id: string; actor_id: string | null; action: 'request_submitted' | 'payment_verified' | 'request_rejected' | 'sale_provisioned'; previous_status: string | null; new_status: string | null; payment_reference: string | null; created_at: string }, 'sale_id' | 'action'>;
      projects: Table<Timestamped & { organization_id: string; name: string; code: string; donor: string | null; starts_on: string | null; ends_on: string | null; status: RecordStatus }, 'organization_id' | 'name' | 'code'>;
      grants: Table<Timestamped & { organization_id: string; project_id: string | null; donor: string; reference_no: string | null; currency: string; award_amount: number; starts_on: string | null; ends_on: string | null; status: RecordStatus }, 'organization_id' | 'donor' | 'award_amount'>;
      accounts: Table<Timestamped & { organization_id: string; code: string; name: string; account_type: 'asset' | 'liability' | 'equity' | 'income' | 'expense'; currency: string; is_active: boolean }, 'organization_id' | 'code' | 'name' | 'account_type'>;
      budgets: Table<Timestamped & { organization_id: string; project_id: string | null; grant_id: string | null; category: string; fiscal_year: number; currency: string; amount: number; notes: string | null; created_by: string }, 'organization_id' | 'category' | 'fiscal_year' | 'amount'>;
      vendors: Table<Timestamped & { organization_id: string; name: string; email: string | null; phone: string | null; tax_id: string | null; is_active: boolean }, 'organization_id' | 'name'>;
      purchase_orders: Table<Timestamped & { organization_id: string; project_id: string | null; vendor_id: string | null; reference_no: string; description: string; currency: string; amount: number; status: TransactionStatus; requested_by: string }, 'organization_id' | 'reference_no' | 'description' | 'amount'>;
      transactions: Table<Timestamped & { organization_id: string; project_id: string | null; grant_id: string | null; entered_by: string; approved_by: string | null; transaction_date: string; transaction_type: 'income' | 'expense' | 'transfer'; category: string; description: string; vendor_name: string | null; currency: string; amount: number; status: TransactionStatus; updated_at: string }, 'organization_id' | 'transaction_type' | 'category' | 'description' | 'amount'>;
      journal_entries: Table<Timestamped & { organization_id: string; reference_no: string; entry_date: string; description: string; status: JournalStatus; created_by: string; posted_by: string | null; posted_at: string | null }, 'organization_id' | 'reference_no' | 'description'>;
      journal_lines: Table<Timestamped & { organization_id: string; journal_entry_id: string; account_id: string; description: string | null; debit: number; credit: number }, 'organization_id' | 'journal_entry_id' | 'account_id'>;
      approvals: Table<Timestamped & { organization_id: string; entity_type: string; entity_id: string; requested_by: string; approver_id: string | null; status: ApprovalStatus; comment: string | null; decided_at: string | null }, 'organization_id' | 'entity_type' | 'entity_id'>;
      compliance_filings: Table<Timestamped & { organization_id: string; agency: string; title: string; reference_no: string | null; status: FilingStatus; last_filed_on: string | null; next_due_on: string | null; frequency: string | null; compliance_officer: string | null; notes: string | null }, 'organization_id' | 'agency' | 'title'>;
      audit_logs: Table<{ id: string; organization_id: string; actor_id: string | null; action: string; entity: string; entity_id: string | null; created_at: string }, 'organization_id' | 'action' | 'entity'>;
    };
    Views: Record<string, never>;
    Functions: {
      create_organization: {
        Args: { organization_name: string; organization_registration_no?: string | null; organization_currency?: string };
        Returns: string;
      };
      create_organization_invite: {
        Args: { target_organization_id: string; invite_email: string | null; invite_role: OrganizationRole; invite_token_hash: string };
        Returns: string;
      };
      accept_organization_invite: { Args: { invite_token_hash: string }; Returns: string };
      is_platform_administrator: { Args: Record<string, never>; Returns: boolean };
      has_platform_role: { Args: { required_role: PlatformStaffRole }; Returns: boolean };
      submit_enterprise_plan_request: {
        Args: { request_organization_name: string; request_contact_name: string; request_email: string; request_phone?: string | null; request_registration_no?: string | null; request_payment_reference?: string | null };
        Returns: string;
      };
      provision_paid_enterprise_sale: {
        Args: { target_sale_id: string; first_user_invite_token_hash: string };
        Returns: string;
      };
      record_enterprise_payment_verification: { Args: { target_sale_id: string; verified_payment_reference: string }; Returns: boolean };
      reject_enterprise_plan_sale: { Args: { target_sale_id: string }; Returns: boolean };
      decide_transaction: {
        Args: { target_organization_id: string; target_transaction_id: string; decision: ApprovalStatus };
        Returns: boolean;
      };
      decide_approval: {
        Args: { target_organization_id: string; target_approval_id: string; decision: ApprovalStatus; decision_comment?: string | null };
        Returns: boolean;
      };
      post_journal_entry: {
        Args: { target_organization_id: string; target_entry_id: string };
        Returns: boolean;
      };
      is_organization_member: { Args: { target_organization_id: string }; Returns: boolean };
      has_organization_role: { Args: { target_organization_id: string; allowed_roles: OrganizationRole[] }; Returns: boolean };
    };
    Enums: {
      organization_role: OrganizationRole;
      transaction_status: TransactionStatus;
      journal_status: JournalStatus;
      approval_status: ApprovalStatus;
      filing_status: FilingStatus;
      record_status: RecordStatus;
      platform_staff_role: PlatformStaffRole;
    };
    CompositeTypes: Record<string, never>;
  };
}
