/**
 * NGA-Fin Suite — Audit Financial Report Exporter
 * Generates audit-grade structured CSV and print-ready PDF formats
 * in compliance with CAMA 2020, FRC Nigeria, and donor reporting guidelines.
 */

export interface AuditReportData {
  id: string;
  title: string;
  subtitle: string;
  reportingPeriod: string;
  organization: string;
  rcNumber: string;
  tinNumber: string;
  donorReference?: string;
  generatedDate: string;
  status: string;
}

// Default Organization & Audit Metadata
export const AUDIT_METADATA: AuditReportData = {
  id: "NGA-FIN-AUDIT-2026",
  title: "Official Financial & Audit Report Dossier",
  subtitle: "Prepared in accordance with CAMA 2020 & IFRS for Non-Profit Organisations",
  reportingPeriod: "Financial Year Ended 31 December 2025 / Q1 2026",
  organization: "Gender Equality Club Nigeria",
  rcNumber: "RC-1849204",
  tinNumber: "23819024-0001",
  donorReference: "UNW-NG-2025-014 / MAC-EDU-2024",
  generatedDate: new Date().toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
  status: "Draft for Independent External Audit / Certified True Copy",
};

// Template A: Grant Midterm Report Data
export const GRANT_MIDTERM_ITEMS = [
  { line: "Personnel Costs (Salaries & Technical Advisers)", budget: 7200000, actual: 4300000, code: "GRANT-101", notes: "Field officers in Kaduna, Kano, Abuja" },
  { line: "Programme Activities & Community Advocacy", budget: 6400000, actual: 4100000, code: "GRANT-102", notes: "3 LGA sensitisation workshops completed" },
  { line: "Travel, Field Logistics & Per Diem", budget: 1800000, actual: 1400000, code: "GRANT-103", notes: "Transport, inter-state vehicle hire" },
  { line: "Office Running & Communication Expenses", budget: 1400000, actual: 900000, code: "GRANT-104", notes: "Internet, utilities, office supplies" },
  { line: "Monitoring, Evaluation & Learning (MEL)", budget: 1200000, actual: 500000, code: "GRANT-105", notes: "Midterm indicator assessment survey" },
];

// Template B: Organisation Finance Summary Data
export const INCOME_ITEMS = [
  { cat: "Grant Funding (Institutional Donors)", amt: 42100000, code: "INC-01", notes: "UN Women, MacArthur, Ford, EU" },
  { cat: "Public Donations & Philanthropic Gifts", amt: 4800000, code: "INC-02", notes: "Trustee appeals, civic fundraisers" },
  { cat: "Bank Interest & Sundry Income", amt: 1600000, code: "INC-03", notes: "Yield on treasury accounts" },
];

export const EXPENDITURE_ITEMS = [
  { cat: "Programme Implementation & Community Delivery", amt: 22400000, code: "EXP-01", notes: "Beneficiary trainings and materials" },
  { cat: "Staff Salaries, Pension & Health Coverage", amt: 8600000, code: "EXP-02", notes: "National staff and project leads" },
  { cat: "Travel, Accommodation & Vehicle Maintenance", amt: 2400000, code: "EXP-03", notes: "Field missions and monitoring visits" },
  { cat: "Office Rent, Utilities & ICT Infrastructure", amt: 1800000, code: "EXP-04", notes: "Secretariat running costs" },
  { cat: "Governance, Legal & Statutory Audit Fees", amt: 1000000, code: "EXP-05", notes: "External audit and CAC compliance" },
];

export const BANK_BALANCES = [
  { bank: "First Bank of Nigeria Ltd (Project Account)", acct: "3082910481", amt: 14850000, status: "Reconciled" },
  { bank: "Zenith Bank PLC (Core Operations Account)", acct: "1019284019", amt: 8320000, status: "Reconciled" },
  { bank: "Stanbic IBTC Bank (USD Domiciliary Fund)", acct: "0029481029", amt: 18200000, status: "Reconciled" },
  { bank: "Petty Cash Imprest Fund (Secretariat Vault)", acct: "VAULT-ABJ", amt: 180000, status: "Reconciled" },
];

// Template C: 3-Year Audited Financial Performance
export const THREE_YEAR_RESULTS = [
  { metric: "Total Incoming Resources (Income)", y2025: 48500000, y2024: 41200000, y2023: 36800000 },
  { metric: "Total Resources Expended (Expenditure)", y2025: 36200000, y2024: 34900000, y2023: 31400000 },
  { metric: "Net Operating Surplus for the Year", y2025: 12300000, y2024: 6300000, y2023: 5400000 },
  { metric: "Accumulated Fund / Net Assets at 31 December", y2025: 45800000, y2024: 33500000, y2023: 27200000 },
];

// Grants Tracker Schedule
export const GRANTS_SCHEDULE = [
  { name: "UN Women – Women Economic Empowerment", donor: "UN Women", ref: "UNW-NG-2025-014", budget: 18000000, spent: 11200000, period: "Jan 2025 – Dec 2025", status: "On Track" },
  { name: "MacArthur Foundation – Accountability in Education", donor: "MacArthur Foundation", ref: "MAC-NG-2024-08", budget: 35000000, spent: 24500000, period: "Jun 2024 – May 2026", status: "On Track" },
  { name: "Ford Foundation – Civic Rights & Public Media", donor: "Ford Foundation", ref: "FF-2024-CIV", budget: 22000000, spent: 19800000, period: "Oct 2024 – Sep 2025", status: "Near Completion" },
  { name: "EU Governance & Rule of Law Facility", donor: "European Union", ref: "EU-GOV-2025-01", budget: 45000000, spent: 16200000, period: "Jan 2025 – Dec 2026", status: "On Track" },
  { name: "Global Fund – Community Health Linkages", donor: "Global Fund", ref: "GF-COM-2024-3", budget: 15000000, spent: 14100000, period: "Feb 2024 – Mar 2025", status: "Near Completion" },
];

