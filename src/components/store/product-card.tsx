import { Link } from "@tanstack/react-router";
import { taka, type Product } from "@/lib/queries";

export function ProductCard({ p, category }: { p: Pick<Product, "slug" | "name" | "tagline" | "price" | "old_price" | "image_url" | "version">; category?: string | undefined }) {
  const off = p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
  return (
    <Link to="/products/$slug" params={{ slug: p.slug }} className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card/70 transition duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-glow">
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-secondary to-accent">
        {p.image_url ? (
          <img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="grid h-full place-items-center font-mono text-3xl font-bold text-primary/80">{p.name.slice(0, 2).toUpperCase()}</div>
        )}
        {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">-{off}%</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <span>{category}</span>{p.version && <span>v{p.version}</span>}
        </div>
        <h3 className="mt-2 font-semibold group-hover:text-primary">{p.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.tagline}</p>
        <div className="mt-auto flex items-baseline gap-2 pt-4">
          <span className="text-xl font-bold text-gradient">{taka(p.price)}</span>
          {off > 0 && <span className="text-sm text-muted-foreground line-through">{taka(p.old_price!)}</span>}
        </div>
      </div>
    </Link>
  );
}
