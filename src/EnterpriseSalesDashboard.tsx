import { useCallback, useEffect, useState } from 'react';
import { Building2, Check, ClipboardCopy, RefreshCw, ShieldCheck, X } from 'lucide-react';
import type { Database, PlatformStaffRole } from './database.types';
import { mysqlApi } from './mysqlApi';

type Sale = Database['public']['Tables']['enterprise_plan_sales']['Row'];
type SalesAudit = Database['public']['Tables']['enterprise_sales_audit']['Row'];

export default function EnterpriseSalesDashboard({ roles, userId }: { roles: PlatformStaffRole[]; userId: string }) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [auditEvents, setAuditEvents] = useState<SalesAudit[]>([]);
  const [references, setReferences] = useState<Record<string, string>>({});
  const [inviteLinks, setInviteLinks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSales = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await mysqlApi<{ sales: Sale[]; auditEvents: SalesAudit[] }>('sales');
      setSales(result.sales ?? []);
      setAuditEvents(result.auditEvents ?? []);
      setReferences((current) => ({
        ...Object.fromEntries((result.sales ?? []).map((sale) => [sale.id, sale.payment_reference ?? ''])),
        ...current,
      }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadSales(); }, [loadSales]);

  async function verifyPayment(sale: Sale) {
    const verifiedPaymentReference = (references[sale.id] ?? '').trim();
    if (!verifiedPaymentReference) {
      setError('Enter the externally verified payment reference before recording payment.');
      return;
    }
    setBusyId(sale.id);
    setError('');
    setNotice('');
    try {
      await mysqlApi('enterprise-verify', {
        method: 'POST',
        body: { saleId: sale.id, reference: verifiedPaymentReference },
      });
      setNotice(`Payment was recorded as verified for ${sale.organization_name}. A different Provisioning Administrator must finish setup.`);
      await loadSales();
    } catch (verificationError) {
      setError(verificationError instanceof Error ? verificationError.message : String(verificationError));
    } finally {
      setBusyId('');
    }
  }

  async function provisionSale(sale: Sale) {
    if (sale.status !== 'payment_verified') {
      setError('Finance must verify the payment before provisioning.');
      return;
    }
    if (sale.payment_verified_by === userId) {
      setError('A different staff member must provision this sale.');
      return;
    }
    setBusyId(sale.id);
    setError('');
    setNotice('');
    try {
      const provision = await mysqlApi<{ inviteUrl: string }>('enterprise-provision', {
        method: 'POST',
        body: { saleId: sale.id },
      });
      setInviteLinks((current) => ({ ...current, [sale.id]: provision.inviteUrl }));
      setNotice(`Organization provisioned for ${sale.email}. Share the single-use setup link securely.`);
      await loadSales();
    } catch (provisionError) {
      setError(provisionError instanceof Error ? provisionError.message : String(provisionError));
    } finally {
      setBusyId('');
    }
  }

  async function rejectSale(saleId: string) {
    setBusyId(saleId);
    setError('');
    setNotice('');
    try {
      await mysqlApi('enterprise-reject', { method: 'POST', body: { saleId } });
      setNotice('Plan request rejected.');
      await loadSales();
    } catch (rejectError) {
      setError(rejectError instanceof Error ? rejectError.message : String(rejectError));
    } finally {
      setBusyId('');
    }
  }

  return (
    <section className="mx-auto max-w-6xl">
      <header className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-widest text-[#008751]">Platform administration · {roles.map((role) => role.replaceAll('_', ' ')).join(', ')}</p><h1 className="mt-1 text-2xl font-bold">Enterprise plan sales</h1><p className="mt-2 max-w-2xl text-sm text-slate-600">Support, payment verification, and organization provisioning are separate audited steps.</p></div>
        <button onClick={() => void loadSales()} disabled={loading} className="inline-flex min-h-10 items-center gap-2 border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh</button>
      </header>
      <div className="my-5 border-l-2 border-[#FAB81B] bg-white px-4 py-3 text-xs leading-5 text-slate-600">Finance must verify settlement externally. Provisioning requires a different staff account, and every status transition is recorded in the immutable sales audit history.</div>
      {error && <p role="alert" className="mb-4 border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      {notice && <p role="status" className="mb-4 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{notice}</p>}
      {loading ? <p className="py-12 text-center text-sm text-slate-500">Loading sales requests...</p> : !sales.length ? <p className="border border-dashed border-slate-300 bg-white px-4 py-12 text-center text-sm text-slate-500">No enterprise plan requests yet.</p> : (
        <div className="grid gap-4">
          {sales.map((sale) => {
            const open = sale.status === 'requested' || sale.status === 'payment_submitted';
            return (
              <article key={sale.id} className="border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-3"><Building2 className="mt-0.5 shrink-0 text-[#008751]" size={20} /><div><h2 className="font-bold">{sale.organization_name}</h2><p className="mt-1 text-xs text-slate-600">{sale.contact_name} · {sale.email}{sale.phone ? ` · ${sale.phone}` : ''}</p><p className="mt-1 text-xs text-slate-500">{sale.registration_no || 'No registration number'} · Requested {new Date(sale.created_at).toLocaleString()}</p></div></div>
                  <div className="text-left sm:text-right"><p className="text-sm font-bold">{new Intl.NumberFormat('en-NG', { style: 'currency', currency: sale.currency, maximumFractionDigits: 0 }).format(sale.amount)} / year</p><span className={`mt-1 inline-block text-xs font-bold capitalize ${sale.status === 'approved' || sale.status === 'payment_verified' ? 'text-emerald-700' : sale.status === 'rejected' ? 'text-rose-700' : 'text-amber-800'}`}>{sale.status.replaceAll('_', ' ')}</span></div>
                </div>
                {sale.payment_reference && <p className="mt-3 text-xs text-slate-700">Customer payment reference: <strong>{sale.payment_reference}</strong></p>}
                {sale.payment_verified_by && <p className="mt-1 text-xs text-slate-500">Payment verified by {sale.payment_verified_by} · {sale.payment_verified_at ? new Date(sale.payment_verified_at).toLocaleString() : ''}</p>}
                {sale.status === 'approved' && <p className="mt-3 text-xs text-emerald-800">Provisioned organization: {sale.organization_id}</p>}
                {open && (roles.includes('finance_verifier') || roles.includes('enterprise_support')) && <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                  {roles.includes('finance_verifier') && <label className="grid gap-1.5 text-xs font-semibold text-slate-700">Externally verified payment reference<input className="min-h-10 border border-slate-300 px-3 text-sm font-normal" value={references[sale.id] ?? ''} onChange={(event) => setReferences((current) => ({ ...current, [sale.id]: event.target.value }))} required placeholder="Verify with bank/provider first" /></label>}
                  {roles.includes('finance_verifier') && <button disabled={busyId === sale.id || !references[sale.id]?.trim()} onClick={() => void verifyPayment(sale)} className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#008751] px-3 text-xs font-bold text-white disabled:opacity-50"><ShieldCheck size={14} /> Record payment verified</button>}
                  {roles.includes('enterprise_support') && <button disabled={busyId === sale.id} onClick={() => void rejectSale(sale.id)} className="inline-flex min-h-10 items-center justify-center gap-2 border border-rose-300 px-3 text-xs font-bold text-rose-700 disabled:opacity-50"><X size={14} /> Reject request</button>}
                </div>}
                {sale.status === 'payment_verified' && roles.includes('provisioning_admin') && <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4"><button disabled={busyId === sale.id || sale.payment_verified_by === userId} onClick={() => void provisionSale(sale)} className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#008751] px-3 text-xs font-bold text-white disabled:opacity-50"><Check size={14} /> Provision organization & invite</button>{sale.payment_verified_by === userId && <span className="text-xs text-amber-800">A different staff user verified payment. Another Provisioning Admin must complete setup.</span>}</div>}
                {auditEvents.filter((event) => event.sale_id === sale.id).length > 0 && <details className="mt-4 border-t border-slate-100 pt-3"><summary className="cursor-pointer text-xs font-bold text-slate-600">View audit history ({auditEvents.filter((event) => event.sale_id === sale.id).length})</summary><ol className="mt-2 grid gap-2">{auditEvents.filter((event) => event.sale_id === sale.id).map((event) => <li key={event.id} className="grid gap-1 text-xs text-slate-600 sm:grid-cols-[180px_160px_1fr]"><time>{new Date(event.created_at).toLocaleString()}</time><strong className="capitalize">{event.action.replaceAll('_', ' ')}</strong><span>{event.actor_id ? `Staff ${event.actor_id}` : 'Public request'}{event.payment_reference ? ` · Ref ${event.payment_reference}` : ''}</span></li>)}</ol></details>}
                {inviteLinks[sale.id] && <div className="mt-4 border-t border-slate-100 pt-4"><p className="mb-2 text-xs font-bold text-emerald-800">Client setup invite for {sale.email}</p><div className="flex flex-col gap-2 sm:flex-row"><input className="min-h-10 min-w-0 flex-1 border border-slate-300 px-3 text-xs" readOnly value={inviteLinks[sale.id]} onFocus={(event) => event.currentTarget.select()} /><button onClick={() => void navigator.clipboard.writeText(inviteLinks[sale.id])} className="inline-flex min-h-10 items-center justify-center gap-2 border border-slate-300 px-3 text-xs font-bold"><ClipboardCopy size={14} /> Copy invite</button></div><p className="mt-2 text-xs text-slate-500">This link is single-use, email-bound, and expires in seven days. Share it privately.</p></div>}
              </article>
            );
          })}
        </div>
      )}
      <div className="mt-6 flex items-center gap-2 text-xs text-slate-500"><Check size={14} className="text-[#008751]" /> Database functions enforce role separation, distinct payment verification/provisioning, and append-only audit events.</div>
    </section>
  );
}
