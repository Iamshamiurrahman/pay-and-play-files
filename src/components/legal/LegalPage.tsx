import { Link } from '@tanstack/react-router';
import { BUSINESS } from './business';
import { BusinessFooter } from './BusinessFooter';

export type LegalKind = 'terms' | 'refund' | 'privacy' | 'delivery' | 'about';
type Section = { h: string; p: string[] };
const contact = `${BUSINESS.name}, ${BUSINESS.address}, Postal code ${BUSINESS.postcode}, ${BUSINESS.country}. Phone/WhatsApp: ${BUSINESS.phone}. Trade License No: ${BUSINESS.license}.`;

const DOCS: Record<LegalKind, { title: string; intro: string; sections: Section[] }> = {
  about: { title: 'About Us', intro: '5xtools is a Bangladesh-based e-commerce business that sells digital tools and subscriptions — AI assistants, design, productivity and entertainment services — at fair prices in Taka.', sections: [
    { h: 'Our story', p: ['Many people in Bangladesh struggle to pay for international software and subscriptions without a foreign card. 5xtools started to solve that: you pay locally with bKash or Nagad, and we deliver the digital product or account access quickly and safely.'] },
    { h: 'What we do', p: ['We sell genuine digital products and subscriptions, verify every payment manually, and deliver through your account’s My Orders page, email or WhatsApp. Our support team helps before and after purchase.'] },
    { h: 'Business information', p: [contact] },
  ] },
  terms: { title: 'Terms & Conditions', intro: 'By using 5xtools and placing an order, you agree to these terms.', sections: [
    { h: '1. Our service', p: ['5xtools sells digital products, software licences and subscription access. No physical goods are shipped.'] },
    { h: '2. Prices and payment', p: ['All prices are shown in Bangladeshi Taka (BDT, ৳) and include any applicable charges unless stated otherwise. Payment is accepted through bKash and Nagad. An order is processed only after the payment is verified.'] },
    { h: '3. Your account and order details', p: ['You must give a correct name, email and WhatsApp number. We are not responsible for delays caused by wrong information. Keep any delivered login details private.'] },
    { h: '4. Use of products', p: ['Products must be used according to the original provider’s rules. Account sharing, resale, or misuse may cause the provider to suspend access, and such cases are not covered by refunds.'] },
    { h: '5. Changes and availability', p: ['We may update prices, products and these terms at any time. The price shown when you place an order applies to that order.'] },
    { h: '6. Contact', p: [contact] },
  ] },
  refund: { title: 'Return & Refund Policy', intro: 'Because our products are digital, they cannot be physically returned. Refunds are handled as follows.', sections: [
    { h: 'When you get a refund', p: ['• We could not deliver your order within 24 hours of payment verification.', '• The delivered product does not work and we cannot fix or replace it.', '• You paid twice or paid the wrong amount by mistake (the extra amount is returned).'] },
    { h: 'When refunds are not given', p: ['• The product was delivered and works as described.', '• You changed your mind after delivery or bought the wrong product.', '• Access was lost because the provider’s rules were broken (sharing, password changes, misuse).'] },
    { h: 'How to request', p: ['Contact us within 3 days of the order with your order number and transaction ID. We reply within 24 hours. Approved refunds are sent back to the same bKash/Nagad number within 3–7 working days.'] },
    { h: 'Contact', p: [contact] },
  ] },
  privacy: { title: 'Privacy Policy', intro: 'This policy explains what information 5xtools collects and how it is used.', sections: [
    { h: 'Information we collect', p: ['When you create an account or place an order we collect your name, email address, WhatsApp number, the products you order and your payment transaction ID. We never ask for or store card or bKash/Nagad PIN details.'] },
    { h: 'How we use it', p: ['To verify payments, deliver orders, show your order history, provide support and send important order messages. We do not sell your information.'] },
    { h: 'Sign-in', p: ['Signing in keeps a secure session in your browser so you stay logged in. Account and order data is stored with our hosting and database provider.'] },
    { h: 'Visitor statistics', p: ['We use Lovable’s analytics to understand how the site is used. It uses no cookies, stores nothing on your device, doesn’t keep IP addresses and doesn’t identify visitors. Lovable collects this data for us. Lovable’s privacy policy (https://lovable.dev/privacy) explains how it handles it.', 'It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and which buttons and links are clicked. Detailed data is kept for 90 days and daily summaries for a year. We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal.'] },
    { h: 'Cookies', p: ['Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.'] },
    { h: 'Your choices', p: ['You can ask us to correct or delete your information by contacting us. ' + contact] },
  ] },
  delivery: { title: 'Delivery Policy', intro: 'All 5xtools products are digital and delivered online. Delivery is free.', sections: [
    { h: 'Delivery time', p: ['Orders are usually delivered within 5–30 minutes after your payment is verified, and at most within 24 hours.'] },
    { h: 'How you receive it', p: ['Download links, licence keys or account access are delivered to your My Orders page and, when needed, to your email or WhatsApp.'] },
    { h: 'Delivery area', p: ['We serve customers across Bangladesh. No physical shipping is involved, so there is no delivery charge.'] },
    { h: 'Delays', p: ['If you have not received your order within 24 hours of payment, contact us with your order number and you can request a refund under our Return & Refund Policy.'] },
    { h: 'Contact', p: [contact] },
  ] },
};

export function LegalPage({ kind }: { kind: LegalKind }) {
  const d = DOCS[kind];
  return (
    <><main style={{ background: '#fbfaf6', color: '#242521', fontFamily: 'Geist, sans-serif', minHeight: '100vh', padding: '48px 20px' }}>
      <article style={{ maxWidth: 760, margin: '0 auto', lineHeight: 1.7 }}>
        <Link to="/" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>← 5xtools</Link>
        <h1 style={{ fontSize: 36, margin: '20px 0 8px' }}>{d.title}</h1>
        <p style={{ color: '#71736a', fontSize: 17 }}>{d.intro}</p>
        {d.sections.map((s) => (
          <section key={s.h} style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: 20, margin: '0 0 6px' }}>{s.h}</h2>
            {s.p.map((t) => <p key={t} style={{ margin: '0 0 6px' }}>{t}</p>)}
          </section>
        ))}
      </article>
    </main><BusinessFooter /></>
  );
}
