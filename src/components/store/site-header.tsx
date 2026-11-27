import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/queries";
import { Search, PackageSearch } from "lucide-react";

export function SiteHeader() {
  const { data: s } = useQuery(settingsQuery);
  return (
    <>
      {s?.announcement && (
        <div className="bg-primary py-2 text-center text-xs font-medium text-primary-foreground">{s.announcement}</div>
      )}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent-glow font-mono text-sm text-primary-foreground">&gt;_</span>
            {s?.site_name ?? "CodeVault"}
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-muted-foreground md:flex">
            <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-foreground" }} className="hover:text-foreground">হোম</Link>
            <Link to="/shop" search={{ c: undefined, q: undefined }} activeProps={{ className: "text-foreground" }} className="hover:text-foreground">শপ</Link>
            <Link to="/track" activeProps={{ className: "text-foreground" }} className="hover:text-foreground">অর্ডার ট্র্যাক</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/shop" search={{ c: undefined, q: undefined }} className="grid h-9 w-9 place-items-center rounded-full border border-border hover:border-primary" aria-label="খুঁজুন"><Search className="h-4 w-4" /></Link>
            <Link to="/track" className="hidden items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm sm:flex hover:bg-accent"><PackageSearch className="h-4 w-4" />ট্র্যাক</Link>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  const { data: s } = useQuery(settingsQuery);
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 py-10 text-sm text-muted-foreground sm:flex-row">
        <p>{s?.footer_text ?? "© CodeVault"}</p>
        <div className="flex gap-4">
          <Link to="/shop" search={{ c: undefined, q: undefined }} className="hover:text-foreground">শপ</Link>
          <Link to="/track" className="hover:text-foreground">অর্ডার ট্র্যাক</Link>
          {s?.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-foreground">WhatsApp</a>}
        </div>
      </div>
    </footer>
  );
}
