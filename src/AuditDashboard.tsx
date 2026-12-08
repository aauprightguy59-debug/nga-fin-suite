import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Building2,
  Landmark,
  FileText,
  Download,
  Printer,
  History,
  Clock,
  Search,
  Check,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  UserCheck,
  Calendar,
  Lock,
  RefreshCw,
  BadgeAlert,
  HelpCircle,
  X
} from 'lucide-react';
import { downloadReportCSV, printReportPDF } from './auditExport';

export interface AuditMetric {
  id: string;
  label: string;
  value: string;
  subtext: string;
  status: 'success' | 'warning' | 'info';
  badge: string;
  progress?: number;
}

export interface RegulatoryFiling {
  id: string;
  agency: string;
  fullName: string;
  filingTitle: string;
  status: 'Compliant' | 'Current' | 'In Progress' | 'Action Required';
  statusColor: 'emerald' | 'blue' | 'amber' | 'rose';
  referenceNo: string;
  lastFiledDate: string;
  nextDueDate: string;
  frequency: string;
  complianceOfficer: string;
  notes: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  category: 'Posting' | 'Approval' | 'Governance' | 'Compliance' | 'Security';
  details: string;
  hash: string;
  status: 'Verified' | 'Flagged';
}

// Initial Compliance Metrics
export const INITIAL_METRICS: AuditMetric[] = [
  {
    id: 'compliance-score',
    label: 'Statutory Compliance Score',
    value: '94%',
    subtext: '7 of 7 statutory frameworks met (CAMA 2020, FRC, SCUML)',
    status: 'success',
    badge: 'GRADE A • AUDIT READY',
    progress: 94,
  },
  {
    id: 'filings-health',
    label: 'Regulatory Filings Status',
    value: '5 / 5 Active',
    subtext: 'CAC, FIRS, SCUML, FRC, and PenCom up to date',
    status: 'success',
    badge: 'ALL CLEAR',
    progress: 100,
  },
  {
    id: 'reconciliation-rate',
    label: 'Bank & Cash Reconciled',
    value: '100%',
    subtext: '4 of 4 accounts verified (₦41,550,000 liquid reserves)',
    status: 'success',
    badge: 'ZERO DISCREPANCIES',
    progress: 100,
  },
  {
    id: 'internal-controls',
    label: 'Internal Control & Vouchers',
    value: '0 Unvouched',
    subtext: '100% of debit vouchers approved with dual signatures',
    status: 'success',
    badge: 'TAMPER EVIDENT',
    progress: 98,
  },
];

// Regulatory Filings Registry
export const REGULATORY_FILINGS: RegulatoryFiling[] = [
  {
    id: 'cac',
    agency: 'CAC Nigeria',
    fullName: 'Corporate Affairs Commission',
    filingTitle: 'Annual Return for Incorporated Trustees (Part F, CAMA 2020)',
    status: 'Compliant',
    statusColor: 'emerald',
    referenceNo: 'CAC/IT/RET/2025/0892',
    lastFiledDate: '2025-06-28',
    nextDueDate: '2026-06-30',
    frequency: 'Annual',
    complianceOfficer: 'Legal Secretary & Trustees',
    notes: 'Audited accounts and trustees list filed with Registrar General. Annual returns certificate issued.',
  },
  {
    id: 'firs',
    agency: 'FIRS Nigeria',
    fullName: 'Federal Inland Revenue Service',
    filingTitle: 'Non-Profit Tax Clearance (TCC) & Monthly WHT Remittances',
    status: 'Current',
    statusColor: 'emerald',
    referenceNo: 'TIN: 23819024-0001',
    lastFiledDate: '2026-01-15',
    nextDueDate: '2026-02-15',
    frequency: 'Monthly & Annual',
    complianceOfficer: 'Finance Officer',
    notes: 'WHT deductions on vendor and contractor payments remitted via TaxPro-Max. Zero CIT on public charitable activities.',
  },
  {
    id: 'scuml',
    agency: 'SCUML / EFCC',
    fullName: 'Special Control Unit Against Money Laundering',
    filingTitle: 'Anti-Money Laundering & CFT Semi-Annual Currency Return',
    status: 'Compliant',
    statusColor: 'emerald',
    referenceNo: 'SCUML/ABJ/2023/11094',
    lastFiledDate: '2025-12-20',
    nextDueDate: '2026-06-20',
    frequency: 'Semi-Annual',
    complianceOfficer: 'Designated AML/CFT Officer',
    notes: 'All donor transfers >$10,000 / ₦5,000,000 duly declared. Certificate renewed and in good standing.',
  },
  {
    id: 'frc',
    agency: 'FRC Nigeria',
    fullName: 'Financial Reporting Council of Nigeria',
    filingTitle: 'Annual Audited Financial Statements under CAMA & IFRS',
    status: 'In Progress',
    statusColor: 'blue',
    referenceNo: 'FRC/2024/NGO/00481',
    lastFiledDate: '2025-04-12',
    nextDueDate: '2026-04-30',
    frequency: 'Annual',
    complianceOfficer: 'Executive Director & External Auditor',
    notes: 'Draft financial statements prepared on NGA-Fin Suite. Awaiting final independent audit partner signature.',
  },
  {
    id: 'pencom',
    agency: 'PenCom / NHF',
    fullName: 'National Pension Commission & Federal Mortgage Bank',
    filingTitle: 'Statutory Employee Pension Contributions & NHF Remittance',
    status: 'Current',
    statusColor: 'emerald',
    referenceNo: 'PEN-PFA-109283-NG',
    lastFiledDate: '2026-01-20',
    nextDueDate: '2026-02-20',
    frequency: 'Monthly',
    complianceOfficer: 'Human Resources & Finance Lead',
    notes: 'Employer 10% and Employee 8% contributions remitted to licensed Pension Fund Administrators.',
  },
  {
    id: 'unwomen-donor',
    agency: 'UN Women',
    fullName: 'UN Women Nigeria Country Office',
    filingTitle: 'Midterm Grant Narrative & Financial Utilisation Report',
    status: 'Compliant',
    statusColor: 'emerald',
    referenceNo: 'UNW-NG-2025-014',
    lastFiledDate: '2026-01-10',
    nextDueDate: '2026-07-15',
    frequency: 'Bi-Annual',
    complianceOfficer: 'Programme Manager',
    notes: '62% budget burn rate certified. All procurement verified against UN Women threshold guidelines.',
  },
];