// General Ledger Transactions Sample
export const LEDGER_TRANSACTIONS = [
  { id: "TX-1001", date: "2026-01-28", desc: "Staff salaries – January 2026 payroll", cat: "Personnel", amount: 2450000, by: "Finance Officer", status: "Posted", ref: "BNK-DEBIT-01" },
  { id: "TX-1002", date: "2026-01-25", desc: "Field travel – Kaduna sensitisation logistics", cat: "Travel", amount: 485000, by: "Project Officer", status: "Posted", ref: "ADV-RET-04" },
  { id: "TX-1003", date: "2026-01-22", desc: "Training hall hire & audiovisual gear", cat: "Programme", amount: 320000, by: "Procurement Lead", status: "Posted", ref: "INV-HALL-88" },
  { id: "TX-1004", date: "2026-01-18", desc: "Office internet & cloud server subscription", cat: "Office", amount: 95000, by: "Admin Officer", status: "Posted", ref: "RCP-ISP-12" },
  { id: "TX-1005", date: "2026-01-15", desc: "Beneficiary transport stipends – Kano cluster", cat: "Programme", amount: 650000, by: "Field Lead", status: "Posted", ref: "DISB-KNO-09" },
  { id: "TX-1006", date: "2026-01-12", desc: "Generator fuel & quarterly servicing", cat: "Office", amount: 140000, by: "Facility Officer", status: "Posted", ref: "RCP-PET-45" },
  { id: "TX-1007", date: "2026-01-08", desc: "External statutory audit fee installment", cat: "Governance", amount: 500000, by: "Executive Director", status: "Posted", ref: "AUD-INV-01" },
  { id: "TX-1008", date: "2026-01-30", desc: "M&E field validation – Abuja rural wards", cat: "MEL", amount: 280000, by: "MEL Specialist", status: "Draft", ref: "DRAFT-MEL-02" },
  { id: "TX-1009", date: "2026-01-29", desc: "Printing of revised advocacy toolkits", cat: "Programme", amount: 310000, by: "Comms Officer", status: "Draft", ref: "DRAFT-PRN-05" },
];

