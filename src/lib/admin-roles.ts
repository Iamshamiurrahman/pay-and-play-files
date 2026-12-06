// Admin roles: which parts of the admin each team role can open and change. Pure helpers, shared by the
// server (which enforces them) and the admin screens (which hide what a role cannot use).

export const ROLES = ["Owner", "Admin", "Manager", "Editor", "Support"] as const;
export type Role = (typeof ROLES)[number];
/** Chosen in the invite form to take someone's admin access away. */
export const REMOVE_ACCESS = "Remove access";

export type Area =
  | "catalog" // products, plans, categories
  | "stock" // account stock
  | "orders" // orders and delivery
  | "customers"
  | "payments" // payment records (not the gateway settings)
  | "refunds"
  | "coupons"
  | "website" // pages, homepage, navigation, media, FAQs & policies
  | "support" // support inbox and product requests
  | "reports"
  | "settings" // store, delivery and notification settings
  | "payment-settings" // PayStation merchant ID and password
  | "team"
  | "activity";

const ALL: Area[] = [
  "catalog",
  "stock",
  "orders",
  "customers",
  "payments",
  "refunds",
  "coupons",
  "website",
  "support",
  "reports",
  "settings",
  "payment-settings",
  "team",
  "activity",
];

export const ACCESS: Record<Role, Area[]> = {
  Owner: ALL,
  Admin: ALL.filter((a) => a !== "payment-settings" && a !== "team"),
  Manager: [
    "catalog",
    "stock",
    "orders",
    "customers",
    "payments",
    "refunds",
    "coupons",
    "support",
    "reports",
    "activity",
  ],
  Editor: ["catalog", "website"],
  Support: ["orders", "stock", "customers", "refunds", "support"],
};

/** One line per role, for the team screens. */
export const ROLE_SUMMARY: Record<Role, string> = {
  Owner: "Everything, including payment settings and the team.",
  Admin: "Everything except payment settings and the team.",
  Manager: "Products, stock, orders, customers, payments, refunds, coupons, support and reports.",
  Editor:
    "Products, categories and the website (pages, homepage, navigation, media, FAQs and policies).",
  Support: "Orders and delivery, stock, customers, refunds and the support inbox.",
};

export const isRole = (v: unknown): v is Role => ROLES.includes(v as Role);
export const can = (role: Role, area: Area) => ACCESS[role].includes(area);

/** Admin screen number (see src/admin-cms/config.ts) → the area it belongs to. Unlisted screens are open to every role. */
export const SCREEN_AREA: Record<number, Area> = {
  2: "catalog",
  3: "catalog",
  4: "catalog",
  5: "catalog",
  6: "catalog",
  7: "catalog",
  53: "catalog",
  8: "stock",
  9: "stock",
  10: "stock",
  11: "stock",
  51: "stock",
  54: "stock",
  12: "orders",
  13: "orders",
  14: "orders",
  15: "orders",
  16: "orders",
  49: "orders",
  50: "orders",
  52: "orders",
  17: "customers",
  18: "customers",
  19: "payments",
  20: "payments",
  21: "refunds",
  22: "refunds",
  23: "coupons",
  24: "coupons",
  25: "website",
  26: "website",
  27: "website",
  28: "website",
  29: "website",
  30: "website",
  31: "website",
  32: "website",
  33: "website",
  34: "support",
  35: "support",
  36: "support",
  37: "reports",
  38: "settings",
  40: "settings",
  41: "settings",
  39: "payment-settings",
  42: "team",
  43: "team",
  44: "activity",
};

/** Sidebar label → area, so the sidebar can mark what a role cannot open. */
export const SIDEBAR_AREA: Record<string, Area> = {
  Products: "catalog",
  Categories: "catalog",
  "Account stock": "stock",
  Orders: "orders",
  Customers: "customers",
  Payments: "payments",
  Refunds: "refunds",
  Coupons: "coupons",
  Pages: "website",
  Navigation: "website",
  "Media library": "website",
  "FAQs & policies": "website",
  Support: "support",
  "Product requests": "support",
  Reports: "reports",
  Settings: "settings",
  "Team & roles": "team",
  "Activity log": "activity",
};

const RECORD_AREA: Record<string, Area> = {
  plans: "catalog",
  refunds: "refunds",
  coupons: "coupons",
  pages: "website",
  faqs: "website",
  policies: "website",
  navigation: "website",
  media: "website",
  tickets: "support",
  requests: "support",
  rules: "settings",
  notifications: "settings",
  team: "team",
};

type ActionLike = {
  type: string;
  entity?: string | undefined;
  key?: string | undefined;
  group?: string | undefined;
  sections?: unknown;
  publish?: boolean | undefined;
};

/**
 * The areas that may run an admin action (any one of them is enough). An empty list means every admin may:
 * those are personal UI preferences such as a toggle's on/off state.
 */
export function actionAreas(a: ActionLike): Area[] {
  switch (a.type) {
    case "product.save":
    case "product.archive":
    case "product.visibility":
    case "category.save":
    case "category.delete":
      return ["catalog"];
    case "trash.purge":
      return a.entity === "orders" ? ["payments"] : [RECORD_AREA[a.entity ?? ""] ?? "settings"];
    case "order.trash":
    case "order.restore":
      return ["payments"]; // order records: owners, admins and managers
    case "order.status":
    case "order.deliver":
      return ["orders"];
    case "stock.add":
    case "stock.import":
    case "stock.update":
    case "stock.remove":
      return ["stock"];
    case "note.save":
      return String(a.key).startsWith("customer:") ? ["customers"] : ["orders"];
    case "record.save":
    case "record.remove":
    case "record.restore":
      return [RECORD_AREA[a.entity ?? ""] ?? "settings"];
    case "settings.store":
      return ["settings"];
    case "team.invite":
      return ["team"];
    case "media.upload":
      return ["website", "catalog"];
    case "ui.save": {
      if (a.publish || a.sections) return ["website"];
      const g = String(a.group ?? "");
      if (!g) return [];
      if (/^(product:|category:|new-product)/.test(g)) return ["catalog"];
      if (/^(homepage|navigation|home-banners)/.test(g)) return ["website"];
      // The brand colour is set both in the homepage editor and in store settings.
      if (g === "theme" || g === "store") return ["website", "settings"];
      if (/^(delivery|notification)/.test(g)) return ["settings"];
      return [];
    }
    default:
      return ["team"]; // unknown actions: owners only
  }
}

export const mayRun = (role: Role, a: ActionLike) => {
  const areas = actionAreas(a);
  return !areas.length || areas.some((x) => can(role, x));
};

/**
 * A member's role. Saved roles win. Before anyone has a saved Owner role, every admin is an Owner, so the
 * people who already run the store keep full access when roles are switched on.
 */
export function roleFor(email: string, saved: Record<string, string>): Role {
  const r = saved[email.toLowerCase()];
  if (isRole(r)) return r;
  return Object.values(saved).includes("Owner") ? "Admin" : "Owner";
}
