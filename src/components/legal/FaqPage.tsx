// FAQ page: the common questions as an open/close list, and WhatsApp for anything else. Support runs on
// WhatsApp only (there is no ticket form), so "contact" links in the answers open a WhatsApp chat.
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronDown } from 'lucide-react';
import { faqs } from '@/help/faq-data';
import { whatsappLink } from '@/figma/SupportWidget';
import { useStore } from '@/figma/store';
import { BusinessFooter } from './BusinessFooter';
import { LegalHeader } from './LegalHeader';

export function FaqPage() {
  const store = useStore();
  const wa = whatsappLink(store.settings.whatsapp);
  const [open, setOpen] = useState<number | null>(0);
  return (
    <><LegalHeader /><main className="faq-page">
      <div className="faq-inner">
        <p className="faq-eyebrow">FAQ</p>
        <h1>Good questions. Clear answers.</h1>
        <p className="faq-intro">Quick answers about buying, payment, delivery and your account.</p>
        <div className="faq-list">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            const link = 'link' in f ? f.link : undefined;
            const linkLabel = 'linkLabel' in f ? f.linkLabel : undefined;
            return (
              <section key={f.question} className={'faq-item' + (isOpen ? ' is-open' : '')}>
                <h2>
                  <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                    <span>{f.question}</span><ChevronDown size={20} aria-hidden />
                  </button>
                </h2>
                <div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!isOpen} className="faq-answer">
                  <p>{f.answer}</p>
                  {link && linkLabel && (link === '/contact'
                    ? <a href={wa} target="_blank" rel="noopener noreferrer">{linkLabel.replace(/^Contact support$/, 'Message us on WhatsApp')} →</a>
                    : <Link to={link}>{linkLabel} →</Link>)}
                </div>
              </section>
            );
          })}
        </div>
        <aside className="faq-cta">
          <div><h2>Still need a hand?</h2><p>Message us on WhatsApp with your order number. We reply as soon as we can.</p></div>
          <a className="faq-wa" href={wa} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
        </aside>
      </div>
    </main><BusinessFooter /></>
  );
}
