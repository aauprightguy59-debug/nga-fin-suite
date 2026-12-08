import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ClipboardCopy,
  Database,
  FilePlus2,
  FolderKanban,
  LogOut,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  WalletCards,
} from 'lucide-react';
import type { ApprovalStatus, Database as AppDatabase, OrganizationRole, PlatformStaffRole } from './database.types';
import { mysqlApi } from './mysqlApi';
import LegalFooter from './LegalFooter';
import EnterpriseSalesDashboard from './EnterpriseSalesDashboard';
import EnterpriseSalesRequest from './EnterpriseSalesRequest';

type Props = { onExit: () => void };
type Organization = AppDatabase['public']['Tables']['organizations']['Row'];
type Membership = AppDatabase['public']['Tables']['organization_memberships']['Row'] & { email?: string; full_name?: string };
type Project = AppDatabase['public']['Tables']['projects']['Row'];
type Grant = AppDatabase['public']['Tables']['grants']['Row'];
type Transaction = AppDatabase['public']['Tables']['transactions']['Row'];
type Approval = AppDatabase['public']['Tables']['approvals']['Row'] & {
  transaction_description?: string | null;
  transaction_amount?: number | string | null;
  transaction_currency?: string | null;
  transaction_date?: string | null;
};
type AuditLog = AppDatabase['public']['Tables']['audit_logs']['Row'];
type PurchaseOrder = AppDatabase['public']['Tables']['purchase_orders']['Row'];
type Invite = Pick<AppDatabase['public']['Tables']['organization_invites']['Row'], 'id' | 'email' | 'role' | 'expires_at' | 'accepted_at'>;
type OrganizationAccess = { organization: Organization; membership: Membership };
type Tab = 'overview' | 'transactions' | 'projects' | 'approvals' | 'audit' | 'sales';
type LiveSession = { user: { id: string; email: string; full_name: string; password_change_required?: boolean } };
type BootstrapData = { user: LiveSession['user'] | null; platformRoles: PlatformStaffRole[]; organizations: OrganizationAccess[] };
type WorkspaceData = { projects: Project[]; grants: Grant[]; transactions: Transaction[]; approvals: Approval[]; auditLogs: AuditLog[]; purchaseOrders: PurchaseOrder[]; memberships: Membership[]; invites: Invite[] };
type ProvisionedCredentials = { organizationId: string; email: string; fullName: string; role: OrganizationRole; temporaryPassword: string };

const ROLE_LABELS: Record<OrganizationRole, string> = {
  executive_director: 'Executive Director',
  finance_manager: 'Finance Manager',
  accountant: 'Accountant',
  finance_officer: 'Finance Officer',
  programme_manager: 'Programme Manager',
  procurement_officer: 'Procurement Officer',
  project_officer: 'Project Officer',
  auditor: 'Auditor',
  board_member: 'Board Member',
};
const ROLES = Object.keys(ROLE_LABELS) as OrganizationRole[];
const CAN_CREATE_TRANSACTIONS: OrganizationRole[] = [
  'executive_director', 'finance_manager', 'accountant', 'finance_officer', 'project_officer',
];
const CAN_CREATE_PROJECTS: OrganizationRole[] = ['executive_director', 'finance_manager', 'programme_manager'];
const CAN_CREATE_BUDGETS: OrganizationRole[] = ['executive_director', 'finance_manager', 'programme_manager'];
const CAN_CREATE_ORDERS: OrganizationRole[] = ['executive_director', 'finance_manager', 'finance_officer', 'procurement_officer'];

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
      {label}
      {children}
    </label>
  );
}

const inputClass = 'min-h-10 w-full border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#008751] focus:ring-2 focus:ring-[#008751]/15';
const buttonClass = 'inline-flex min-h-10 items-center justify-center gap-2 bg-[#008751] px-4 text-sm font-semibold text-white transition hover:bg-[#006b41] disabled:cursor-not-allowed disabled:opacity-50';

