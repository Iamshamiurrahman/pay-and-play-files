import { createFileRoute } from "@tanstack/react-router";
import { Crud } from "@/components/admin/crud";

export const Route = createFileRoute("/_authenticated/pv-panel-bc4b658d-manage/categories")({
  component: () => (
    <Crud table="categories" title="ক্যাটাগরি" invalidate={["categories"]}
      columns={[{ key: "icon", label: "আইকন" }, { key: "name", label: "নাম" }, { key: "slug", label: "slug" }, { key: "sort", label: "ক্রম" }]}
      fields={[
        { key: "name", label: "নাম", required: true },
        { key: "slug", label: "লিংক নাম (slug)", required: true },
        { key: "icon", label: "আইকন (ইমোজি)" },
        { key: "sort", label: "ক্রম", type: "number" },
      ]}
    />
  ),
});
