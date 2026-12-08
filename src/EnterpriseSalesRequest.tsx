import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, BadgeCheck, Building2, LogOut, Send } from 'lucide-react';
import { mysqlApi } from './mysqlApi';

type Props = { onExit: () => void; onSignOut?: () => void };
const inputClass = 'min-h-11 w-full border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#008751] focus:ring-2 focus:ring-[#008751]/15';

export default function EnterpriseSalesRequest({ onExit, onSignOut }: Props) {
  const [busy, setBusy] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(false);
  const [error, setError] = useState('');
  const [saleId, setSaleId] = useState('');

  useEffect(() => {
    void mysqlApi<{ available: boolean }>('health')
      .then((status) => setApiAvailable(status.available))
      .catch(() => setApiAvailable(false));
  }, []);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    setError('');
    try {
      const result = await mysqlApi<{ saleId: string }>('plan-request', {
        method: 'POST',
        body: {
          organization: String(form.get('organization') ?? '').trim(),
          contact: String(form.get('contact') ?? '').trim(),
          email: String(form.get('email') ?? '').trim(),
          phone: String(form.get('phone') ?? '').trim() || null,
          registration: String(form.get('registration') ?? '').trim() || null,
          paymentReference: String(form.get('paymentReference') ?? '').trim() || null,
        },
      });
      if (!result.saleId) throw new Error('The request could not be recorded. Please try again.');
      setSaleId(result.saleId);
      formElement.reset();
    } catch (requestFailure) {
      setError(requestFailure instanceof Error ? requestFailure.message : String(requestFailure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f3f7f4] text-slate-800">
      <header className="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <span className="text-sm font-bold">NGA-Fin Suite <span className="font-normal text-slate-400">/ Enterprise plan request</span></span>
        <div className="flex items-center gap-4">
          {onSignOut && <button onClick={onSignOut} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#008751]"><LogOut size={14} /> Sign out</button>}
          <button onClick={onExit} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#008751]"><ArrowLeft size={14} /> Workspaces</button>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-[1fr_420px] md:items-start">
        <section>
          <Building2 className="mb-5 text-[#008751]" size={30} />
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#008751]">For nonprofit organizations</p>
          <h1 className="mt-2 text-3xl font-bold">Enterprise plan</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">Submit your organization and contact details for onboarding. The current test price is ₦20,000 annually.</p>
          <div className="mt-6 border-l-2 border-[#FAB81B] bg-white px-4 py-3 text-sm leading-6 text-slate-700">
            Payment is confirmed manually by the platform team. This request form does not collect card or bank credentials and does not initiate a payment.
          </div>
        </section>

        {saleId ? (
          <section role="status" className="border border-emerald-200 bg-white p-6">
            <BadgeCheck className="mb-4 text-emerald-700" size={28} />
            <h2 className="text-lg font-bold">Request received</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Your request is in the onboarding queue. Keep this reference for follow-up:</p>
            <code className="mt-3 block break-all bg-slate-100 p-3 text-xs">{saleId}</code>
            <p className="mt-4 text-xs leading-5 text-slate-500">After payment is confirmed externally, the team will issue an email-bound setup invitation to your contact email.</p>
            <button onClick={onExit} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#008751]">Return to workspaces <ArrowLeft size={15} /></button>
          </section>
        ) : (
          <form onSubmit={submitRequest} className="grid gap-4 border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold">Organization details</h2>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">Organization name<input className={inputClass} name="organization" required minLength={2} maxLength={160} autoComplete="organization" /></label>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">Contact person<input className={inputClass} name="contact" required minLength={2} maxLength={120} autoComplete="name" /></label>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">Contact email<input className={inputClass} name="email" type="email" required autoComplete="email" /></label>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">Phone (optional)<input className={inputClass} name="phone" type="tel" maxLength={40} autoComplete="tel" /></label>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">Registration number (optional)<input className={inputClass} name="registration" maxLength={80} /></label>
            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">Payment reference (optional)<input className={inputClass} name="paymentReference" maxLength={160} placeholder="Enter transfer reference if already paid" /></label>
            {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
            {!apiAvailable && <p className="text-xs text-amber-800">Sales intake is offline until the cPanel PHP API and MySQL database are configured.</p>}
            <button disabled={busy || !apiAvailable} className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#008751] px-4 text-sm font-bold text-white hover:bg-[#006b41] disabled:cursor-not-allowed disabled:opacity-50"><Send size={15} /> {busy ? 'Submitting...' : 'Submit plan request'}</button>
          </form>
        )}
      </main>
    </div>
  );
}
