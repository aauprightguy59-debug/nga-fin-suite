import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Database, MonitorPlay } from 'lucide-react';
import LiveWorkspace from './LiveWorkspace';
import LegalFooter from './LegalFooter';
import EnterpriseSalesRequest from './EnterpriseSalesRequest';

type Mode = 'choose' | 'demo' | 'live' | 'sales';

function DemoApplication({ onExit, onRequestPlan }: { onExit: () => void; onRequestPlan: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let disposed = false;
    let root: { unmount?: () => void } | undefined;
    const handleRequestPlan = () => onRequestPlan();
    window.addEventListener('ngafin:request-enterprise-plan', handleRequestPlan);
    void import('./NgaFinApp.js').then(({ default: mountNgaFin }) => {
      if (!disposed && containerRef.current) root = mountNgaFin(containerRef.current);
    });
    return () => {
      disposed = true;
      window.removeEventListener('ngafin:request-enterprise-plan', handleRequestPlan);
      root?.unmount?.();
    };
  }, [onRequestPlan]);

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex h-11 items-center justify-between border-b border-slate-200 bg-white px-4">
        <span className="text-xs font-semibold text-slate-600">Sample-data demo</span>
        <button onClick={onExit} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008751] hover:underline">
          <ArrowLeft size={14} /> Choose workspace
        </button>
      </div>
      <div ref={containerRef} className="min-h-[calc(100vh-2.75rem)] w-full flex-1" />
      <LegalFooter />
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<Mode>('choose');

  if (mode === 'demo') return <DemoApplication onExit={() => setMode('choose')} onRequestPlan={() => setMode('sales')} />;
  if (mode === 'live') return <LiveWorkspace onExit={() => setMode('choose')} />;
  if (mode === 'sales') return <EnterpriseSalesRequest onExit={() => setMode('choose')} />;

  return (
    <div className="flex min-h-screen flex-col">
    <main className="flex-1 bg-[#f3f7f4] px-4 py-12 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#008751]">NGA-Fin Suite</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Choose a workspace</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Explore sample workflows or sign in to your private, role-based workspace.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <button onClick={() => setMode('demo')} className="group min-h-48 border border-slate-200 bg-white p-6 text-left transition hover:border-[#008751] hover:shadow-md">
            <MonitorPlay className="mb-6 text-[#008751]" size={26} />
            <span className="block text-lg font-bold">Demo roles</span>
            <span className="mt-1 block text-sm leading-5 text-slate-600">Browse the existing nine-role sample application. Changes use demonstration data.</span>
          </button>
          <button onClick={() => setMode('live')} className="group min-h-48 border border-slate-200 bg-white p-6 text-left transition hover:border-[#008751] hover:shadow-md">
            <Database className="mb-6 text-[#008751]" size={26} />
            <span className="block text-lg font-bold">Live multi-user testing</span>
            <span className="mt-1 block text-sm leading-5 text-slate-600">The Executive Director manages role accounts. Each user sees their own records and assigned work; the Executive Director has organization-wide oversight.</span>
          </button>
        </div>
        <button onClick={() => setMode('sales')} className="mt-5 flex w-full flex-col justify-between gap-2 border border-[#008751]/30 bg-white px-5 py-4 text-left transition hover:border-[#008751] sm:flex-row sm:items-center">
          <span><span className="block text-sm font-bold">Enterprise plan for nonprofits</span><span className="mt-1 block text-xs text-slate-600">₦20,000 annually · Request onboarding and submit a payment reference</span></span>
          <span className="inline-flex min-h-9 items-center justify-center bg-[#008751] px-3 text-xs font-bold text-white">Request plan</span>
        </button>
          <p className="mt-6 text-xs text-slate-500">Live mode requires the cPanel PHP API and MySQL schema to be installed on the subdomain.</p>
      </div>
    </main>
    <LegalFooter />
    </div>
  );
}