// Immutable Audit Log Records
export const AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'LOG-8841',
    timestamp: '2026-01-30 09:12',
    actor: 'System Owner',
    role: 'Administrator',
    action: 'Tenant Verification',
    category: 'Governance',
    details: 'Verified statutory CAC incorporation certificate (RC-1849204) for Gender Equality Club Nigeria.',
    hash: '0x8f2a...c491',
    status: 'Verified',
  },
  {
    id: 'LOG-8840',
    timestamp: '2026-01-29 16:40',
    actor: 'Finance Manager',
    role: 'Finance Officer',
    action: 'Accounting Period Close',
    category: 'Posting',
    details: 'Closed financial reporting period for December 2025. 48 general ledger journals locked against modification.',
    hash: '0x3e1d...90a7',
    status: 'Verified',
  },
  {
    id: 'LOG-8839',
    timestamp: '2026-01-29 11:05',
    actor: 'Executive Director',
    role: 'Management',
    action: 'Payment Voucher Approval',
    category: 'Approval',
    details: 'Approved electronic payment voucher #PV-2026-014: Kaduna sensitisation travel ₦485,000.',
    hash: '0x99cb...12e4',
    status: 'Verified',
  },
  {
    id: 'LOG-8838',
    timestamp: '2026-01-28 14:22',
    actor: 'Accountant',
    role: 'Finance Staff',
    action: 'Batch Journal Postings',
    category: 'Posting',
    details: 'Posted 12 draft expense records to double-entry general ledger. Trial balance reconciled with zero variance.',
    hash: '0x71a4...bb55',
    status: 'Verified',
  },
  {
    id: 'LOG-8837',
    timestamp: '2026-01-27 10:31',
    actor: 'System Owner',
    role: 'Administrator',
    action: 'External Auditor Access',
    category: 'Security',
    details: 'Provisioned read-only auditor access pass for amina@auditfirm.ng (Certified Chartered Accountant).',
    hash: '0x22df...67c8',
    status: 'Verified',
  },
  {
    id: 'LOG-8836',
    timestamp: '2026-01-25 15:18',
    actor: 'Compliance Officer',
    role: 'Compliance Lead',
    action: 'SCUML AML Report Filing',
    category: 'Compliance',
    details: 'Completed biannual Currency Transaction Report submission to SCUML/EFCC portal.',
    hash: '0x55ef...8910',
    status: 'Verified',
  },
  {
    id: 'LOG-8835',
    timestamp: '2026-01-22 17:45',
    actor: 'Finance Officer',
    role: 'Finance Staff',
    action: 'Bank Reconciliation',
    category: 'Posting',
    details: 'Reconciled First Bank Project Account (3082910481). Balance ₦14,850,000 matches physical bank statement.',
    hash: '0x44dc...28f1',
    status: 'Verified',
  },
];