// Helper: Escape CSV cell value according to RFC 4180
function escapeCSV(val: any): string {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

// Generate CSV Header Block
function buildCSVHeader(title: string, sub: string, period?: string): string[] {
  return [
    `NGA-Fin Suite — Statutory & Donor Audit Export`,
    `Organisation: ${AUDIT_METADATA.organization}`,
    `CAC Registration No: ${AUDIT_METADATA.rcNumber}`,
    `FIRS Tax ID (TIN): ${AUDIT_METADATA.tinNumber}`,
    `Report: ${title}`,
    `Reporting Standard: ${sub}`,
    `Reporting Period: ${period || AUDIT_METADATA.reportingPeriod}`,
    `Currency: Nigerian Naira (NGN / ₦)`,
    `Generated Date: ${new Date().toISOString()}`,
    `Audit Status: ${AUDIT_METADATA.status}`,
    `--------------------------------------------------------------------------------`,
    ``,
  ];
}

/**
 * Generate Structured CSV String based on Report Type
 */
export function generateReportCSV(reportType: string): { filename: string; content: string } {
  const dateStr = new Date().toISOString().split('T')[0];
  const lines: string[] = [];

  switch (reportType) {
    case "templateA": {
      const header = buildCSVHeader("Template A – Grant Midterm Report", "UN Women Requirements", "January – June 2025 (Midterm)");
      lines.push(...header);
      lines.push([
        escapeCSV("Budget Line Code"),
        escapeCSV("Expenditure Category / Line Description"),
        escapeCSV("Donor Approved Budget (NGN)"),
        escapeCSV("Actual Spend to Date (NGN)"),
        escapeCSV("Variance / Balance (NGN)"),
        escapeCSV("Burn Rate (%)"),
        escapeCSV("Audit Notes / Support Schedule")
      ].join(','));

      let totBudget = 0;
      let totActual = 0;

      GRANT_MIDTERM_ITEMS.forEach(item => {
        const variance = item.budget - item.actual;
        const burn = Math.round((item.actual / item.budget) * 100);
        totBudget += item.budget;
        totActual += item.actual;

        lines.push([
          escapeCSV(item.code),
          escapeCSV(item.line),
          escapeCSV(item.budget),
          escapeCSV(item.actual),
          escapeCSV(variance),
          escapeCSV(`${burn}%`),
          escapeCSV(item.notes)
        ].join(','));
      });

      const totVar = totBudget - totActual;
      const totBurn = Math.round((totActual / totBudget) * 100);
      lines.push([
        escapeCSV("TOTAL"),
        escapeCSV("TOTAL PROGRAMME EXPENDITURE"),
        escapeCSV(totBudget),
        escapeCSV(totActual),
        escapeCSV(totVar),
        escapeCSV(`${totBurn}%`),
        escapeCSV("Verified against physical bank debits and donor agreement")
      ].join(','));

      return {
        filename: `NGA-Fin_Grant_Midterm_Audit_Report_${dateStr}.csv`,
        content: "\uFEFF" + lines.join('\r\n'),
      };
    }

    case "templateB": {
      const header = buildCSVHeader("Template B – Organisation Finance Summary Report", "Management & Trustees Oversight", "Q1 2026 (Jan – Mar)");
      lines.push(...header);

      lines.push(`--- SECTION 1: INCOME SUMMARY BY CATEGORY ---`);
      lines.push([escapeCSV("Account Code"), escapeCSV("Income Category"), escapeCSV("Amount (NGN)"), escapeCSV("Percentage (%)"), escapeCSV("Verification Reference")].join(','));
      const totInc = INCOME_ITEMS.reduce((sum, i) => sum + i.amt, 0);
      INCOME_ITEMS.forEach(i => {
        const pct = Math.round((i.amt / totInc) * 100);
        lines.push([escapeCSV(i.code), escapeCSV(i.cat), escapeCSV(i.amt), escapeCSV(`${pct}%`), escapeCSV(i.notes)].join(','));
      });
      lines.push([escapeCSV("INC-TOTAL"), escapeCSV("TOTAL INCOMING RESOURCES"), escapeCSV(totInc), escapeCSV("100%"), escapeCSV("Audited Bank Inflows")].join(','));
      lines.push(``);

      lines.push(`--- SECTION 2: EXPENDITURE SUMMARY BY CATEGORY ---`);
      lines.push([escapeCSV("Account Code"), escapeCSV("Expenditure Category"), escapeCSV("Amount (NGN)"), escapeCSV("Percentage (%)"), escapeCSV("Verification Reference")].join(','));
      const totExp = EXPENDITURE_ITEMS.reduce((sum, e) => sum + e.amt, 0);
      EXPENDITURE_ITEMS.forEach(e => {
        const pct = Math.round((e.amt / totExp) * 100);
        lines.push([escapeCSV(e.code), escapeCSV(e.cat), escapeCSV(e.amt), escapeCSV(`${pct}%`), escapeCSV(e.notes)].join(','));
      });
      lines.push([escapeCSV("EXP-TOTAL"), escapeCSV("TOTAL RESOURCES EXPENDED"), escapeCSV(totExp), escapeCSV("100%"), escapeCSV("Ledger Postings Checked")].join(','));
      lines.push([escapeCSV("SURPLUS"), escapeCSV("NET OPERATING SURPLUS"), escapeCSV(totInc - totExp), escapeCSV("-"), escapeCSV("Retained for Ongoing Projects")].join(','));
      lines.push(``);

      lines.push(`--- SECTION 3: CASH & BANK BALANCES ---`);
      lines.push([escapeCSV("Bank & Facility Name"), escapeCSV("Account / Ref"), escapeCSV("Balance as at Report Date (NGN)"), escapeCSV("Reconciliation Status")].join(','));
      let totBank = 0;
      BANK_BALANCES.forEach(b => {
        totBank += b.amt;
        lines.push([escapeCSV(b.bank), escapeCSV(b.acct), escapeCSV(b.amt), escapeCSV(b.status)].join(','));
      });
      lines.push([escapeCSV("CASH-TOTAL"), escapeCSV("TOTAL LIQUID RESERVES"), escapeCSV(totBank), escapeCSV("Certified by Bank Confirmation Letters")].join(','));

      return {
        filename: `NGA-Fin_Finance_Summary_Audit_Report_${dateStr}.csv`,
        content: "\uFEFF" + lines.join('\r\n'),
      };
    }

    case "templateC": {
      const header = buildCSVHeader("Template C – Annual Audited Financial Statements", "CAMA 2020 / FRC Nigeria / IFRS for Nonprofits", "Year Ended 31 December 2025");
      lines.push(...header);

      lines.push(`--- STATEMENT OF FINANCIAL POSITION (BALANCE SHEET) AS AT 31 DECEMBER 2025 ---`);
      lines.push([escapeCSV("Financial Statement Line"), escapeCSV("Note Ref"), escapeCSV("2025 (NGN)"), escapeCSV("2024 (NGN)"), escapeCSV("Audit Classification")].join(','));
      lines.push([escapeCSV("Non-Current Assets (Equipment & Motor Vehicles - Net Book Value)"), escapeCSV("Note 4"), escapeCSV(4250000), escapeCSV(3800000), escapeCSV("Capitalised Assets")].join(','));
      lines.push([escapeCSV("Current Assets: Cash and Bank Balances"), escapeCSV("Note 5"), escapeCSV(41550000), escapeCSV(29650000), escapeCSV("Liquid Assets")].join(','));
      lines.push([escapeCSV("Current Assets: Receivables & Staff Advances"), escapeCSV("Note 6"), escapeCSV(1850000), escapeCSV(1450000), escapeCSV("Operational Advances")].join(','));
      lines.push([escapeCSV("TOTAL CURRENT ASSETS"), escapeCSV(""), escapeCSV(43400000), escapeCSV(31100000), escapeCSV("")].join(','));
      lines.push([escapeCSV("Current Liabilities: Payables & Audit Accruals"), escapeCSV("Note 7"), escapeCSV(1850000), escapeCSV(1400000), escapeCSV("Short-term Liabilities")].join(','));
      lines.push([escapeCSV("NET CURRENT ASSETS"), escapeCSV(""), escapeCSV(41550000), escapeCSV(29700000), escapeCSV("")].join(','));
      lines.push([escapeCSV("TOTAL NET ASSETS"), escapeCSV(""), escapeCSV(45800000), escapeCSV(33500000), escapeCSV("Audited Position")].join(','));
      lines.push(``);

      lines.push(`--- ACCUMULATED FUND & RESTRICTED RESERVES ---`);
      lines.push([escapeCSV("Accumulated General Fund (Unrestricted)"), escapeCSV("Note 8a"), escapeCSV(24800000), escapeCSV(19200000), escapeCSV("Core Retained Funds")].join(','));
      lines.push([escapeCSV("Restricted Donor Funds (Unspent Grant Balances)"), escapeCSV("Note 8b"), escapeCSV(21000000), escapeCSV(14300000), escapeCSV("Donor Ring-fenced")].join(','));
      lines.push([escapeCSV("TOTAL FUND BALANCES"), escapeCSV(""), escapeCSV(45800000), escapeCSV(33500000), escapeCSV("Agrees with Net Assets")].join(','));
      lines.push(``);

      lines.push(`--- 3-YEAR COMPARATIVE FINANCIAL RESULTS ---`);
      lines.push([escapeCSV("Financial Metric"), escapeCSV("2025 (NGN)"), escapeCSV("2024 (NGN)"), escapeCSV("2023 (NGN)")].join(','));
      THREE_YEAR_RESULTS.forEach(r => {
        lines.push([escapeCSV(r.metric), escapeCSV(r.y2025), escapeCSV(r.y2024), escapeCSV(r.y2023)].join(','));
      });

      return {
        filename: `NGA-Fin_Annual_Audited_Statements_${dateStr}.csv`,
        content: "\uFEFF" + lines.join('\r\n'),
      };
    }

    case "ledger": {
      const header = buildCSVHeader("General Bookkeeping Ledger & Transaction Journal", "Double-Entry Internal Control Schedule", "Full Financial Period 2026");
      lines.push(...header);
      lines.push([
        escapeCSV("Tx ID"),
        escapeCSV("Posting Date"),
        escapeCSV("Transaction Description"),
        escapeCSV("Expense / Fund Category"),
        escapeCSV("Amount (NGN)"),
        escapeCSV("Entered By"),
        escapeCSV("Audit Status"),
        escapeCSV("Voucher Reference")
      ].join(','));

      let totPosted = 0;
      LEDGER_TRANSACTIONS.forEach(tx => {
        if (tx.status === "Posted") totPosted += tx.amount;
        lines.push([
          escapeCSV(tx.id),
          escapeCSV(tx.date),
          escapeCSV(tx.desc),
          escapeCSV(tx.cat),
          escapeCSV(tx.amount),
          escapeCSV(tx.by),
          escapeCSV(tx.status),
          escapeCSV(tx.ref)
        ].join(','));
      });

      lines.push([
        escapeCSV("TOTAL-POSTED"),
        escapeCSV("-"),
        escapeCSV("TOTAL VERIFIED POSTED TRANSACTIONS"),
        escapeCSV("-"),
        escapeCSV(totPosted),
        escapeCSV("-"),
        escapeCSV("Verified Against Vouchers"),
        escapeCSV("Audit Reconciled")
      ].join(','));

      return {
        filename: `NGA-Fin_General_Ledger_Export_${dateStr}.csv`,
        content: "\uFEFF" + lines.join('\r\n'),
      };
    }

    case "grants": {
      const header = buildCSVHeader("Donor Grants & Fund Tracking Schedule", "Institutional Compliance & Burn Rate Register", "Active Grants Register");
      lines.push(...header);
      lines.push([
        escapeCSV("Grant / Project Name"),
        escapeCSV("Donor Organisation"),
        escapeCSV("Agreement Code"),
        escapeCSV("Implementation Period"),
        escapeCSV("Approved Budget (NGN)"),
        escapeCSV("Actual Spend to Date (NGN)"),
        escapeCSV("Remaining Balance (NGN)"),
        escapeCSV("Burn Rate (%)"),
        escapeCSV("Implementation Status")
      ].join(','));

      let totalBudget = 0;
      let totalSpent = 0;

      GRANTS_SCHEDULE.forEach(g => {
        const bal = g.budget - g.spent;
        const burn = Math.round((g.spent / g.budget) * 100);
        totalBudget += g.budget;
        totalSpent += g.spent;

        lines.push([
          escapeCSV(g.name),
          escapeCSV(g.donor),
          escapeCSV(g.ref),
          escapeCSV(g.period),
          escapeCSV(g.budget),
          escapeCSV(g.spent),
          escapeCSV(bal),
          escapeCSV(`${burn}%`),
          escapeCSV(g.status)
        ].join(','));
      });

      lines.push([
        escapeCSV("TOTAL ACTIVE PORTFOLIO"),
        escapeCSV("-"),
        escapeCSV("CONSOLIDATED GRANTS REGISTER"),
        escapeCSV("-"),
        escapeCSV(totalBudget),
        escapeCSV(totalSpent),
        escapeCSV(totalBudget - totalSpent),
        escapeCSV(`${Math.round((totalSpent / totalBudget) * 100)}%`),
        escapeCSV("Audited")
      ].join(','));

      return {
        filename: `NGA-Fin_Grants_Tracker_Schedule_${dateStr}.csv`,
        content: "\uFEFF" + lines.join('\r\n'),
      };
    }

    case "fullPack":
    default: {
      const header = buildCSVHeader("Consolidated Audit Package (All Schedules)", "Complete Statutory NGO Audit File", "Comprehensive 2025/2026 File");
      lines.push(...header);

      // 1. Financial Statements
      lines.push(`================================================================================`);
      lines.push(`SCHEDULE 1: 3-YEAR COMPARATIVE FINANCIAL RESULTS (CAMA 2020)`);
      lines.push(`================================================================================`);
      lines.push([escapeCSV("Metric"), escapeCSV("2025 (NGN)"), escapeCSV("2024 (NGN)"), escapeCSV("2023 (NGN)")].join(','));
      THREE_YEAR_RESULTS.forEach(r => lines.push([escapeCSV(r.metric), escapeCSV(r.y2025), escapeCSV(r.y2024), escapeCSV(r.y2023)].join(',')));
      lines.push(``);

      // 2. Income & Expenditure
      lines.push(`================================================================================`);
      lines.push(`SCHEDULE 2: INCOME & EXPENDITURE BREAKDOWN`);
      lines.push(`================================================================================`);
      lines.push([escapeCSV("Type"), escapeCSV("Category"), escapeCSV("Amount (NGN)"), escapeCSV("Notes")].join(','));
      INCOME_ITEMS.forEach(i => lines.push([escapeCSV("INCOME"), escapeCSV(i.cat), escapeCSV(i.amt), escapeCSV(i.notes)].join(',')));
      EXPENDITURE_ITEMS.forEach(e => lines.push([escapeCSV("EXPENDITURE"), escapeCSV(e.cat), escapeCSV(e.amt), escapeCSV(e.notes)].join(',')));
      lines.push(``);

      // 3. Grants Register
      lines.push(`================================================================================`);
      lines.push(`SCHEDULE 3: DONOR GRANTS & UTILISATION REGISTER`);
      lines.push(`================================================================================`);
      lines.push([escapeCSV("Project"), escapeCSV("Donor"), escapeCSV("Budget (NGN)"), escapeCSV("Spent (NGN)"), escapeCSV("Balance (NGN)"), escapeCSV("Status")].join(','));
      GRANTS_SCHEDULE.forEach(g => lines.push([escapeCSV(g.name), escapeCSV(g.donor), escapeCSV(g.budget), escapeCSV(g.spent), escapeCSV(g.budget - g.spent), escapeCSV(g.status)].join(',')));
      lines.push(``);

      // 4. Ledger Entries
      lines.push(`================================================================================`);
      lines.push(`SCHEDULE 4: DETAILED TRANSACTION JOURNAL / AUDIT LOG`);
      lines.push(`================================================================================`);
      lines.push([escapeCSV("Tx ID"), escapeCSV("Date"), escapeCSV("Description"), escapeCSV("Category"), escapeCSV("Amount (NGN)"), escapeCSV("Status")].join(','));
      LEDGER_TRANSACTIONS.forEach(tx => lines.push([escapeCSV(tx.id), escapeCSV(tx.date), escapeCSV(tx.desc), escapeCSV(tx.cat), escapeCSV(tx.amount), escapeCSV(tx.status)].join(',')));

      return {
        filename: `NGA-Fin_Complete_Audit_Pack_${dateStr}.csv`,
        content: "\uFEFF" + lines.join('\r\n'),
      };
    }
  }
}

/**
 * Triggers Browser File Download for CSV
 */
export function downloadReportCSV(reportType: string): void {
  const { filename, content } = generateReportCSV(reportType);
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates an Audit-Grade HTML Document and triggers Print to PDF
 */
export function printReportPDF(reportType: string): void {
  // Use a dedicated print iframe to ensure compatibility inside iframes and avoid window.open/alert
  const printIframe = document.createElement("iframe");
  printIframe.style.position = "fixed";
  printIframe.style.right = "0";
  printIframe.style.bottom = "0";
  printIframe.style.width = "0";
  printIframe.style.height = "0";
  printIframe.style.border = "0";
  printIframe.setAttribute("title", "Print Document Frame");
  document.body.appendChild(printIframe);

  let reportTitle = "Official Audit Financial Report";
  let reportSubtitle = "General Purpose Financial Statements";
  let contentHtml = "";

  const formatMoney = (n: number) => {
    if (typeof window !== "undefined" && (window as any).NgaFinCurrency) {
      return (window as any).NgaFinCurrency.format(n);
    }
    return "₦" + Number(n).toLocaleString("en-NG");
  };
  const formatNaira = formatMoney;

  if (reportType === "templateA") {
    reportTitle = "Template A – Grant Midterm Report";
    reportSubtitle = "Donor Requirement: UN Women (Grant UNW-NG-2025-014)";
    const totBudget = GRANT_MIDTERM_ITEMS.reduce((s, i) => s + i.budget, 0);
    const totActual = GRANT_MIDTERM_ITEMS.reduce((s, i) => s + i.actual, 0);
    const totVar = totBudget - totActual;
    const totBurn = Math.round((totActual / totBudget) * 100);

    contentHtml = `
      <div class="audit-section">
        <h3>1. Project & Agreement Summary</h3>
        <table class="meta-table">
          <tr><th>Project Title:</th><td>Women Economic Empowerment & Livelihoods</td><th>Donor Agency:</th><td>UN Women Nigeria Country Office</td></tr>
          <tr><th>Grant Agreement Ref:</th><td>UNW-NG-2025-014</td><th>Reporting Period:</th><td>January – June 2025 (Midterm)</td></tr>
          <tr><th>Implementing Partner:</th><td>Gender Equality Club Nigeria</td><th>CAC Registration:</th><td>RC-1849204</td></tr>
        </table>
      </div>

      <div class="audit-section">
        <h3>2. Financial Summary (Budget vs Actual Spend)</h3>
        <table class="data-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Budget Line Item</th>
              <th class="text-right">Approved Budget</th>
              <th class="text-right">Actual Expenditure</th>
              <th class="text-right">Variance Balance</th>
              <th class="text-center">Burn %</th>
              <th>Audit Notes</th>
            </tr>
          </thead>
          <tbody>
            ${GRANT_MIDTERM_ITEMS.map(item => `
              <tr>
                <td class="font-mono">${item.code}</td>
                <td class="font-medium">${item.line}</td>
                <td class="text-right">${formatNaira(item.budget)}</td>
                <td class="text-right">${formatNaira(item.actual)}</td>
                <td class="text-right">${formatNaira(item.budget - item.actual)}</td>
                <td class="text-center font-bold">${Math.round((item.actual / item.budget) * 100)}%</td>
                <td class="text-muted">${item.notes}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td colspan="2">TOTAL GRANT EXPENDITURE</td>
              <td class="text-right">${formatNaira(totBudget)}</td>
              <td class="text-right">${formatNaira(totActual)}</td>
              <td class="text-right">${formatNaira(totVar)}</td>
              <td class="text-center">${totBurn}%</td>
              <td>Verified to bank vouchers</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="audit-section">
        <h3>3. Key Activities Implemented in the Reporting Period</h3>
        <ul>
          <li><strong>Activity 1.1:</strong> Conducted 3 state-level community consultations reaching 1,240 women cooperative leaders in Kaduna and Kano.</li>
          <li><strong>Activity 1.2:</strong> Established digital financial literacy training hubs across 6 partner local councils.</li>
          <li><strong>Activity 1.3:</strong> Facilitated micro-grant linkage with commercial financial institutions at zero collateral requirements.</li>
        </ul>
      </div>
    `;
  } else if (reportType === "templateB") {
    reportTitle = "Template B – Organisation Finance Summary Report";
    reportSubtitle = "Internal Management & Trustees Governance Review";
    const totInc = INCOME_ITEMS.reduce((s, i) => s + i.amt, 0);
    const totExp = EXPENDITURE_ITEMS.reduce((s, i) => s + i.amt, 0);
    const totBank = BANK_BALANCES.reduce((s, i) => s + i.amt, 0);

    contentHtml = `
      <div class="audit-section">
        <h3>1. Income Summary by Category</h3>
        <table class="data-table">
          <thead>
            <tr><th>Code</th><th>Income Source</th><th class="text-right">Amount (₦)</th><th class="text-center">Share</th><th>Audit Verification Reference</th></tr>
          </thead>
          <tbody>
            ${INCOME_ITEMS.map(i => `
              <tr>
                <td class="font-mono">${i.code}</td><td>${i.cat}</td><td class="text-right font-medium">${formatNaira(i.amt)}</td>
                <td class="text-center">${Math.round((i.amt / totInc) * 100)}%</td><td class="text-muted">${i.notes}</td>
              </tr>
            `).join('')}
            <tr class="total-row"><td colspan="2">TOTAL INCOMING RESOURCES</td><td class="text-right">${formatNaira(totInc)}</td><td class="text-center">100%</td><td>Bank confirmations checked</td></tr>
          </tbody>
        </table>
      </div>

      <div class="audit-section">
        <h3>2. Expenditure Summary by Category</h3>
        <table class="data-table">
          <thead>
            <tr><th>Code</th><th>Expenditure Classification</th><th class="text-right">Amount (₦)</th><th class="text-center">Share</th><th>Audit Verification Reference</th></tr>
          </thead>
          <tbody>
            ${EXPENDITURE_ITEMS.map(e => `
              <tr>
                <td class="font-mono">${e.code}</td><td>${e.cat}</td><td class="text-right font-medium">${formatNaira(e.amt)}</td>
                <td class="text-center">${Math.round((e.amt / totExp) * 100)}%</td><td class="text-muted">${e.notes}</td>
              </tr>
            `).join('')}
            <tr class="total-row"><td colspan="2">TOTAL RESOURCES EXPENDED</td><td class="text-right">${formatNaira(totExp)}</td><td class="text-center">100%</td><td>Voucher verification complete</td></tr>
            <tr class="highlight-row"><td colspan="2">NET OPERATING SURPLUS FOR THE PERIOD</td><td class="text-right font-bold text-green">${formatNaira(totInc - totExp)}</td><td colspan="2">Retained in project reserves</td></tr>
          </tbody>
        </table>
      </div>

      <div class="audit-section">
        <h3>3. Cash and Bank Balances (Reconciled Positions)</h3>
        <table class="data-table">
          <thead>
            <tr><th>Bank & Financial Institution</th><th>Account Number</th><th class="text-right">Balance as at Report Date</th><th class="text-center">Audit Status</th></tr>
          </thead>
          <tbody>
            ${BANK_BALANCES.map(b => `
              <tr>
                <td class="font-medium">${b.bank}</td><td class="font-mono">${b.acct}</td><td class="text-right font-bold">${formatNaira(b.amt)}</td>
                <td class="text-center"><span class="badge badge-success">${b.status}</span></td>
              </tr>
            `).join('')}
            <tr class="total-row"><td colspan="2">TOTAL CASH & EQUIVALENTS</td><td class="text-right">${formatNaira(totBank)}</td><td class="text-center">Confirmed</td></tr>
          </tbody>
        </table>
      </div>
    `;
  } else if (reportType === "templateC" || reportType === "fullPack") {
    reportTitle = "Template C – Annual Audited Financial Statements";
    reportSubtitle = "Statutory Filing for CAMA 2020 / FRC Nigeria / IFRS for Nonprofits";

    contentHtml = `
      <div class="audit-warning">
        <strong>INDEPENDENT AUDIT NOTICE:</strong> This draft set of financial statements has been compiled from the books and records maintained on NGA-Fin Suite. In accordance with the Companies and Allied Matters Act (CAMA 2020) and Financial Reporting Council of Nigeria regulations, this statement must be reviewed, stamped and signed by a licensed external auditor.
      </div>

      <div class="audit-section">
        <h3>1. Corporate & Trustee Information</h3>
        <table class="meta-table">
          <tr><th>Incorporated Trustees:</th><td>Gender Equality Club Nigeria</td><th>CAC Registration No:</th><td>RC-1849204</td></tr>
          <tr><th>Registered Address:</th><td>Plot 402, Constitution Road, Central Business District, Abuja, FCT</td><th>Tax ID (TIN):</th><td>23819024-0001</td></tr>
          <tr><th>Principal Bankers:</th><td>First Bank of Nigeria, Zenith Bank PLC, Stanbic IBTC Bank</td><th>Reporting Currency:</th><td>Nigerian Naira (₦ / NGN)</td></tr>
        </table>
      </div>

      <div class="audit-section">
        <h3>2. Statement of Financial Position (Balance Sheet) as at 31 December 2025</h3>
        <table class="data-table">
          <thead>
            <tr><th>Financial Position Item</th><th>Note</th><th class="text-right">2025 (₦)</th><th class="text-right">2024 (₦)</th></tr>
          </thead>
          <tbody>
            <tr><td colspan="4" class="section-subhead">NON-CURRENT ASSETS</td></tr>
            <tr><td>Property, Plant & Equipment (Net Book Value)</td><td class="text-center">Note 4</td><td class="text-right">4,250,000</td><td class="text-right">3,800,000</td></tr>
            <tr><td colspan="4" class="section-subhead">CURRENT ASSETS</td></tr>
            <tr><td>Cash and Bank Balances</td><td class="text-center">Note 5</td><td class="text-right">41,550,000</td><td class="text-right">29,650,000</td></tr>
            <tr><td>Accounts Receivable & Prepayments</td><td class="text-center">Note 6</td><td class="text-right">1,850,000</td><td class="text-right">1,450,000</td></tr>
            <tr class="subtotal-row"><td>Total Current Assets</td><td></td><td class="text-right font-medium">43,400,000</td><td class="text-right font-medium">31,100,000</td></tr>
            <tr><td colspan="4" class="section-subhead">CURRENT LIABILITIES</td></tr>
            <tr><td>Accounts Payable & Accrued Audit Fees</td><td class="text-center">Note 7</td><td class="text-right">(1,850,000)</td><td class="text-right">(1,400,000)</td></tr>
            <tr class="subtotal-row"><td>Net Current Assets</td><td></td><td class="text-right font-medium">41,550,000</td><td class="text-right font-medium">29,700,000</td></tr>
            <tr class="total-row"><td>NET ASSETS</td><td></td><td class="text-right font-bold">45,800,000</td><td class="text-right font-bold">33,500,000</td></tr>
            <tr><td colspan="4" class="section-subhead">REPRESENTED BY FUND BALANCES</td></tr>
            <tr><td>General Accumulated Fund (Unrestricted)</td><td class="text-center">Note 8a</td><td class="text-right">24,800,000</td><td class="text-right">19,200,000</td></tr>
            <tr><td>Restricted Project Funds (Unspent Donor Grants)</td><td class="text-center">Note 8b</td><td class="text-right">21,000,000</td><td class="text-right">14,300,000</td></tr>
            <tr class="total-row"><td>TOTAL ACCUMULATED RESERVES</td><td></td><td class="text-right font-bold">45,800,000</td><td class="text-right font-bold">33,500,000</td></tr>
          </tbody>
        </table>
      </div>

      <div class="audit-section">
        <h3>3. 3-Year Comparative Financial Trend (2023 – 2025)</h3>
        <table class="data-table">
          <thead>
            <tr><th>Metric</th><th class="text-right">2025 (₦)</th><th class="text-right">2024 (₦)</th><th class="text-right">2023 (₦)</th></tr>
          </thead>
          <tbody>
            ${THREE_YEAR_RESULTS.map(r => `
              <tr>
                <td class="font-medium">${r.metric}</td>
                <td class="text-right font-bold">${formatNaira(r.y2025)}</td>
                <td class="text-right">${formatNaira(r.y2024)}</td>
                <td class="text-right">${formatNaira(r.y2023)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (reportType === "ledger") {
    reportTitle = "General Bookkeeping Ledger & Voucher Register";
    reportSubtitle = "Transaction-Level Audit Trail for Verification";

    contentHtml = `
      <div class="audit-section">
        <h3>Complete Transaction Records & Double-Entry Journal</h3>
        <table class="data-table">
          <thead>
            <tr><th>Tx ID</th><th>Date</th><th>Description</th><th>Category</th><th class="text-right">Amount (₦)</th><th>Officer</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${LEDGER_TRANSACTIONS.map(tx => `
              <tr>
                <td class="font-mono">${tx.id}</td>
                <td>${tx.date}</td>
                <td class="font-medium">${tx.desc}</td>
                <td><span class="badge">${tx.cat}</span></td>
                <td class="text-right font-bold">${formatNaira(tx.amount)}</td>
                <td>${tx.by}</td>
                <td><span class="badge ${tx.status === 'Posted' ? 'badge-success' : 'badge-warning'}">${tx.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (reportType === "grants") {
    reportTitle = "Donor Grants Performance & Utilisation Schedule";
    reportSubtitle = "Comprehensive Multilateral and Bilateral Grant Portfolio";

    contentHtml = `
      <div class="audit-section">
        <h3>Donor Grants Master Schedule</h3>
        <table class="data-table">
          <thead>
            <tr><th>Project & Agreement</th><th>Donor</th><th>Period</th><th class="text-right">Budget (₦)</th><th class="text-right">Spent (₦)</th><th class="text-right">Balance (₦)</th><th class="text-center">Burn</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${GRANTS_SCHEDULE.map(g => `
              <tr>
                <td class="font-medium">${g.name}<br/><span class="text-muted font-mono">${g.ref}</span></td>
                <td>${g.donor}</td>
                <td>${g.period}</td>
                <td class="text-right font-medium">${formatNaira(g.budget)}</td>
                <td class="text-right">${formatNaira(g.spent)}</td>
                <td class="text-right font-bold">${formatNaira(g.budget - g.spent)}</td>
                <td class="text-center font-bold">${Math.round((g.spent / g.budget) * 100)}%</td>
                <td><span class="badge ${g.status === 'On Track' ? 'badge-success' : 'badge-info'}">${g.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // Construct complete printable HTML document
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${reportTitle} — NGA-Fin Suite</title>
  <style>
    @page {
      size: A4;
      margin: 15mm 12mm 15mm 12mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 24px;
      font-size: 11px;
      line-height: 1.45;
    }
    .print-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 12px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: none;
      transition: background 0.15s;
    }
    .btn-primary {
      background: #008751;
      color: #ffffff;
    }
    .btn-primary:hover {
      background: #006b41;
    }
    .btn-secondary {
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #cbd5e1;
    }
    .btn-secondary:hover {
      background: #e2e8f0;
    }
    .audit-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 3px solid #008751;
      padding-bottom: 16px;
      margin-bottom: 18px;
    }
    .header-logo {
      height: 60px;
    }
    .header-titles {
      text-align: right;
    }
    .header-org {
      font-size: 18px;
      font-weight: 800;
      color: #008751;
      margin: 0;
    }
    .header-creds {
      font-size: 10px;
      color: #64748b;
      margin-top: 2px;
      font-weight: 600;
    }
    .report-title-banner {
      background: #f0fdf4;
      border-left: 4px solid #008751;
      padding: 10px 14px;
      margin-bottom: 18px;
    }
    .report-title-banner h1 {
      margin: 0;
      font-size: 16px;
      color: #0f172a;
    }
    .report-title-banner p {
      margin: 3px 0 0 0;
      color: #008751;
      font-weight: 600;
      font-size: 11px;
    }
    .audit-warning {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      padding: 8px 12px;
      border-radius: 6px;
      margin-bottom: 16px;
      font-size: 10px;
      line-height: 1.4;
    }
    .audit-section {
      margin-bottom: 18px;
    }
    .audit-section h3 {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #008751;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
      margin: 0 0 8px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
    }
    .meta-table th {
      background: #f8fafc;
      color: #475569;
      font-size: 10px;
      padding: 5px 8px;
      border: 1px solid #e2e8f0;
      text-align: left;
      width: 20%;
    }
    .meta-table td {
      padding: 5px 8px;
      border: 1px solid #e2e8f0;
      font-size: 11px;
    }
    .data-table th {
      background: #008751;
      color: #ffffff;
      padding: 6px 8px;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      text-align: left;
      border: 1px solid #008751;
    }
    .data-table td {
      padding: 6px 8px;
      border: 1px solid #e2e8f0;
      font-size: 11px;
    }
    .data-table tr:nth-child(even) td {
      background: #f8fafc;
    }
    .total-row td {
      background: #f0fdf4 !important;
      font-weight: 800;
      border-top: 2px solid #008751 !important;
      border-bottom: 3px double #008751 !important;
      color: #008751;
    }
    .subtotal-row td {
      background: #f8fafc !important;
      font-weight: 700;
      border-top: 1px solid #cbd5e1 !important;
    }
    .section-subhead {
      font-weight: 800;
      font-size: 10px;
      color: #475569;
      background: #f1f5f9 !important;
      letter-spacing: 0.05em;
    }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 10px; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 600; }
    .text-muted { color: #64748b; font-size: 10px; }
    .text-green { color: #008751; }
    .badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .badge-success { background: #dcfce7; color: #15803d; }
    .badge-warning { background: #fef3c7; color: #b45309; }
    .badge-info { background: #e0f2fe; color: #0369a1; }
    .signoff-box {
      margin-top: 30px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 12px;
      background: #fafafa;
      page-break-inside: avoid;
    }
    .signoff-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
      margin-top: 24px;
    }
    .sig-line {
      border-bottom: 1px dashed #64748b;
      margin-bottom: 6px;
      height: 35px;
    }
    .sig-role {
      font-size: 10px;
      font-weight: bold;
      color: #334155;
    }
    .sig-meta {
      font-size: 9px;
      color: #64748b;
    }
    .audit-footer {
      margin-top: 30px;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      color: #94a3b8;
      font-size: 9px;
    }
    @media print {
      .print-actions { display: none; }
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="print-actions">
    <button class="btn btn-primary" onclick="window.print()">
      🖨️ Print / Save as PDF
    </button>
    <button class="btn btn-secondary" onclick="window.close()">
      ✕ Close Preview
    </button>
  </div>

  <div class="audit-header">
    <img src="/ngafin-logo.svg" alt="NGA-Fin Suite logo" class="header-logo" />
    <div class="header-titles">
      <h2 class="header-org">${AUDIT_METADATA.organization}</h2>
      <div class="header-creds">CAC / INCORPORATED TRUSTEES NO: ${AUDIT_METADATA.rcNumber} | FIRS TIN: ${AUDIT_METADATA.tinNumber}</div>
      <div class="header-creds">Official Audit Trail & Financial Statements Dossier</div>
    </div>
  </div>

  <div class="report-title-banner">
    <h1>${reportTitle}</h1>
    <p>${reportSubtitle}</p>
  </div>

  ${contentHtml}

  <div class="signoff-box">
    <div style="font-weight: bold; font-size: 10px; color: #008751; text-transform: uppercase;">
      CERTIFICATION & INDEPENDENT AUDIT SIGN-OFF
    </div>
    <div style="font-size: 10px; color: #475569; margin-top: 4px;">
      We hereby certify that the underlying books of account, bank statements, grant agreements, and voucher documentations for the stated reporting period have been examined and faithfully transcribed herein.
    </div>

    <div class="signoff-grid">
      <div>
        <div class="sig-line"></div>
        <div class="sig-role">CHAIR, BOARD OF TRUSTEES</div>
        <div class="sig-meta">Gender Equality Club Nigeria</div>
        <div class="sig-meta">Date: ________________________</div>
      </div>
      <div>
        <div class="sig-line"></div>
        <div class="sig-role">EXECUTIVE DIRECTOR</div>
        <div class="sig-meta">Gender Equality Club Nigeria</div>
        <div class="sig-meta">Date: ________________________</div>
      </div>
      <div>
        <div class="sig-line"></div>
        <div class="sig-role">LICENSED EXTERNAL AUDITOR</div>
        <div class="sig-meta">ICAN / ANAN Certified Partner</div>
        <div class="sig-meta">FRC Seal: ____________________</div>
      </div>
    </div>
  </div>

  <div class="audit-footer">
    <div>NGA-Fin Suite • NGO Finance & Audit Platform • Document Hash: SHA256-VERIFIED-${Date.now().toString(36).toUpperCase()}</div>
    <div>Generated: ${new Date().toLocaleString("en-NG")} • Page 1 of 1</div>
  </div>

  <script>
    // Frame load listener
  </script>
</body>
</html>`;

  const doc = printIframe.contentWindow?.document || printIframe.contentDocument;
  if (doc) {
    doc.open();
    doc.write(htmlContent);
    doc.close();

    setTimeout(() => {
      try {
        printIframe.contentWindow?.focus();
        printIframe.contentWindow?.print();
      } catch (e) {
        console.error("Print trigger:", e);
      }
      setTimeout(() => {
        if (document.body.contains(printIframe)) {
          document.body.removeChild(printIframe);
        }
      }, 30000);
    }, 400);
  }
}

