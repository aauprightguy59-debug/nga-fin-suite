import './index.css';
import { createRoot } from 'react-dom/client';
import App from './App';
import { downloadReportCSV, printReportPDF } from './auditExport';

// Attach audit export engine to window for global app-wide availability
(window as any).NgaFinAudit = {
  downloadCSV: downloadReportCSV,
  printPDF: printReportPDF,
};

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(<App />);
}