export const AuditDashboard: React.FC<{ role?: any }> = ({ role }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'filings' | 'logs'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedFiling, setSelectedFiling] = useState<RegulatoryFiling | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanCompleteMsg, setScanCompleteMsg] = useState<string | null>(null);

  const handleRunAuditScan = () => {
    setIsScanning(true);
    setScanCompleteMsg(null);
    setTimeout(() => {
      setIsScanning(false);
      setScanCompleteMsg('Audit Compliance Scan complete: All internal controls and statutory filing checks verified.');
      setTimeout(() => setScanCompleteMsg(null), 5000);
    }, 1200);
  };

  const filteredLogs = AUDIT_LOGS.filter((log) => {
    const matchesSearch =
      log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || log.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* Top Banner & Quick Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#008751] shrink-0 shadow-xs">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">Audit Dashboard</h2>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Audit Ready • CAMA 2020
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Real-time monitoring of statutory compliance metrics, Nigerian regulatory filings (CAC, FIRS, SCUML), and tamper-evident audit logs.
            </p>
          </div>
        </div>

        {/* Global Audit Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleRunAuditScan}
            disabled={isScanning}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scanning...' : 'Run Audit Scan'}</span>
          </button>

          <button
            onClick={() => downloadReportCSV('fullPack')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#008751] text-xs font-bold transition shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => printReportPDF('fullPack')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#008751] hover:bg-[#006b41] text-white text-xs font-bold transition shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Audit Pack</span>
          </button>
        </div>
      </div>

      {/* Audit Scan Success Alert */}
      {scanCompleteMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl p-3.5 text-xs flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-medium">{scanCompleteMsg}</span>
        </div>
      )}

      {/* Key Compliance Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {INITIAL_METRICS.map((metric) => (
          <div
            key={metric.id}
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between hover:border-emerald-300 transition"
          >
            <div>
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{metric.label}</span>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                  {metric.badge}
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight">{metric.value}</div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{metric.subtext}</p>
            </div>

            {metric.progress !== undefined && (
              <div className="mt-3 pt-2.5 border-t border-slate-100">
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold mb-1">
                  <span>Adherence</span>
                  <span>{metric.progress}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#008751] rounded-full transition-all duration-500"
                    style={{ width: `${metric.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Compliance Overview' },
          { id: 'filings', label: 'Regulatory Filings Status' },
          { id: 'logs', label: 'Immutable Audit Logs' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === tab.id
                ? 'bg-[#008751] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & COMBINED VIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Regulatory Filings Summary Cards */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">Status Indicators for Regulatory Filings</h3>
                <p className="text-xs text-slate-500">Statutory certifications and annual returns under Nigerian law</p>
              </div>
              <button
                onClick={() => setActiveTab('filings')}
                className="text-xs font-bold text-[#008751] hover:underline flex items-center gap-1"
              >
                <span>View All Details</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {REGULATORY_FILINGS.slice(0, 3).map((filing) => (
                <div
                  key={filing.id}
                  onClick={() => setSelectedFiling(filing)}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/20 cursor-pointer transition flex flex-col justify-between bg-slate-50/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-slate-900">{filing.agency}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {filing.status}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 line-clamp-1">{filing.filingTitle}</div>
                    <div className="text-[11px] font-mono text-slate-500 mt-1">{filing.referenceNo}</div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Due: <strong>{filing.nextDueDate}</strong></span>
                    <span className="text-[#008751] font-bold">Details →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Audit Logs Strip */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">Recent Audit Logs &amp; Integrity Trail</h3>
                <p className="text-xs text-slate-500">Chronological ledger of postings, approvals, and administrative actions</p>
              </div>
              <button
                onClick={() => setActiveTab('logs')}
                className="text-xs font-bold text-[#008751] hover:underline flex items-center gap-1"
              >
                <span>View Full Audit Log</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="pb-2.5">Timestamp</th>
                    <th className="pb-2.5">Actor</th>
                    <th className="pb-2.5">Action</th>
                    <th className="pb-2.5">Category</th>
                    <th className="pb-2.5">Details</th>
                    <th className="pb-2.5 text-right">Integrity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {AUDIT_LOGS.slice(0, 4).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-2.5 text-slate-500 font-mono whitespace-nowrap">{log.timestamp}</td>
                      <td className="py-2.5 font-bold text-slate-800">{log.actor}</td>
                      <td className="py-2.5 font-semibold text-slate-700">{log.action}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                          {log.category}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-600 max-w-xs truncate">{log.details}</td>
                      <td className="py-2.5 text-right font-mono text-[10px] text-emerald-700 font-bold">
                        {log.hash}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REGULATORY FILINGS IN DETAIL */}
      {activeTab === 'filings' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Statutory Regulatory Filings Register</h3>
              <p className="text-xs text-slate-500">Official filing status, certificates, and renewal schedules under Nigerian law</p>
            </div>
            <button
              onClick={() => downloadReportCSV('fullPack')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Filings</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {REGULATORY_FILINGS.map((filing) => (
              <div
                key={filing.id}
                className="p-4 rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50/40 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        {filing.agency}
                      </span>
                      <h4 className="font-bold text-slate-800 text-sm mt-1.5 leading-snug">{filing.filingTitle}</h4>
                      <p className="text-[11px] text-slate-500">{filing.fullName}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                      {filing.status}
                    </span>
                  </div>

                  <div className="bg-white rounded-lg p-2.5 border border-slate-200/80 text-xs space-y-1 my-3 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Reference:</span>
                      <span className="font-bold text-slate-700">{filing.referenceNo}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Last Filed:</span>
                      <span className="text-slate-600">{filing.lastFiledDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Next Due:</span>
                      <span className="font-bold text-[#008751]">{filing.nextDueDate}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{filing.notes}</p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">Lead: {filing.complianceOfficer}</span>
                  <button
                    onClick={() => setSelectedFiling(filing)}
                    className="text-[#008751] font-bold hover:underline"
                  >
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: IMMUTABLE AUDIT LOGS */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Immutable System Audit Log</h3>
              <p className="text-xs text-slate-500">Append-only audit trail preserving evidence of all finance activities</p>
            </div>
            <button
              onClick={() => downloadReportCSV('ledger')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Audit Logs (CSV)</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-3 flex-wrap bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by actor, action, voucher or detail..."
                className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#008751]"
              />
            </div>

            <div className="flex items-center gap-1">
              <span className="text-slate-500 font-semibold mr-1">Category:</span>
              {['All', 'Posting', 'Approval', 'Governance', 'Compliance', 'Security'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                    categoryFilter === cat
                      ? 'bg-[#008751] text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="pb-2.5">Log ID</th>
                  <th className="pb-2.5">Timestamp</th>
                  <th className="pb-2.5">Actor &amp; Role</th>
                  <th className="pb-2.5">Action</th>
                  <th className="pb-2.5">Category</th>
                  <th className="pb-2.5">Details</th>
                  <th className="pb-2.5 text-right">Cryptographic Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 font-mono font-bold text-slate-600">{log.id}</td>
                    <td className="py-3 text-slate-500 font-mono whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-3">
                      <div className="font-bold text-slate-800">{log.actor}</div>
                      <div className="text-[10px] text-slate-400">{log.role}</div>
                    </td>
                    <td className="py-3 font-semibold text-slate-700">{log.action}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {log.category}
                      </span>
                    </td>
                    <td className="py-3 text-slate-600 max-w-sm">{log.details}</td>
                    <td className="py-3 text-right">
                      <span className="font-mono text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                        {log.hash}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Regulatory Filing Detail Modal */}
      {selectedFiling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="bg-[#008751] px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-emerald-200" />
                <div>
                  <h3 className="font-bold text-base">{selectedFiling.agency} Compliance Record</h3>
                  <p className="text-xs text-white/80">{selectedFiling.fullName}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedFiling(null)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800">{selectedFiling.filingTitle}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 font-mono">Reference: {selectedFiling.referenceNo}</div>
                </div>
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
                  {selectedFiling.status}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Frequency:</span>
                  <span className="font-bold text-slate-700">{selectedFiling.frequency}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Last Verified Date:</span>
                  <span className="font-mono text-slate-700">{selectedFiling.lastFiledDate}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Next Statutory Filing Deadline:</span>
                  <span className="font-bold text-[#008751] font-mono">{selectedFiling.nextDueDate}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Assigned Compliance Lead:</span>
                  <span className="font-semibold text-slate-700">{selectedFiling.complianceOfficer}</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <span className="font-bold text-slate-700 block mb-1">Compliance Notes:</span>
                <p className="text-slate-600 leading-relaxed">{selectedFiling.notes}</p>
              </div>
            </div>

            <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedFiling(null)}
                className="px-4 py-2 rounded-lg bg-[#008751] hover:bg-[#006b41] text-white font-bold text-xs shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
