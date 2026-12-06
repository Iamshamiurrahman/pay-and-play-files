import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { BUSINESS } from './business';
import { BusinessFooter } from './BusinessFooter';

export type LegalKind = 'terms' | 'refund' | 'privacy' | 'delivery' | 'about';
type Section = { h: string; p: string[] };
const contact = `ফোন/WhatsApp: ${BUSINESS.phone}`;
const contactEn = `Phone/WhatsApp: ${BUSINESS.phone}`;
const PAY_METHODS = 'PayStation-এর মাধ্যমে bKash, Nagad, Rocket, Upay এবং Visa/Mastercard কার্ড';
const WARRANTY = 'আমাদের অ্যাকাউন্ট ও সাবস্ক্রিপশনে সাধারণভাবে কোনো ওয়ারেন্টি নেই। কোনো পণ্যে ওয়ারেন্টি থাকলে তা সেই পণ্যের পেজে সংক্ষিপ্ত বিবরণে (যেমন "৫ দিনের ওয়ারেন্টি") লেখা থাকে। শুধু সেই লেখা সময়ের মধ্যে এবং সেই শর্তে আমরা ঠিক করে দিই, বদলে দিই অথবা টাকা ফেরত দিই।';

type Doc = { title: string; intro: string; sections: Section[] };
const DOCS: Record<LegalKind, Doc> = {
  about: { title: 'আমাদের সম্পর্কে', intro: '5xtools বাংলাদেশের একটি ই-কমার্স প্রতিষ্ঠান। আমরা AI, ডিজাইন, প্রোডাক্টিভিটি ও এন্টারটেইনমেন্টের ডিজিটাল টুল ও সাবস্ক্রিপশন টাকায় বিক্রি করি।', sections: [
    { h: 'আমরা কী করি', p: [`বিদেশি কার্ড ছাড়াই আপনি ${PAY_METHODS} দিয়ে পেমেন্ট করতে পারেন। পেমেন্ট নিশ্চিত হলে অর্ডারের তথ্য আপনার My Orders পেজে দেওয়া হয়। কেনার আগে ও পরে WhatsApp-এ আমাদের সাপোর্ট পাবেন।`] },
    { h: 'প্রতিষ্ঠানের তথ্য', p: [contact] },
  ] },
  terms: { title: 'শর্তাবলি (Terms & Conditions)', intro: '5xtools ব্যবহার করে বা অর্ডার দিয়ে আপনি নিচের শর্তগুলো মেনে নিচ্ছেন।', sections: [
    { h: '১. আমাদের সেবা', p: ['5xtools ডিজিটাল পণ্য, সফটওয়্যার লাইসেন্স ও সাবস্ক্রিপশন অ্যাক্সেস বিক্রি করে। কোনো ফিজিক্যাল পণ্য পাঠানো হয় না। এসব সেবা মূলত অন্য প্রতিষ্ঠানের (যেমন OpenAI, Canva, Netflix); 5xtools তাদের অফিসিয়াল পার্টনার বা প্রতিনিধি নয়।'] },
    { h: '২. দাম ও পেমেন্ট', p: [`সব দাম বাংলাদেশি টাকায় (৳) দেখানো হয়। পেমেন্ট নেওয়া হয় ${PAY_METHODS} দিয়ে। পেমেন্ট সফলভাবে নিশ্চিত হওয়ার পরই অর্ডার প্রসেস করা হয়।`] },
    { h: '৩. আপনার তথ্য', p: ['অর্ডারের সময় সঠিক নাম, ইমেইল ও WhatsApp নম্বর দিতে হবে। ভুল তথ্যের কারণে দেরি হলে তার দায় আমাদের নয়। যে লগইন তথ্য দেওয়া হয় তা নিজের কাছে গোপন রাখুন।'] },
    { h: '৪. ওয়ারেন্টি', p: [WARRANTY, 'যে পণ্যে ওয়ারেন্টি লেখা নেই, সেটি ডেলিভারির সময় ঠিকমতো কাজ করলে পরে কোনো সমস্যার দায় আমরা নিতে পারি না।'] },
    { h: '৫. পণ্যের ব্যবহার', p: ['মূল প্রতিষ্ঠানের নিয়ম মেনে পণ্য ব্যবহার করতে হবে। নিয়ম ভাঙলে (যেমন অ্যাকাউন্ট শেয়ার করা, পাসওয়ার্ড বা ইমেইল বদলানো, রিসেল বা অপব্যবহার) মূল প্রতিষ্ঠান অ্যাক্সেস বন্ধ করে দিতে পারে; সেক্ষেত্রে ওয়ারেন্টি বা রিফান্ড পাওয়া যাবে না।', 'মূল প্রতিষ্ঠান নিজের নিয়ম, ফিচার বা দাম যেকোনো সময় বদলাতে পারে। এটা আমাদের নিয়ন্ত্রণের বাইরে।'] },
    { h: '৬. পরিবর্তন ও স্টক', p: ['আমরা যেকোনো সময় দাম, পণ্য ও এই শর্তাবলি বদলাতে পারি। অর্ডার দেওয়ার সময় যে দাম দেখানো হয়, সেই অর্ডারে সেটাই প্রযোজ্য। কোনো পণ্যের স্টক শেষ হলে টাকা ফেরত দেওয়া হবে।'] },
    { h: '৭. যোগাযোগ', p: [contact] },
  ] },
  refund: { title: 'রিটার্ন ও রিফান্ড নীতি (Return & Refund Policy)', intro: 'আমাদের সব পণ্য ডিজিটাল, তাই ফিজিক্যালি ফেরত দেওয়া যায় না। রিফান্ড দেওয়া হয় নিচের নিয়মে।', sections: [
    { h: 'যখন রিফান্ড পাবেন', p: ['• পেমেন্ট নিশ্চিত হওয়ার পর পণ্যের পেজে লেখা ডেলিভারি সময়ের মধ্যে (লেখা না থাকলে ২৪ ঘণ্টার মধ্যে) আমরা ডেলিভারি দিতে পারিনি।', '• ডেলিভারির সময়েই পণ্যটি কাজ করছে না, ডেলিভারির ২৪ ঘণ্টার মধ্যে জানিয়েছেন, এবং আমরা ঠিক করে দিতে বা বদলে দিতে পারিনি।', '• পণ্যে ওয়ারেন্টি লেখা থাকলে, সেই ওয়ারেন্টির সময়ের মধ্যে সমস্যা হয়েছে এবং আমরা ঠিক করতে বা বদলে দিতে পারিনি।', '• ভুল করে দুইবার বা বেশি টাকা পেমেন্ট হয়েছে (বাড়তি টাকা ফেরত দেওয়া হবে)।'] },
    { h: 'যখন রিফান্ড পাবেন না', p: ['• পণ্য ডেলিভারি হয়েছে এবং বিবরণ অনুযায়ী কাজ করেছে।', '• ওয়ারেন্টি নেই এমন পণ্যে ডেলিভারির ২৪ ঘণ্টা পরে সমস্যা হয়েছে, অথবা ওয়ারেন্টির সময় শেষ হয়ে গেছে।', '• কেনার পর মত বদলেছেন বা ভুল পণ্য কিনেছেন।', '• মূল প্রতিষ্ঠানের নিয়ম ভাঙার কারণে অ্যাক্সেস চলে গেছে (শেয়ার করা, পাসওয়ার্ড বা ইমেইল বদলানো, অপব্যবহার)।'] },
    { h: 'কীভাবে রিফান্ড চাইবেন', p: ['অর্ডার নম্বর ও সমস্যার বিবরণ (সম্ভব হলে স্ক্রিনশট) দিয়ে WhatsApp-এ যোগাযোগ করুন। আমরা যাচাই করে জানাই। রিফান্ড অনুমোদন হলে সাধারণত ৩–১০ কর্মদিবসের মধ্যে যে মাধ্যমে পেমেন্ট করেছিলেন সেখানে, অথবা আপনার দেওয়া bKash/Nagad নম্বরে টাকা পাঠানো হয়। কিছু ক্ষেত্রে টাকা আসতে পেমেন্ট সেবাদাতার কারণে আরও সময় লাগতে পারে।'] },
    { h: 'যোগাযোগ', p: [contact] },
  ] },
  privacy: { title: 'গোপনীয়তা নীতি (Privacy Policy)', intro: '5xtools কী তথ্য নেয় এবং কীভাবে ব্যবহার করে, তা এই নীতিতে বলা আছে।', sections: [
    { h: 'যে তথ্য আমরা নিই', p: ['অ্যাকাউন্ট খোলা বা অর্ডার দেওয়ার সময় আপনার নাম, ইমেইল, WhatsApp নম্বর, কোন পণ্য অর্ডার করেছেন এবং পেমেন্টের ট্রানজেকশন তথ্য নেওয়া হয়। পেমেন্ট হয় PayStation-এর পেজে; আপনার কার্ড নম্বর বা bKash/Nagad PIN আমরা কখনো চাই না বা সংরক্ষণ করি না।'] },
    { h: 'তথ্য কীভাবে ব্যবহার হয়', p: ['পেমেন্ট যাচাই, অর্ডার ডেলিভারি, অর্ডারের ইতিহাস দেখানো, সাপোর্ট দেওয়া এবং অর্ডার সংক্রান্ত জরুরি বার্তা পাঠাতে। আমরা আপনার তথ্য বিক্রি করি না।'] },
    { h: 'সাইন-ইন', p: ['সাইন-ইন করলে আপনার ব্রাউজারে একটি নিরাপদ সেশন রাখা হয়, যাতে আপনি লগইন থাকেন। অ্যাকাউন্ট ও অর্ডারের তথ্য আমাদের হোস্টিং ও ডেটাবেস সেবাদাতার কাছে সংরক্ষিত থাকে।'] },
    { h: 'ভিজিটর পরিসংখ্যান', p: ['সাইট কীভাবে ব্যবহার হচ্ছে বুঝতে আমরা Lovable-এর analytics ব্যবহার করি। এটি কোনো কুকি ব্যবহার করে না, আপনার ডিভাইসে কিছু রাখে না, IP ঠিকানা রাখে না এবং ভিজিটরকে চিহ্নিত করে না। Lovable আমাদের হয়ে এই তথ্য সংগ্রহ করে; তারা কীভাবে তা ব্যবহার করে তা Lovable-এর গোপনীয়তা নীতিতে (https://lovable.dev/privacy) আছে।', 'এতে রেকর্ড হয়: কোন পেজ দেখা হয়েছে, ভিজিটর কোথা থেকে এসেছেন, দেশ, ব্রাউজার, অপারেটিং সিস্টেম, ডিভাইসের ধরন, কতক্ষণ ছিলেন, পেজ কত দ্রুত লোড হয়েছে, এরর, এবং কোন বাটন ও লিংকে ক্লিক হয়েছে। বিস্তারিত তথ্য ৯০ দিন এবং দৈনিক সারাংশ এক বছর রাখা হয়। আপনার ব্রাউজার Global Privacy Control সিগন্যাল পাঠালে ক্লিক ও অন্যান্য কাজ রেকর্ড করা হয় না।'] },
    { h: 'কুকি', p: ['আমাদের হোস্টিং সেবাদাতা একটি একান্ত প্রয়োজনীয় কুকি রাখে, যাতে আপনি যে পেজই খোলেন তা সাইটের একই ভার্সন থেকে আসে। এতে আপনার কোনো তথ্য থাকে না এবং ৭ দিনের মধ্যে মেয়াদ শেষ হয়।'] },
    { h: 'আপনার অধিকার', p: ['আপনার তথ্য সংশোধন বা মুছে ফেলতে আমাদের সাথে যোগাযোগ করুন। ' + contact] },
  ] },
  delivery: { title: 'ডেলিভারি নীতি (Delivery Policy)', intro: '5xtools-এর সব পণ্য ডিজিটাল এবং অনলাইনে ডেলিভারি দেওয়া হয়। ডেলিভারি চার্জ নেই।', sections: [
    { h: 'ডেলিভারির সময়', p: ['ডেলিভারির সময় পণ্যভেদে আলাদা, এবং তা প্রতিটি পণ্যের পেজে লেখা থাকে। সময় গোনা শুরু হয় পেমেন্ট সফলভাবে নিশ্চিত হওয়ার পর থেকে। পেজে সময় লেখা না থাকলে আমরা ২৪ ঘণ্টার মধ্যে ডেলিভারি দেওয়ার চেষ্টা করি।'] },
    { h: 'কীভাবে পাবেন', p: ['অ্যাকাউন্টের তথ্য, লাইসেন্স কী বা ডাউনলোড লিংক আপনার My Orders পেজে দেওয়া হয়। প্রয়োজনে আমরা WhatsApp বা ইমেইলেও যোগাযোগ করি।'] },
    { h: 'ডেলিভারি এলাকা', p: ['সারা বাংলাদেশের গ্রাহকদের আমরা সেবা দিই। কোনো ফিজিক্যাল শিপিং নেই, তাই ডেলিভারি চার্জও নেই।'] },
    { h: 'দেরি হলে', p: ['লেখা সময়ের মধ্যে অর্ডার না পেলে অর্ডার নম্বর দিয়ে WhatsApp-এ যোগাযোগ করুন। আমাদের রিটার্ন ও রিফান্ড নীতি অনুযায়ী আপনি রিফান্ড চাইতে পারবেন।'] },
    { h: 'যোগাযোগ', p: [contact] },
  ] },
};

