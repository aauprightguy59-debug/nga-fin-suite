import React, { useState } from 'react';
import {
  Download,
  FileText,
  ShieldCheck,
  Check,
  FileSpreadsheet,
  Printer,
  X,
  ExternalLink,
  Building2,
  Calendar,
  Layers,
  FileCheck
} from 'lucide-react';
import { downloadReportCSV, printReportPDF, AUDIT_METADATA } from './auditExport';

interface AuditExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultReportType?: string;
}

export const REPORT_OPTIONS = [
  {
    id: 'templateA',
    label: 'Template A – Grant Midterm Report',
    standard: 'Donor Requirement (UN Women / Bilateral)',
    description: 'Budget vs Actual, burn rate indicators, activity deliverables, and variance analysis.',
    defaultPeriod: 'Jan – Jun 2025 (Midterm)',
    badge: 'Donor Certified',
  },
  {
    id: 'templateB',
    label: 'Template B – Finance Summary Report',
    standard: 'Trustees & Management Governance',
    description: 'Income breakdown, resource deployment, verified bank balances, and operational advances.',
    defaultPeriod: 'Q1 2026 (Jan – Mar)',
    badge: 'Management Review',
  },
  {
    id: 'templateC',
    label: 'Template C – Annual Audited Financial Statements',
    standard: 'CAMA 2020 / FRC Nigeria / IFRS for Nonprofits',
    description: 'Statement of Financial Position, 3-year performance trends, net assets, accounting policies, and audit notice.',
    defaultPeriod: 'Year Ended 31 Dec 2025',
    badge: 'Statutory Audit Draft',
  },
  {
    id: 'ledger',
    label: 'General Bookkeeping Ledger & Vouchers',
    standard: 'Internal Control & Reconciliations',
    description: 'Complete journal entries with Posted, Draft, and Voided statuses, vouchers, and timestamps.',
    defaultPeriod: 'FY 2026 Transaction Journal',
    badge: 'Detailed Ledger',
  },
  {
    id: 'grants',
    label: 'Donor Grants Performance & Utilisation Register',
    standard: 'Institutional Compliance',
    description: 'Active grant portfolios (UN Women, MacArthur, Ford, EU, Global Fund) with spend & burn tracking.',
    defaultPeriod: 'Active Grants Portfolio',
    badge: 'Portfolio Summary',
  },
  {
    id: 'fullPack',
    label: 'Consolidated Audit Dossier (All Schedules)',
    standard: 'Full External Audit Package',
    description: 'Bundles all financial statements, income schedules, grant registers, and journal logs in one structured export.',
    defaultPeriod: 'Consolidated 2025/2026',
    badge: 'Full Audit Package',
  },
];

export const AuditExportModal: React.FC<AuditExportModalProps> = ({
  isOpen,
  onClose,
  defaultReportType = 'templateA',
}) => {
  const [selectedReport, setSelectedReport] = useState<string>(defaultReportType);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentOption = REPORT_OPTIONS.find((r) => r.id === selectedReport) || REPORT_OPTIONS[0];

  const handleDownloadCSV = () => {
    downloadReportCSV(selectedReport);
    setDownloadSuccess('CSV Export downloaded successfully for audit analysis.');
    setTimeout(() => setDownloadSuccess(null), 4000);
  };

  const handlePrintPDF = () => {
    printReportPDF(selectedReport);
    setDownloadSuccess('Audit-ready PDF document opened in print preview window.');
    setTimeout(() => setDownloadSuccess(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#008751] px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Audit Report Exporter</h2>
              <p className="text-xs text-white/80">Export official non-profit financial reports to CSV and PDF</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/90 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Statutory Credential Banner */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <Building2 className="w-4 h-4 text-[#008751]" />
              <span className="font-bold text-slate-800">{AUDIT_METADATA.organization}</span>
              <span className="text-slate-400">•</span>
              <span className="font-mono text-slate-600">{AUDIT_METADATA.rcNumber}</span>
              <span className="text-slate-400">•</span>
              <span className="font-mono text-slate-600">TIN: {AUDIT_METADATA.tinNumber}</span>
            </div>
            <span className="bg-[#008751] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              CAMA 2020 Compliant
            </span>
          </div>

          {/* Report Selection Dropdown / Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Financial Report to Export:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {REPORT_OPTIONS.map((opt) => {
                const isSelected = selectedReport === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedReport(opt.id)}
                    className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#008751] bg-[#008751]/5 ring-2 ring-[#008751]/20 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-1">
                        <span className={`text-xs font-bold ${isSelected ? 'text-[#008751]' : 'text-slate-800'}`}>
                          {opt.label}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#008751] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">{opt.description}</p>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-100 text-[10px]">
                      <span className="text-slate-400">{opt.defaultPeriod}</span>
                      <span className="font-medium text-emerald-800 bg-emerald-100/70 px-1.5 py-0.5 rounded">
                        {opt.badge}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Report Summary Box */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 text-sm">{currentOption.label}</span>
              <span className="text-slate-500 font-mono text-[11px]">{currentOption.defaultPeriod}</span>
            </div>
            <p className="text-slate-600 text-[11px]">{currentOption.description}</p>
            <div className="pt-2 border-t border-slate-200/60 flex items-center gap-4 text-slate-500 text-[11px]">
              <div><strong className="text-slate-700">Standard:</strong> {currentOption.standard}</div>
              <div><strong className="text-slate-700">Currency:</strong> NGN (₦)</div>
              <div><strong className="text-slate-700">Status:</strong> Audit Ready</div>
            </div>
          </div>

          {/* Success Notification */}
          {downloadSuccess && (
            <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl p-3 text-xs flex items-center gap-2 animate-in fade-in">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{downloadSuccess}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500 text-center sm:text-left">
            Output includes digital verification hash &amp; auditor signature blocks.
          </p>
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {/* CSV Button */}
            <button
              onClick={handleDownloadCSV}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold shadow-sm transition active:scale-[0.98]"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Export CSV</span>
            </button>

            {/* PDF Button */}
            <button
              onClick={handlePrintPDF}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#008751] hover:bg-[#006b41] text-white text-xs font-bold shadow-sm transition active:scale-[0.98]"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface AuditExportBarProps {
  currentReportId?: string;
  onOpenModal: (reportId?: string) => void;
}

export const AuditExportBar: React.FC<AuditExportBarProps> = ({
  currentReportId = 'templateA',
  onOpenModal,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3.5 mb-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#008751] shrink-0">
          <FileCheck className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs sm:text-sm font-bold text-slate-800">Audit Export Suite</h4>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
              CAMA 2020 / Donor Format
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Export structured spreadsheets for external auditors or print verified PDF statements
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <button
          onClick={() => downloadReportCSV(currentReportId)}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
          title="Download active report as structured CSV"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
          <span>Export CSV</span>
        </button>

        <button
          onClick={() => printReportPDF(currentReportId)}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
          title="Print or save active report as PDF"
        >
          <Printer className="w-3.5 h-3.5 text-slate-700" />
          <span>Export PDF</span>
        </button>

        <button
          onClick={() => onOpenModal(currentReportId)}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#008751] hover:bg-[#006b41] text-white text-xs font-bold transition shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>All Reports</span>
        </button>
      </div>
    </div>
  );
};
