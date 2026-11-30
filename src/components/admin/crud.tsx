import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Row = Record<string, unknown> & { id: string };
export type Field = {
  key: string; label: string;
  type?: "text" | "number" | "textarea" | "bool" | "list" | "select";
  options?: { value: string; label: string }[];
  required?: boolean; hint?: string;
};
type Table = "products" | "categories" | "banners";

export function Crud({ table, title, fields, columns, invalidate }: { table: Table; title: string; fields: Field[]; columns: { key: string; label: string; render?: (r: Row) => React.ReactNode }[]; invalidate: string[] }) {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const cols = table === "products"
        ? "id,name,slug,tagline,description,price,old_price,category_id,image_url,version,file_size,features,featured,active,sort,created_at"
        : "*";
      const { data, error } = await supabase.from(table).select(cols).order("sort");
      if (error) throw error;
      const rows = data as unknown as Row[];
      if (table === "products") {
        const { data: urls } = await supabase.rpc("admin_product_download_urls");
        const map = new Map((urls ?? []).map((u) => [u.id, u.download_url]));
        rows.forEach((r) => { r["download_url"] = map.get(r.id) ?? null; });
      }
      return rows;
    },
  });
  const [edit, setEdit] = useState<Partial<Row> | null>(null);
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin", table] }); invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] })); };

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit) return;
    const f = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const fd of fields) {
      const v = f.get(fd.key);
      if (fd.type === "bool") payload[fd.key] = v === "on";
      else if (fd.type === "number") payload[fd.key] = v === "" || v == null ? null : Number(v);
      else if (fd.type === "list") payload[fd.key] = String(v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
      else payload[fd.key] = v === "" ? null : v;
    }
    const q = edit.id ? supabase.from(table).update(payload as never).eq("id", edit.id) : supabase.from(table).insert(payload as never);
    const { error } = await q;
    if (error) return void toast.error(error.message);
    toast.success("সেভ হয়েছে");
    setEdit(null);
    refresh();
  }
  async function remove(id: string) {
    if (!confirm("মুছে ফেলবেন?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("মুছে ফেলা হয়েছে");
    refresh();
  }
  const defaults = useMemo(() => Object.fromEntries(fields.filter((f) => f.type === "bool").map((f) => [f.key, true])), [fields]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        <Button onClick={() => setEdit({ ...defaults })}><Plus className="h-4 w-4" />নতুন যোগ করুন</Button>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left text-muted-foreground"><tr>{columns.map((c) => <th key={c.key} className="p-3 font-medium">{c.label}</th>)}<th className="p-3" /></tr></thead>
          <tbody>
            {isLoading && <tr><td className="p-4 text-muted-foreground" colSpan={columns.length + 1}>লোড হচ্ছে...</td></tr>}
            {data.map((r) => (
              <tr key={r.id} className="border-t border-border">
                {columns.map((c) => <td key={c.key} className="p-3">{c.render ? c.render(r) : String(r[c.key] ?? "—")}</td>)}
                <td className="whitespace-nowrap p-3 text-right">
                  <Button size="icon" variant="ghost" aria-label="এডিট" onClick={() => setEdit(r)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" aria-label="মুছুন" onClick={() => remove(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </td>
              </tr>
            ))}
            {!isLoading && data.length === 0 && <tr><td className="p-4 text-muted-foreground" colSpan={columns.length + 1}>এখনো কিছু নেই।</td></tr>}
          </tbody>
        </table>
      </div>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{edit?.id ? "এডিট করুন" : "নতুন যোগ করুন"}</DialogTitle></DialogHeader>
          {edit && (
            <form onSubmit={save} className="space-y-4" key={String(edit.id ?? "new")}>
              {fields.map((fd) => {
                const v = edit[fd.key];
                return (
                  <div key={fd.key}>
                    {fd.type === "bool" ? (
                      <label className="flex items-center justify-between"><span className="text-sm font-medium">{fd.label}</span><Switch name={fd.key} defaultChecked={Boolean(v)} /></label>
                    ) : (
                      <>
                        <Label htmlFor={fd.key}>{fd.label}</Label>
                        {fd.type === "textarea" || fd.type === "list" ? (
                          <Textarea id={fd.key} name={fd.key} rows={fd.type === "list" ? 4 : 5} defaultValue={fd.type === "list" ? ((v as string[] | undefined) ?? []).join("\n") : String(v ?? "")} />
                        ) : fd.type === "select" ? (
                          <select id={fd.key} name={fd.key} defaultValue={String(v ?? "")} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                            <option value="">—</option>
                            {fd.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        ) : (
                          <Input id={fd.key} name={fd.key} type={fd.type === "number" ? "number" : "text"} step="any" required={fd.required} defaultValue={v == null ? "" : String(v)} />
                        )}
                        {fd.hint && <p className="mt-1 text-xs text-muted-foreground">{fd.hint}</p>}
                      </>
                    )}
                  </div>
                );
              })}
              <Button type="submit" className="w-full">সেভ করুন</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