const PAY_METHODS_EN = 'bKash, Nagad, Rocket, Upay and Visa/Mastercard cards through PayStation';
const WARRANTY_EN = 'Our accounts and subscriptions generally come with no warranty. If a product has a warranty, it is stated in the short description on that product\'s page (for example "5-day warranty"). Only within that stated period and on those terms will we fix it, replace it or refund you.';

/** English versions of the four policy pages. English is shown first; the Bangla text above is the same policy. */
const EN: Record<Exclude<LegalKind, 'about'>, Doc> = {
  terms: { title: 'Terms & Conditions', intro: 'By using 5xtools or placing an order, you agree to the terms below.', sections: [
    { h: '1. Our service', p: ['5xtools sells digital products, software licences and subscription access. No physical goods are shipped. These services mostly belong to other companies (for example OpenAI, Canva, Netflix); 5xtools is not their official partner or representative.'] },
    { h: '2. Prices and payment', p: [`All prices are shown in Bangladeshi Taka (৳). Payment is taken with ${PAY_METHODS_EN}. An order is processed only after the payment is successfully confirmed.`] },
    { h: '3. Your information', p: ['You must give a correct name, email and WhatsApp number when ordering. We are not responsible for delays caused by wrong information. Keep any login details you receive private.'] },
    { h: '4. Warranty', p: [WARRANTY_EN, 'For a product with no stated warranty, if it works correctly at delivery, we cannot take responsibility for problems that happen later.'] },
    { h: '5. Using the product', p: ['You must follow the original company\'s rules when using a product. If those rules are broken (for example sharing the account, changing its password or email, reselling or misuse), the original company may close the access; in that case no warranty or refund applies.', 'The original company can change its rules, features or prices at any time. This is outside our control.'] },
    { h: '6. Changes and stock', p: ['We may change prices, products and these terms at any time. The price shown when you place an order is the price for that order. If a product runs out of stock, your money will be refunded.'] },
    { h: '7. Contact', p: [contactEn] },
  ] },
  refund: { title: 'Return & Refund Policy', intro: 'All our products are digital, so they cannot be physically returned. Refunds are given under the rules below.', sections: [
    { h: 'When you get a refund', p: ['• We could not deliver within the delivery time stated on the product page (or within 24 hours if no time is stated) after your payment was confirmed.', '• The product did not work at the time of delivery, you told us within 24 hours of delivery, and we could not fix or replace it.', '• The product has a stated warranty, the problem happened within that warranty period, and we could not fix or replace it.', '• You paid twice or paid too much by mistake (the extra amount is refunded).'] },
    { h: 'When you do not get a refund', p: ['• The product was delivered and worked as described.', '• For a product with no warranty, the problem happened more than 24 hours after delivery, or the warranty period has ended.', '• You changed your mind after buying or bought the wrong product.', '• Access was lost because the original company\'s rules were broken (sharing, changing the password or email, misuse).'] },
    { h: 'How to ask for a refund', p: ['Contact us on WhatsApp with your order number and a description of the problem (a screenshot if possible). We check it and reply. If the refund is approved, the money is usually sent within 3–10 working days to the method you paid with, or to a bKash/Nagad number you give us. In some cases the payment provider may take longer.'] },
    { h: 'Contact', p: [contactEn] },
  ] },
  privacy: { title: 'Privacy Policy', intro: 'This policy explains what information 5xtools collects and how it is used.', sections: [
    { h: 'Information we collect', p: ['When you create an account or place an order, we collect your name, email, WhatsApp number, the products you order and the payment transaction details. Payment happens on PayStation\'s page; we never ask for or store your card number or bKash/Nagad PIN.'] },
    { h: 'How we use it', p: ['To verify payments, deliver orders, show your order history, give support and send important messages about your orders. We do not sell your information.'] },
    { h: 'Sign-in', p: ['When you sign in, a secure session is kept in your browser so you stay signed in. Account and order information is stored with our hosting and database providers.'] },
    { h: 'Visitor statistics', p: ['To understand how the site is used, we use Lovable\'s analytics. It uses no cookies, stores nothing on your device, keeps no IP addresses and does not identify visitors. Lovable collects this information on our behalf; how they use it is described in Lovable\'s privacy policy (https://lovable.dev/privacy).', 'It records which pages were viewed, where visitors came from, country, browser, operating system, device type, time on the site, how fast pages loaded, errors, and which buttons and links were clicked. Detailed data is kept for 90 days and daily summaries for one year. If your browser sends a Global Privacy Control signal, clicks and other actions are not recorded.'] },
    { h: 'Cookies', p: ['Our hosting provider sets one strictly necessary cookie so that every page you open comes from the same version of the site. It holds none of your information and expires within 7 days.'] },
    { h: 'Your rights', p: ['To correct or delete your information, contact us. ' + contactEn] },
  ] },
  delivery: { title: 'Delivery Policy', intro: 'All 5xtools products are digital and delivered online. There is no delivery charge.', sections: [
    { h: 'Delivery time', p: ['Delivery time differs by product and is stated on each product page. It starts once your payment is successfully confirmed. If no time is stated on the page, we aim to deliver within 24 hours.'] },
    { h: 'How you receive it', p: ['Account details, licence keys or download links are given on your My Orders page. When needed, we also contact you on WhatsApp or by email.'] },
    { h: 'Delivery area', p: ['We serve customers all over Bangladesh. There is no physical shipping, so there is no delivery charge.'] },
    { h: 'If it is late', p: ['If you do not receive your order within the stated time, contact us on WhatsApp with your order number. You can ask for a refund under our Return & Refund Policy.'] },
    { h: 'Contact', p: [contactEn] },
  ] },
};

