import { createFileRoute } from "@tanstack/react-router";
import { Crud } from "@/components/admin/crud";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d-manage/banners")({
  component: () => (
    <Crud table="banners" title="ব্যানার" invalidate={["banners"]}
      columns={[{ key: "title", label: "শিরোনাম" }, { key: "sort", label: "ক্রম" }, { key: "active", label: "অবস্থা", render: (r) => (r["active"] ? "চালু" : "বন্ধ") }]}
      fields={[
        { key: "title", label: "শিরোনাম", required: true },
        { key: "subtitle", label: "সাবটাইটেল" },
        { key: "image_url", label: "ছবির লিংক" },
        { key: "link", label: "ক্লিক করলে কোথায় যাবে", hint: "যেমন: /shop" },
        { key: "sort", label: "ক্রম", type: "number" },
        { key: "active", label: "চালু", type: "bool" },
      ]}
    />
  ),
});
