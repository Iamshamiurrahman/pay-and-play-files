export type Product = {
  slug: string; name: string; tagline: string; price: number; category: string;
  version: string; size: string; features: string[];
};
export const products: Product[] = [
  { slug: "invoice-pro", name: "Invoice Pro", tagline: "ছোট ব্যবসার জন্য ইনভয়েস তৈরির সফটওয়্যার", price: 29, category: "Software", version: "2.4.1", size: "48 MB", features: ["PDF ইনভয়েস", "কাস্টমার তালিকা", "লাইফটাইম আপডেট"] },
  { slug: "seo-scraper", name: "SEO Scraper Script", tagline: "Python স্ক্রিপ্ট — কিওয়ার্ড ও র‍্যাঙ্ক ট্র্যাকিং", price: 19, category: "Script", version: "1.8.0", size: "2 MB", features: ["CSV এক্সপোর্ট", "শিডিউল রান", "সোর্স কোড সহ"] },
  { slug: "admin-dashboard", name: "Admin Dashboard Kit", tagline: "React অ্যাডমিন টেমপ্লেট, ৪০+ পেজ", price: 39, category: "Template", version: "3.0.0", size: "12 MB", features: ["ডার্ক মোড", "চার্ট ও টেবিল", "কমার্শিয়াল লাইসেন্স"] },
  { slug: "backup-tool", name: "AutoBackup Tool", tagline: "সার্ভার ও ডাটাবেসের অটো ব্যাকআপ", price: 24, category: "Software", version: "1.2.3", size: "20 MB", features: ["ক্লাউড আপলোড", "ইমেইল রিপোর্ট", "Windows/Linux"] },
  { slug: "wp-speed", name: "WP Speed Plugin", tagline: "WordPress সাইট দ্রুত করার প্লাগইন", price: 15, category: "Plugin", version: "4.1.0", size: "1 MB", features: ["ক্যাশিং", "ইমেজ কমপ্রেশন", "১ সাইট লাইসেন্স"] },
  { slug: "bot-starter", name: "Telegram Bot Starter", tagline: "Node.js টেলিগ্রাম বট বয়লারপ্লেট", price: 12, category: "Script", version: "2.0.2", size: "3 MB", features: ["পেমেন্ট কমান্ড", "অ্যাডমিন প্যানেল", "ডকুমেন্টেশন"] },
];
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