type Lang = 'en' | 'bn';
const LANG_KEY = '5xtools-policy-lang';
const toggle = { border: '1px solid #dedfd7', background: '#fff', color: '#242521', borderRadius: 999, padding: '4px 12px', fontSize: 13, lineHeight: 1.5, cursor: 'pointer', font: 'inherit' } as const;

export function LegalPage({ kind }: { kind: LegalKind }) {
  const bilingual = kind !== 'about';
  // English by default; the reader's choice is remembered for the other policy pages.
  const [lang, setLang] = useState<Lang>(bilingual ? 'en' : 'bn');
  useEffect(() => {
    if (!bilingual) return;
    try { if (localStorage.getItem(LANG_KEY) === 'bn') setLang('bn'); } catch {}
  }, [bilingual]);
  const choose = (next: Lang) => {
    setLang(next);
    try { localStorage.setItem(LANG_KEY, next); } catch {}
  };
  const d = bilingual && lang === 'en' ? EN[kind as Exclude<LegalKind, 'about'>] : DOCS[kind];
  return (
    <><main style={{ background: '#fbfaf6', color: '#242521', fontFamily: 'Geist, sans-serif', minHeight: '100vh', padding: '48px 20px' }}>
      <article lang={lang} style={{ maxWidth: 760, margin: '0 auto', lineHeight: 1.8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <Link to="/" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>← 5xtools</Link>
          {bilingual && (
            <button type="button" onClick={() => choose(lang === 'en' ? 'bn' : 'en')} style={toggle}
              lang={lang === 'en' ? 'bn' : 'en'} aria-label={lang === 'en' ? 'বাংলায় পড়ুন (Read in Bangla)' : 'Read in English'}>
              {lang === 'en' ? 'বাংলা' : 'English'}
            </button>
          )}
        </div>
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