export default function LiveWorkspace({ onExit }: Props) {
  const [session, setSession] = useState<LiveSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [authMode, setAuthMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [accessList, setAccessList] = useState<OrganizationAccess[]>([]);
  const [organizationId, setOrganizationId] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [grants, setGrants] = useState<Grant[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [tab, setTab] = useState<Tab>('overview');
  const [provisionedCredentials, setProvisionedCredentials] = useState<ProvisionedCredentials | null>(null);
  const [platformRoles, setPlatformRoles] = useState<PlatformStaffRole[]>([]);
  const [apiAvailable, setApiAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadWorkspace() {
      setAuthLoading(true);
      setError('');
      try {
        let data = await mysqlApi<BootstrapData>('session');
        setApiAvailable(true);
        const params = new URLSearchParams(window.location.search);
        const token = params.get('invite');
        if (token && data.user) {
          await mysqlApi('accept-invite', { method: 'POST', body: { inviteToken: token } });
          params.delete('invite');
          const query = params.toString();
          window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
          setNotice('Invitation accepted. Your role is now active.');
          data = await mysqlApi<BootstrapData>('session');
        }
        if (cancelled) return;
        setSession(data.user ? { user: data.user } : null);
        setPlatformRoles(data.platformRoles ?? []);
        const nextAccess = data.organizations ?? [];
        setAccessList(nextAccess);
        setMemberships(nextAccess.map((entry) => entry.membership));
        setOrganizationId((current) => nextAccess.some((entry) => entry.organization.id === current)
          ? current
          : nextAccess[0]?.organization.id ?? '');
      } catch (loadError) {
        if (!cancelled) {
          setApiAvailable(false);
          setError(messageOf(loadError));
        }
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    }
    void loadWorkspace();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const activeAccess = accessList.find((entry) => entry.organization.id === organizationId);
  const activeRole = activeAccess?.membership.role;
  const isPlatformAdministrator = platformRoles.length > 0;
  const roleTabs: Record<OrganizationRole, Array<[Tab, string]>> = {
    executive_director: [['overview', 'Owner overview'], ['transactions', 'Organization transactions'], ['projects', 'Projects & budgets'], ['approvals', 'Approvals'], ['audit', 'Audit log']],
    finance_manager: [['overview', 'Finance overview'], ['transactions', 'My transactions'], ['projects', 'Projects & budgets'], ['approvals', 'Assigned approvals'], ['audit', 'My audit activity']],
    accountant: [['overview', 'Accounting overview'], ['transactions', 'My transactions'], ['projects', 'My projects & budgets'], ['audit', 'My audit activity']],
    finance_officer: [['overview', 'Finance overview'], ['transactions', 'My transactions'], ['projects', 'My projects & budgets'], ['audit', 'My audit activity']],
    programme_manager: [['overview', 'Programme overview'], ['projects', 'My projects & budgets'], ['audit', 'My audit activity']],
    procurement_officer: [['overview', 'Procurement overview'], ['projects', 'My projects & requests'], ['audit', 'My audit activity']],
    project_officer: [['overview', 'Project overview'], ['transactions', 'My transactions'], ['projects', 'My projects'], ['audit', 'My audit activity']],
    auditor: [['overview', 'Audit overview'], ['audit', 'My audit activity']],
    board_member: [['overview', 'Governance overview'], ['approvals', 'Assigned reviews'], ['audit', 'My audit activity']],
  };
  const workspaceTabs = activeRole ? [...roleTabs[activeRole]] : [];
  if (isPlatformAdministrator) workspaceTabs.push(['sales', 'Developer sales']);

  useEffect(() => {
    if (!organizationId || !session?.user.id) return;
    let cancelled = false;
    async function loadRecords() {
      setBusy(true);
      try {
        const data = await mysqlApi<WorkspaceData>('workspace', { query: { organizationId } });
        if (cancelled) return;
        setProjects(data.projects ?? []);
        setGrants(data.grants ?? []);
        setTransactions(data.transactions ?? []);
        setApprovals(data.approvals ?? []);
        setAuditLogs(data.auditLogs ?? []);
        setPurchaseOrders(data.purchaseOrders ?? []);
        setMemberships(data.memberships ?? []);
        setInvites(data.invites ?? []);
      } catch (loadError) {
        if (!cancelled) setError(messageOf(loadError));
      } finally {
        if (!cancelled) setBusy(false);
      }
    }
    void loadRecords();
    return () => { cancelled = true; };
  }, [organizationId, session?.user.id, refreshKey]);

  async function runAction(action: () => Promise<void>, successMessage: string) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(successMessage);
      setRefreshKey((value) => value + 1);
    } catch (actionError) {
      setError(messageOf(actionError));
    } finally {
      setBusy(false);
    }
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (authMode === 'sign-in') {
        await mysqlApi('login', { method: 'POST', body: { email, password } });
      } else {
        const fullName = String(form.get('fullName') ?? '').trim();
        const inviteToken = new URLSearchParams(window.location.search).get('invite') ?? '';
        await mysqlApi('signup', {
          method: 'POST',
          body: { email, password, fullName, inviteToken },
        });
        const params = new URLSearchParams(window.location.search);
        params.delete('invite');
        const query = params.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
        setNotice('Account created and invitation accepted.');
      }
      setRefreshKey((value) => value + 1);
    } catch (authError) {
      setError(messageOf(authError));
    } finally {
      setBusy(false);
    }
  }

  async function createRoleUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const email = String(form.get('email') ?? '').trim().toLowerCase();
    const fullName = String(form.get('fullName') ?? '').trim();
    const role = String(form.get('role') ?? 'project_officer') as OrganizationRole;
    await runAction(async () => {
      const result = await mysqlApi<{ user: { email: string; full_name: string; role: OrganizationRole }; temporaryPassword: string }>('organization-user', {
        method: 'POST',
        body: { organizationId, email, fullName, role },
      });
      setProvisionedCredentials({ organizationId, email: result.user.email, fullName: result.user.full_name, role: result.user.role, temporaryPassword: result.temporaryPassword });
      formElement.reset();
    }, 'Role account created. Share the temporary password privately; the user must change it at first sign-in.');
  }

  async function changeTemporaryPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get('currentPassword') ?? '');
    const newPassword = String(form.get('newPassword') ?? '');
    const confirmPassword = String(form.get('confirmPassword') ?? '');
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    await runAction(async () => {
      await mysqlApi('change-password', { method: 'POST', body: { currentPassword, newPassword } });
    }, 'Password updated. Your role workspace is now available.');
  }

  async function submitTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !activeAccess) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const projectId = String(form.get('projectId') ?? '') || null;
    const grantId = String(form.get('grantId') ?? '') || null;
    await runAction(async () => {
      await mysqlApi('transaction', { method: 'POST', body: {
        organizationId,
        date: String(form.get('date') ?? new Date().toISOString().slice(0, 10)),
        type: String(form.get('type') ?? 'expense') as Transaction['transaction_type'],
        category: String(form.get('category') ?? '').trim(),
        description: String(form.get('description') ?? '').trim(),
        vendor: String(form.get('vendor') ?? '').trim() || null,
        amount: Number(form.get('amount')),
        projectId,
        grantId,
      } });
      formElement.reset();
    }, 'Transaction saved to your role workspace.');
  }

  async function submitProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await runAction(async () => {
      await mysqlApi('project', { method: 'POST', body: {
        organizationId,
        name: String(form.get('name') ?? '').trim(),
        code: String(form.get('code') ?? '').trim().toUpperCase(),
        donor: String(form.get('donor') ?? '').trim() || null,
      } });
      formElement.reset();
    }, 'Project created.');
  }

  async function submitBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeAccess) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await runAction(async () => {
      await mysqlApi('budget', { method: 'POST', body: {
        organizationId,
        projectId: String(form.get('projectId') ?? '') || null,
        category: String(form.get('category') ?? '').trim(),
        fiscal_year: Number(form.get('fiscalYear')),
        amount: Number(form.get('amount')),
        notes: String(form.get('notes') ?? '').trim() || null,
      } });
      formElement.reset();
    }, 'Budget saved.');
  }

  async function submitGrant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeAccess) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await runAction(async () => {
      await mysqlApi('grant', { method: 'POST', body: {
        organizationId,
        projectId: String(form.get('projectId') ?? '') || null,
        donor: String(form.get('donor') ?? '').trim(),
        reference: String(form.get('reference') ?? '').trim() || null,
        amount: Number(form.get('amount')),
        startsOn: String(form.get('startsOn') ?? '') || null,
        endsOn: String(form.get('endsOn') ?? '') || null,
      } });
      formElement.reset();
    }, 'Grant award saved.');
  }

  async function submitPurchaseOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeAccess || !session) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await runAction(async () => {
      await mysqlApi('purchase-order', { method: 'POST', body: {
        organizationId,
        reference_no: String(form.get('reference') ?? '').trim(),
        description: String(form.get('description') ?? '').trim(),
        amount: Number(form.get('amount')),
        projectId: String(form.get('projectId') ?? '') || null,
      } });
      formElement.reset();
    }, 'Purchase request submitted.');
  }

  async function createApproval(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await runAction(async () => {
      await mysqlApi('approval', { method: 'POST', body: {
        organizationId,
        entityId: String(form.get('transactionId') ?? ''),
        approverId: String(form.get('approverId') ?? ''),
      } });
      formElement.reset();
    }, 'Approval assigned.');
  }

  async function decideTransaction(transactionId: string, decision: Extract<ApprovalStatus, 'approved' | 'rejected'>) {
    await runAction(async () => {
      await mysqlApi('transaction-decision', { method: 'POST', body: { organizationId, transactionId, decision } });
    }, `Transaction ${decision}.`);
  }

  async function decideApproval(approvalId: string, decision: Extract<ApprovalStatus, 'approved' | 'rejected'>) {
    await runAction(async () => {
      await mysqlApi('approval-decision', { method: 'POST', body: { organizationId, approvalId, decision } });
    }, `Approval ${decision}.`);
  }

  async function signOut() {
    try {
      await mysqlApi('logout', { method: 'POST' });
      setSession(null);
      setAccessList([]);
      setOrganizationId('');
      setPlatformRoles([]);
      setTab('overview');
      setProvisionedCredentials(null);
      setRefreshKey((value) => value + 1);
    } catch (signOutError) {
      setError(messageOf(signOutError));
    }
  }

  if (!apiAvailable && !authLoading) {
    return (
      <LiveFrame onExit={onExit}>
        <div className="mx-auto max-w-xl border border-slate-200 bg-white p-6 sm:p-8">
          <Database className="mb-4 text-[#008751]" size={28} />
          <h1 className="text-2xl font-bold">Connect the cPanel MySQL API</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Live mode requires the PHP API and a MySQL database. Import <code>database/schema.mysql.sql</code> with phpMyAdmin, then configure the private PHP database settings outside the public web root.</p>
          <p className="mt-4 text-xs text-slate-500">The API needs PHP 8.1+ with PDO MySQL and HTTPS. Do not put database credentials in Vite variables or browser code.</p>
          {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}
        </div>
      </LiveFrame>
    );
  }

  if (authLoading && !session) {
    return <LiveFrame onExit={onExit}><div className="py-20 text-center text-sm text-slate-500">Connecting to the MySQL API...</div></LiveFrame>;
  }

  if (!session) {
    const hasInvite = new URLSearchParams(window.location.search).has('invite');
    return (
      <LiveFrame onExit={onExit}>
        <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-[1fr_380px] md:items-center">
          <div>
            <ShieldCheck className="mb-5 text-[#008751]" size={30} />
            <h1 className="text-3xl font-bold">Live multi-user testing</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-600">Each role has a private workspace. The Executive Director provisions role accounts, and server-side permissions limit records to their owner or assignee.</p>
            {hasInvite && <p className="mt-4 border-l-2 border-[#008751] bg-emerald-50 px-3 py-2 text-sm text-emerald-900">Invitation detected. {authMode === 'sign-up' ? 'Register with the invited email address.' : 'Sign in with the invited email address.'}</p>}
          </div>
          <form onSubmit={submitAuth} className="grid gap-4 border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex border-b border-slate-200">
              <button type="button" onClick={() => setAuthMode('sign-in')} className={`border-b-2 px-3 py-2 text-sm font-semibold ${authMode === 'sign-in' ? 'border-[#008751] text-[#008751]' : 'border-transparent text-slate-500'}`}>Sign in</button>
              {hasInvite && <button type="button" onClick={() => setAuthMode('sign-up')} className={`border-b-2 px-3 py-2 text-sm font-semibold ${authMode === 'sign-up' ? 'border-[#008751] text-[#008751]' : 'border-transparent text-slate-500'}`}>Create account</button>}
            </div>
            {authMode === 'sign-up' && <Field label="Full name"><input className={inputClass} name="fullName" autoComplete="name" required /></Field>}
            <Field label="Email"><input className={inputClass} name="email" type="email" autoComplete="email" required /></Field>
            <Field label="Password"><input className={inputClass} name="password" type="password" minLength={12} autoComplete={authMode === 'sign-in' ? 'current-password' : 'new-password'} required /></Field>
            {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
            {notice && <p role="status" className="text-sm text-emerald-800">{notice}</p>}
            <button disabled={busy} className={buttonClass}>{busy ? 'Working...' : authMode === 'sign-in' ? 'Sign in' : 'Create account'}</button>
          </form>
        </div>
      </LiveFrame>
    );
  }

  if (session.user.password_change_required) {
    return (
      <LiveFrame onExit={onExit}>
        <div className="mx-auto max-w-lg border border-slate-200 bg-white p-6 sm:p-8">
          <ShieldCheck className="mb-4 text-[#008751]" size={28} />
          <h1 className="text-2xl font-bold">Set your personal password</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Your Executive Director created this role account. Replace the one-time temporary password before you can access your workspace.</p>
          <form onSubmit={changeTemporaryPassword} className="mt-6 grid gap-4">
            <Field label="Temporary password"><input className={inputClass} name="currentPassword" type="password" autoComplete="current-password" required /></Field>
            <Field label="New password (at least 12 characters)"><input className={inputClass} name="newPassword" type="password" minLength={12} autoComplete="new-password" required /></Field>
            <Field label="Confirm new password"><input className={inputClass} name="confirmPassword" type="password" minLength={12} autoComplete="new-password" required /></Field>
            {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
            <button disabled={busy} className={buttonClass}>{busy ? 'Updating...' : 'Update password'}</button>
            <button type="button" onClick={() => void signOut()} className="text-sm font-semibold text-slate-600 hover:text-[#008751]">Sign out</button>
          </form>
        </div>
      </LiveFrame>
    );
  }

  if (authLoading) return <LiveFrame onExit={onExit}><div className="py-20 text-center text-sm text-slate-500">Loading organization access...</div></LiveFrame>;

  if (isPlatformAdministrator && !activeAccess) {
    return <LiveFrame onExit={onExit}><EnterpriseSalesDashboard roles={platformRoles} userId={session.user.id} /></LiveFrame>;
  }

  if (!activeAccess) {
    return <EnterpriseSalesRequest onExit={onExit} onSignOut={() => void signOut()} />;
  }

  return (
    <LiveFrame onExit={onExit}>
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#008751]">Live database</p>
            <h1 className="mt-1 text-2xl font-bold">{activeAccess.organization.name}</h1>
            <p className="mt-1 text-sm text-slate-600">Signed in as {ROLE_LABELS[activeAccess.membership.role]} · {session.user.email}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{activeRole === 'executive_director' ? 'Owner view · organization-wide oversight' : 'Private role workspace · showing only your records and work assigned to you'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {accessList.length > 1 && <select aria-label="Organization" className={`${inputClass} w-auto min-w-48`} value={organizationId} onChange={(event) => setOrganizationId(event.target.value)}>{accessList.map((access) => <option key={access.organization.id} value={access.organization.id}>{access.organization.name}</option>)}</select>}
            <button title="Refresh live data" onClick={() => setRefreshKey((value) => value + 1)} className="inline-flex h-10 w-10 items-center justify-center border border-slate-300 bg-white text-slate-600 hover:text-[#008751]"><RefreshCw size={16} className={busy ? 'animate-spin' : ''} /></button>
            <button onClick={() => void signOut()} className="inline-flex h-10 items-center gap-2 border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700"><LogOut size={15} /> Sign out</button>
          </div>
        </header>

        {error && <p role="alert" className="mt-4 border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
        {notice && <p role="status" className="mt-4 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{notice}</p>}

        <nav aria-label="Live workspace" className="mt-5 flex gap-1 overflow-x-auto border-b border-slate-200">
          {workspaceTabs.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold ${tab === id ? 'border-[#008751] text-[#008751]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{label}</button>
          ))}
        </nav>

        {tab === 'overview' && (
          <div className="grid gap-6 py-6 lg:grid-cols-[1.3fr_1fr]">
            <section>
              <div className="grid gap-3 sm:grid-cols-3">
                <Metric label="Transactions" value={transactions.length} icon={<WalletCards size={18} />} />
                <Metric label="Projects" value={projects.length} icon={<FolderKanban size={18} />} />
                <Metric label="Pending approvals" value={approvals.length} icon={<BadgeCheck size={18} />} />
              </div>
              <h2 className="mb-3 mt-7 text-base font-bold">{activeRole === 'executive_director' ? 'Organization transactions' : 'Your recent transactions'}</h2>
              <TransactionList transactions={transactions.slice(0, 6)} currency={activeAccess.organization.currency} role={activeRole!} onDecide={decideTransaction} />
              {purchaseOrders.length > 0 && <><h2 className="mb-3 mt-7 text-base font-bold">Purchase requests</h2><OrderList orders={purchaseOrders.slice(0, 5)} currency={activeAccess.organization.currency} /></>}
            </section>
            <div className="grid content-start gap-5">
              {activeRole && CAN_CREATE_TRANSACTIONS.includes(activeRole) && <TransactionForm projects={projects} grants={grants} role={activeRole} currency={activeAccess.organization.currency} busy={busy} onSubmit={submitTransaction} />}
              {activeRole === 'executive_director' && <AccountProvisioningForm busy={busy} onSubmit={createRoleUser} />}
              {activeRole === 'executive_director' && provisionedCredentials?.organizationId === organizationId && <CredentialsNotice credentials={provisionedCredentials} onCopy={() => void navigator.clipboard.writeText(provisionedCredentials.temporaryPassword)} onDismiss={() => setProvisionedCredentials(null)} />}
              {activeRole === 'executive_director' && <RoleUserList memberships={memberships} />}
              {activeRole === 'executive_director' && invites.length > 0 && <InviteList invites={invites} />}
            </div>
          </div>
        )}

        {tab === 'transactions' && <div className="grid gap-6 py-6 lg:grid-cols-[1.4fr_1fr]"><section><h2 className="mb-3 text-base font-bold">{activeRole === 'executive_director' ? 'Organization transactions' : 'My transactions and assigned reviews'}</h2><TransactionList transactions={transactions} currency={activeAccess.organization.currency} role={activeRole!} onDecide={decideTransaction} /></section>{activeRole && CAN_CREATE_TRANSACTIONS.includes(activeRole) && <TransactionForm projects={projects} grants={grants} role={activeRole} currency={activeAccess.organization.currency} busy={busy} onSubmit={submitTransaction} />}</div>}

        {tab === 'projects' && <div className="grid gap-6 py-6 lg:grid-cols-2"><section><h2 className="mb-3 text-base font-bold">Projects</h2><ProjectList projects={projects} /><h2 className="mb-3 mt-7 text-base font-bold">Grant awards</h2><GrantList grants={grants} currency={activeAccess.organization.currency} /></section><div className="grid content-start gap-5">{activeRole && CAN_CREATE_PROJECTS.includes(activeRole) && <ProjectForm busy={busy} onSubmit={submitProject} />}{activeRole && CAN_CREATE_PROJECTS.includes(activeRole) && <GrantForm projects={projects} currency={activeAccess.organization.currency} busy={busy} onSubmit={submitGrant} />}{activeRole && CAN_CREATE_BUDGETS.includes(activeRole) && <BudgetForm projects={projects} currency={activeAccess.organization.currency} busy={busy} onSubmit={submitBudget} />}{activeRole && CAN_CREATE_ORDERS.includes(activeRole) && <PurchaseOrderForm projects={projects} currency={activeAccess.organization.currency} busy={busy} onSubmit={submitPurchaseOrder} />}{activeRole === 'executive_director' && <ApprovalAssignmentForm transactions={transactions} memberships={memberships} busy={busy} onSubmit={createApproval} />}{purchaseOrders.length > 0 && <OrderList orders={purchaseOrders} currency={activeAccess.organization.currency} />}</div></div>}

        {tab === 'approvals' && <div className="grid gap-6 py-6 lg:grid-cols-2"><section><h2 className="mb-3 text-base font-bold">{activeRole === 'executive_director' ? 'Organization approval tasks' : 'Approval tasks assigned to you'}</h2><ApprovalList approvals={approvals} onDecide={decideApproval} /></section>{activeRole === 'executive_director' && <section><h2 className="mb-3 text-base font-bold">Transactions awaiting owner review</h2><TransactionList transactions={transactions.filter((row) => row.status === 'submitted')} currency={activeAccess.organization.currency} role={activeRole} onDecide={decideTransaction} /></section>}</div>}

        {tab === 'audit' && <section className="py-6"><h2 className="mb-3 text-base font-bold">Organization audit trail</h2><AuditList logs={auditLogs} /></section>}
        {tab === 'sales' && isPlatformAdministrator && <div className="py-6"><EnterpriseSalesDashboard roles={platformRoles} userId={session.user.id} /></div>}
      </div>
    </LiveFrame>
  );
}

function LiveFrame({ onExit, children }: Props & { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f7f5] text-slate-800">
      <div className="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-bold"><span className="flex h-7 w-7 items-center justify-center bg-[#008751] text-white"><Database size={15} /></span>NGA-Fin Suite <span className="font-normal text-slate-400">/ Live testing</span></div>
        <button onClick={onExit} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#008751]"><ArrowLeft size={14} /> Workspaces</button>
      </div>
      <main className="px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <LegalFooter />
    </div>
  );
}

function Metric({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return <div className="border border-slate-200 bg-white p-4"><div className="flex items-center justify-between text-slate-500">{icon}<span className="text-[11px] font-semibold uppercase tracking-wide">{label}</span></div><div className="mt-3 text-2xl font-bold">{value}</div></div>;
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="border border-slate-200 bg-white p-4 sm:p-5"><h2 className="mb-4 text-sm font-bold">{title}</h2>{children}</section>;
}

function TransactionForm({ projects, grants, role, currency, busy, onSubmit }: { projects: Project[]; grants: Grant[]; role: OrganizationRole; currency: string; busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <Panel title="Record a transaction">
      <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
        <Field label="Type"><select className={inputClass} name="type"><option value="expense">Expense</option><option value="income">Income</option><option value="transfer">Transfer</option></select></Field>
        <Field label="Date"><input className={inputClass} name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /></Field>
        <Field label="Category"><input className={inputClass} name="category" placeholder="Travel, supplies..." required /></Field>
        <Field label={`Amount (${currency})`}><input className={inputClass} name="amount" type="number" min="0.01" step="0.01" required /></Field>
        <Field label="Description"><input className={inputClass} name="description" required maxLength={240} /></Field>
        <Field label="Vendor (optional)"><input className={inputClass} name="vendor" /></Field>
        <Field label="Project"><select className={inputClass} name="projectId"><option value="">No project</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.code} · {project.name}</option>)}</select></Field>
        <Field label="Grant"><select className={inputClass} name="grantId"><option value="">No grant</option>{grants.map((grant) => <option key={grant.id} value={grant.id}>{grant.donor} · {grant.reference_no ?? grant.id.slice(0, 8)}</option>)}</select></Field>
        <p className="text-xs leading-5 text-slate-500 sm:col-span-2">{role === 'project_officer' ? 'Your entry will be saved as a draft.' : 'Your entry will be submitted for finance review.'}</p>
        <button disabled={busy} className={`${buttonClass} sm:col-span-2`}><Plus size={15} /> Save transaction</button>
      </form>
    </Panel>
  );
}

