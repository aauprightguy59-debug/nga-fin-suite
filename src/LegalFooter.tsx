import { AlertTriangle, FileText, ShieldCheck } from 'lucide-react';

const links = [
  { href: '/legal/privacy-policy.html', label: 'Privacy Policy', icon: ShieldCheck },
  { href: '/legal/terms-of-service.html', label: 'Terms of Service', icon: FileText },
  { href: '/legal/disclaimers.html', label: 'Disclaimers', icon: AlertTriangle },
];
const footerTextShadow = { textShadow: '0 1px 2px #003822, 0 0 4px #003822' };

export default function LegalFooter() {
  return (
    <footer className="border-t-2 border-[#008751] bg-[#FAB81B] px-4 py-3 text-white sm:px-6">
      <nav aria-label="Legal information" className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-7 gap-y-2">
        {links.map(({ href, label, icon: Icon }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-bold text-white transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#005A36]"
            style={footerTextShadow}
          >
            <Icon size={14} aria-hidden="true" className="text-white" />
            {label}
          </a>
        ))}
      </nav>
      <p className="mt-3 border-t border-[#005A36]/30 pt-2 text-center text-[11px] font-bold text-white" style={footerTextShadow}>
        © 2026 Gender Equality Club Nigeria • GECN ICT Team Led with– JADSL ICT Unit Developer • All rights reserved.
      </p>
    </footer>
  );
}
