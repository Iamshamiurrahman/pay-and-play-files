import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/queries";
import { Search, PackageSearch } from "lucide-react";
import logoAsset from "@/assets/logo-color.png.asset.json";

export function SiteHeader() {
  const { data: s } = useQuery(settingsQuery);
  const nav = "hover:text-foreground";
  return (
    <>
      <div className="bg-ink py-2 text-center text-xs text-ink-foreground">
        {s?.announcement || "পেমেন্ট যাচাইয়ের পরই নিরাপদ ডাউনলোড · bKash / Nagad"}
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-5 py-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight" aria-label="5xtools হোম">
            <img src={logoAsset.url} alt="" className="h-7 w-7" />5xtools
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-foreground" }} className={nav}>হোম</Link>
            <Link to="/shop" search={{ c: undefined, q: undefined }} activeProps={{ className: "text-foreground" }} className={nav}>সব পণ্য</Link>
            <Link to="/track" activeProps={{ className: "text-foreground" }} className={nav}>অর্ডার ট্র্যাক</Link>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Link to="/shop" search={{ c: undefined, q: undefined }} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary" aria-label="খুঁজুন"><Search className="h-4 w-4" /></Link>
            <Link to="/track" className="hidden items-center gap-2 rounded-full border border-border px-4 py-2 text-sm sm:flex hover:bg-secondary"><PackageSearch className="h-4 w-4" />ট্র্যাক</Link>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  const { data: s } = useQuery(settingsQuery);
  const h = "mb-3 text-xs font-semibold uppercase tracking-wider text-foreground";
  return (
    <footer className="mt-0 border-t border-border bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 text-sm text-muted-foreground sm:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <p className="text-lg font-bold text-foreground">5xtools</p>
          <p className="mt-3 max-w-xs">প্রিমিয়াম সফটওয়্যার, স্ক্রিপ্ট ও টুলস — সহজ দামে, নিরাপদ ডাউনলোডে।</p>
        </div>
        <div className="flex flex-col gap-2"><p className={h}>শপ</p>
          <Link to="/shop" search={{ c: undefined, q: undefined }} className="hover:text-foreground">সব পণ্য</Link>
        </div>
        <div className="flex flex-col gap-2"><p className={h}>সাহায্য</p>
          <Link to="/track" className="hover:text-foreground">অর্ডার ট্র্যাক</Link>
          {s?.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-foreground">WhatsApp</a>}
        </div>
        <div className="flex flex-col gap-2"><p className={h}>পেমেন্ট</p><span>bKash</span><span>Nagad</span></div>
      </div>
      <div className="mx-auto max-w-7xl border-t border-border px-5 py-5 text-xs text-muted-foreground">{s?.footer_text ?? "© 5xtools"}</div>
    </footer>
  );
}
