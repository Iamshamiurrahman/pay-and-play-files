import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Crud } from "@/components/admin/crud";
import { categoriesQuery, taka } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d-manage/products")({ component: Products });

function Products() {
  const { data: cats = [] } = useQuery(categoriesQuery);
  return (
    <Crud table="products" title="পণ্য" invalidate={["products", "product"]}
      columns={[
        { key: "name", label: "নাম" },
        { key: "price", label: "দাম", render: (r) => taka(Number(r["price"])) },
        { key: "category_id", label: "ক্যাটাগরি", render: (r) => cats.find((c) => c.id === r["category_id"])?.name ?? "—" },
        { key: "active", label: "অবস্থা", render: (r) => (r["active"] ? "চালু" : "বন্ধ") },
      ]}
      fields={[
        { key: "name", label: "নাম", required: true },
        { key: "slug", label: "লিংক নাম (slug)", required: true, hint: "ইংরেজিতে, যেমন: invoice-pro" },
        { key: "tagline", label: "ছোট বিবরণ" },
        { key: "description", label: "পূর্ণ বিবরণ", type: "textarea" },
        { key: "price", label: "দাম (৳)", type: "number", required: true },
        { key: "old_price", label: "আগের দাম (৳)", type: "number" },
        { key: "category_id", label: "ক্যাটাগরি", type: "select", options: cats.map((c) => ({ value: c.id, label: c.name })) },
        { key: "image_url", label: "ছবির লিংক" },
        { key: "version", label: "ভার্সন" },
        { key: "file_size", label: "ফাইল সাইজ" },
        { key: "features", label: "ফিচার (প্রতি লাইনে একটি)", type: "list" },
        { key: "download_url", label: "ডাউনলোড লিংক", hint: "শুধু পেমেন্ট নিশ্চিত হওয়া ক্রেতারা দেখতে পাবে" },
        { key: "sort", label: "ক্রম", type: "number" },
        { key: "featured", label: "ফিচার্ড", type: "bool" },
        { key: "active", label: "চালু", type: "bool" },
      ]}
    />
  );
}
