// @ts-nocheck
// Floating support: WhatsApp chat and Help & FAQs. Support runs on WhatsApp, not a ticket form.
import { useEffect, useRef } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { ChevronRight, CircleHelp, ExternalLink, MessageCircle, X, Zap } from 'lucide-react';
import { BUSINESS } from '@/components/legal/business';
import { urlParts } from './Helpers';
import { useStore } from './store';

/** wa.me link for the store WhatsApp (admin Store settings → WhatsApp number), else the business phone. */
export function whatsappLink(number?: string, text = 'Hi 5xtools, I need help.') {
  let digits = String(number || BUSINESS.phone).replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '88' + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function WhatsAppIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.86 9.86 0 0 0 12.04 2Zm5.8 14.03c-.24.68-1.42 1.3-1.95 1.35-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2.01.89 2.16.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.37-.43.5-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.92-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38Z" />
    </svg>
  );
}

export function SupportWidget() {
  const store = useStore();
  const location = useLocation();
  const panel = useRef<HTMLDivElement>(null);
  const open = store.supportOpen;
  const close = () => store.setSupportOpen(false);
  useEffect(() => { close(); }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    panel.current?.querySelector('a')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  if (location.pathname.startsWith('/pv-panel')) return null;
  const wa = whatsappLink(store.settings.whatsapp);
  return (
    <div className="support-widget">
      {open && (
        <div ref={panel} role="dialog" aria-label="Quick support" className="support-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <span className="support-avatar"><MessageCircle size={22} aria-hidden /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 17 }}>Quick support</div>
              <div style={{ color: '#71736a', fontSize: 13 }}>5xtools help desk</div>
            </div>
            <span className="support-online"><span />Online</span>
          </div>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="support-option support-option-wa" onClick={close}>
            <span className="support-option-icon" style={{ background: '#25d366', color: '#fff' }}><WhatsAppIcon /></span>
            <span style={{ flex: 1 }}><b>WhatsApp live support</b><small>Chat with us for quick help</small></span>
            <ExternalLink size={18} aria-hidden />
          </a>
          <Link {...urlParts('/help')} className="support-option" onClick={close}>
            <span className="support-option-icon" style={{ background: '#f3efe5', color: '#242521' }}><CircleHelp size={22} aria-hidden /></span>
            <span style={{ flex: 1 }}><b>Help & FAQs</b><small>Quick answers to common questions</small></span>
            <ChevronRight size={18} aria-hidden />
          </Link>
          <div style={{ borderTop: '1px solid #ecebe4', marginTop: 14, paddingTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#71736a', fontSize: 13 }}>
            <Zap size={15} color="#f0a020" fill="#f0a020" aria-hidden /> We usually reply within a few minutes
          </div>
        </div>
      )}
      <button type="button" className="support-fab" aria-expanded={open} aria-label={open ? 'Close support' : 'Open support'} onClick={() => store.setSupportOpen(!open)}>
        {open ? <X size={26} aria-hidden /> : <MessageCircle size={26} aria-hidden />}
        {!open && <span className="support-dot" aria-hidden />}
      </button>
    </div>
  );
}