function ProjectForm({ busy, onSubmit }: { busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <Panel title="Add project"><form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2"><Field label="Project name"><input className={inputClass} name="name" required /></Field><Field label="Project code"><input className={inputClass} name="code" required /></Field><Field label="Donor"><input className={inputClass} name="donor" /></Field><button disabled={busy} className={`${buttonClass} self-end`}><Plus size={15} /> Add project</button></form></Panel>;
}

function BudgetForm({ projects, currency, busy, onSubmit }: { projects: Project[]; currency: string; busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <Panel title="Set a project budget"><form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2"><Field label="Category"><input className={inputClass} name="category" required /></Field><Field label="Fiscal year"><input className={inputClass} name="fiscalYear" type="number" min="2000" max="2200" defaultValue={new Date().getFullYear()} required /></Field><Field label={`Amount (${currency})`}><input className={inputClass} name="amount" type="number" min="0" step="0.01" required /></Field><Field label="Project"><select className={inputClass} name="projectId"><option value="">Organization-wide</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.code} · {project.name}</option>)}</select></Field><Field label="Notes"><input className={inputClass} name="notes" /></Field><button disabled={busy} className={`${buttonClass} self-end`}><Plus size={15} /> Save budget</button></form></Panel>;
}

function GrantForm({ projects, currency, busy, onSubmit }: { projects: Project[]; currency: string; busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <Panel title="Add grant award"><form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2"><Field label="Donor"><input className={inputClass} name="donor" required /></Field><Field label="Reference"><input className={inputClass} name="reference" /></Field><Field label={`Award amount (${currency})`}><input className={inputClass} name="amount" type="number" min="0" step="0.01" required /></Field><Field label="Project"><select className={inputClass} name="projectId"><option value="">Organization-wide</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.code} · {project.name}</option>)}</select></Field><Field label="Start date"><input className={inputClass} name="startsOn" type="date" /></Field><Field label="End date"><input className={inputClass} name="endsOn" type="date" /></Field><button disabled={busy} className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#008751] px-4 text-sm font-semibold text-white hover:bg-[#006b41] disabled:opacity-50 sm:col-span-2"><Plus size={15} /> Save award</button></form></Panel>;
}

function PurchaseOrderForm({ projects, currency, busy, onSubmit }: { projects: Project[]; currency: string; busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <Panel title="Create purchase request"><form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2"><Field label="Reference"><input className={inputClass} name="reference" required /></Field><Field label={`Amount (${currency})`}><input className={inputClass} name="amount" type="number" min="0.01" step="0.01" required /></Field><Field label="Description"><input className={inputClass} name="description" required /></Field><Field label="Project"><select className={inputClass} name="projectId"><option value="">No project</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.code} · {project.name}</option>)}</select></Field><button disabled={busy} className={`${buttonClass} sm:col-span-2`}><FilePlus2 size={15} /> Submit request</button></form></Panel>;
}

function AccountProvisioningForm({ busy, onSubmit }: { busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const assignableRoles = ROLES.filter((role) => role !== 'executive_director');
  return (
    <Panel title="Create a role login">
      <form onSubmit={onSubmit} className="grid gap-3">
        <Field label="User's full name"><input className={inputClass} name="fullName" autoComplete="name" minLength={2} maxLength={120} required /></Field>
        <Field label="Account email"><input className={inputClass} name="email" type="email" autoComplete="email" required /></Field>
        <Field label="Assign role"><select className={inputClass} name="role" defaultValue="project_officer">{assignableRoles.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}</select></Field>
        <p className="text-xs leading-5 text-slate-500">A one-time temporary password is created for the user. It must be changed before workspace access; share it through a private channel.</p>
        <button disabled={busy} className={buttonClass}><Plus size={15} /> Create account</button>
      </form>
    </Panel>
  );
}

function CredentialsNotice({ credentials, onCopy, onDismiss }: { credentials: ProvisionedCredentials; onCopy: () => void; onDismiss: () => void }) {
  return (
    <Panel title="Temporary login details — shown only in this session">
      <dl className="grid gap-2 text-sm">
        <div><dt className="text-xs font-semibold text-slate-500">Name</dt><dd>{credentials.fullName}</dd></div>
        <div><dt className="text-xs font-semibold text-slate-500">Email</dt><dd>{credentials.email}</dd></div>
        <div><dt className="text-xs font-semibold text-slate-500">Role</dt><dd>{ROLE_LABELS[credentials.role]}</dd></div>
      </dl>
      <Field label="One-time temporary password"><input className={`${inputClass} mt-1 font-mono`} readOnly value={credentials.temporaryPassword} onFocus={(event) => event.currentTarget.select()} /></Field>
      <button type="button" onClick={onCopy} className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-2 border border-slate-300 text-sm font-semibold text-slate-700"><ClipboardCopy size={15} /> Copy temporary password</button>
      <p className="mt-2 text-xs leading-5 text-amber-800">Do not reuse or send this password in a public channel. It cannot be retrieved after leaving this page.</p>
      <button type="button" onClick={onDismiss} className="mt-2 w-full text-xs font-semibold text-slate-500 hover:text-slate-800">Hide login details</button>
    </Panel>
  );
}

function RoleUserList({ memberships }: { memberships: Membership[] }) {
  return (
    <Panel title="Organization role accounts">
      {!memberships.length ? <EmptyState>No role accounts are available yet.</EmptyState> : (
        <div className="divide-y divide-slate-100">
          {memberships.map((membership) => (
            <div key={membership.id} className="py-2">
              <p className="text-sm font-semibold">{membership.full_name ?? membership.email ?? membership.user_id.slice(0, 8)}</p>
              <p className="text-xs text-slate-500">{membership.email ?? membership.user_id} · {ROLE_LABELS[membership.role]}</p>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

function ApprovalAssignmentForm({ transactions, memberships, busy, onSubmit }: { transactions: Transaction[]; memberships: Membership[]; busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const reviewers = memberships.filter((membership) => membership.role === 'board_member' || membership.role === 'finance_manager');
  const assignable = transactions.filter((transaction) => ['submitted', 'approved'].includes(transaction.status));
  return <Panel title="Assign a review task"><form onSubmit={onSubmit} className="grid gap-3"><Field label="Transaction"><select className={inputClass} name="transactionId" required>{assignable.map((transaction) => <option key={transaction.id} value={transaction.id}>{transaction.description} · {transaction.amount.toLocaleString()}</option>)}</select></Field><Field label="Assign to"><select className={inputClass} name="approverId" required>{reviewers.map((membership) => <option key={membership.id} value={membership.user_id}>{membership.full_name ?? membership.email ?? membership.user_id.slice(0, 8)} · {ROLE_LABELS[membership.role]}</option>)}</select></Field><button disabled={busy || !assignable.length || !reviewers.length} className={buttonClass}><Send size={15} /> Assign review</button>{(!reviewers.length || !assignable.length) && <p className="text-xs text-amber-800">Create a Finance Manager or Board Member account and add a submitted transaction before assigning a review.</p>}</form></Panel>;
}

function ProjectList({ projects }: { projects: Project[] }) {
  if (!projects.length) return <EmptyState>No projects in this organization yet.</EmptyState>;
  return <div className="divide-y divide-slate-100 border border-slate-200 bg-white">{projects.map((project) => <div key={project.id} className="flex items-center justify-between gap-3 p-3"><div><p className="text-sm font-semibold">{project.name}</p><p className="text-xs text-slate-500">{project.code}{project.donor ? ` · ${project.donor}` : ''}</p></div><span className="text-xs capitalize text-slate-500">{project.status}</span></div>)}</div>;
}

function GrantList({ grants, currency }: { grants: Grant[]; currency: string }) {
  if (!grants.length) return <EmptyState>No grant awards in this organization yet.</EmptyState>;
  return <div className="divide-y divide-slate-100 border border-slate-200 bg-white">{grants.map((grant) => <div key={grant.id} className="flex items-center justify-between gap-3 p-3"><div><p className="text-sm font-semibold">{grant.donor}</p><p className="text-xs text-slate-500">{grant.reference_no ?? 'No reference'} · {grant.status}</p></div><span className="text-sm font-semibold">{formatMoney(grant.award_amount, currency)}</span></div>)}</div>;
}

function TransactionList({ transactions, currency, role, onDecide }: { transactions: Transaction[]; currency: string; role: OrganizationRole; onDecide: (id: string, decision: Extract<ApprovalStatus, 'approved' | 'rejected'>) => void }) {
  if (!transactions.length) return <EmptyState>No matching transactions.</EmptyState>;
  const canDecide = role === 'executive_director';
  return <div className="divide-y divide-slate-100 border border-slate-200 bg-white">{transactions.map((transaction) => <article key={transaction.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="truncate text-sm font-semibold">{transaction.description}</p><p className="mt-1 text-xs text-slate-500">{transaction.transaction_date} · {transaction.category} · {transaction.status}</p></div><div className="flex items-center justify-between gap-3"><span className="text-sm font-bold">{formatMoney(transaction.amount, transaction.currency || currency)}</span>{canDecide && transaction.status === 'submitted' && <div className="flex gap-1"><button onClick={() => onDecide(transaction.id, 'approved')} className="inline-flex min-h-8 items-center gap-1 bg-emerald-700 px-2 text-xs font-semibold text-white"><Check size={13} /> Approve</button><button onClick={() => onDecide(transaction.id, 'rejected')} className="min-h-8 border border-rose-300 px-2 text-xs font-semibold text-rose-700">Reject</button></div>}</div></article>)}</div>;
}

function ApprovalList({ approvals, onDecide }: { approvals: Approval[]; onDecide: (id: string, decision: Extract<ApprovalStatus, 'approved' | 'rejected'>) => void }) {
  if (!approvals.length) return <EmptyState>No pending approvals assigned to this account.</EmptyState>;
  return <div className="divide-y divide-slate-100 border border-slate-200 bg-white">{approvals.map((approval) => <article key={approval.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-semibold">{approval.transaction_description ?? `${approval.entity_type} review`}</p><p className="text-xs text-slate-500">{approval.transaction_date ?? new Date(approval.created_at).toLocaleDateString()} · Record {approval.entity_id.slice(0, 8)}…{approval.transaction_amount != null ? ` · ${formatMoney(Number(approval.transaction_amount), approval.transaction_currency ?? 'NGN')}` : ''}</p></div><div className="flex gap-2"><button onClick={() => onDecide(approval.id, 'approved')} className="inline-flex min-h-8 items-center gap-1 bg-emerald-700 px-2 text-xs font-semibold text-white"><Check size={13} /> Approve</button><button onClick={() => onDecide(approval.id, 'rejected')} className="min-h-8 border border-rose-300 px-2 text-xs font-semibold text-rose-700">Reject</button></div></article>)}</div>;
}

function OrderList({ orders, currency }: { orders: PurchaseOrder[]; currency: string }) {
  return <div className="divide-y divide-slate-100 border border-slate-200 bg-white">{orders.map((order) => <div key={order.id} className="flex justify-between gap-3 p-3"><div><p className="text-sm font-semibold">{order.reference_no} · {order.description}</p><p className="text-xs capitalize text-slate-500">{order.status}</p></div><span className="text-sm font-semibold">{formatMoney(order.amount, order.currency || currency)}</span></div>)}</div>;
}

function AuditList({ logs }: { logs: AuditLog[] }) {
  if (!logs.length) return <EmptyState>No audit events have been recorded yet.</EmptyState>;
  return <div className="divide-y divide-slate-100 border border-slate-200 bg-white">{logs.map((log) => <div key={log.id} className="grid gap-1 p-3 sm:grid-cols-[180px_100px_1fr]"><time className="text-xs text-slate-500">{new Date(log.created_at).toLocaleString()}</time><span className="text-xs font-bold uppercase text-[#008751]">{log.action}</span><span className="text-sm">{log.entity} · {log.entity_id?.slice(0, 8) ?? 'record'}</span></div>)}</div>;
}

function InviteList({ invites }: { invites: Invite[] }) {
  const pending = invites.filter((invite) => !invite.accepted_at && new Date(invite.expires_at) > new Date());
  if (!pending.length) return <p className="text-xs text-slate-500">No active invitations.</p>;
  return <Panel title="Open invitations"><div className="divide-y divide-slate-100">{pending.map((invite) => <div key={invite.id} className="flex justify-between gap-3 py-2 text-xs"><span>{invite.email} · {ROLE_LABELS[invite.role]}</span><span className="text-slate-500">Until {new Date(invite.expires_at).toLocaleDateString()}</span></div>)}</div></Panel>;
}

function EmptyState({ children }: { children: ReactNode }) {
  return <p className="border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">{children}</p>;
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
}
