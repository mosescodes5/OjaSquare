// DEV ONLY. Creates test users and a test shop in YOUR dev Supabase project.
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";

// Load .env.local if present (Codespaces secrets already arrive as environment variables).
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."); process.exit(1); }
if (process.env.ALLOW_DEV_SEED !== "true") {
  console.error("Refusing to run. Set ALLOW_DEV_SEED=true to confirm this is a DEV project with no real data.");
  process.exit(1);
}
console.log("Seeding project:", new URL(url).host);

const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const PASSWORD = "DevPass#2026"; // keep in sync with lib/dev-accounts.ts
const users = [
  { key: "customer", email: "customer@dev.ojasquare.test", first: "Ada", last: "Customer" },
  { key: "seller", email: "seller@dev.ojasquare.test", first: "Bisi", last: "Seller" },
  { key: "admin", email: "admin@dev.ojasquare.test", first: "Admin", last: "User" },
];

async function ensureUser(u) {
  const { data, error } = await admin.auth.admin.createUser({
    email: u.email, password: PASSWORD, email_confirm: true,
    user_metadata: { first_name: u.first, last_name: u.last },
  });
  if (!error) return data.user.id;
  const { data: list, error: e2 } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (e2) throw e2;
  const found = list.users.find((x) => x.email === u.email);
  if (!found) throw error;
  await admin.auth.admin.updateUserById(found.id, { password: PASSWORD });
  return found.id;
}
const check = (r, what) => { if (r.error) { console.error(`Failed: ${what}:`, r.error.message); process.exit(1); } return r.data; };

const ids = {};
for (const u of users) { ids[u.key] = await ensureUser(u); console.log("user ok:", u.email); }

check(await admin.from("user_roles").upsert({ user_id: ids.admin, role: "admin" }, { onConflict: "user_id,role" }), "admin role");

const market = check(await admin.from("markets").select("id").eq("name", "Mile 12 Market").maybeSingle(), "find market");
if (!market) { console.error("Market not found. Run supabase/seed.sql first."); process.exit(1); }

let shop = check(await admin.from("shops").select("id").eq("owner_id", ids.seller).maybeSingle(), "find shop");
if (!shop) {
  shop = check(await admin.from("shops").insert({
    owner_id: ids.seller, market_id: market.id, name: "Mama Bisi Fresh (TEST)", stall_number: "A12",
    description: "Demo shop for testing. Not a real seller.", status: "approved",
  }).select("id").single(), "create shop");
} else {
  check(await admin.from("shops").update({ status: "approved" }).eq("id", shop.id), "approve shop");
}

const { count } = await admin.from("products").select("*", { count: "exact", head: true }).eq("shop_id", shop.id);
if (!count) {
  const cats = Object.fromEntries(check(await admin.from("product_categories").select("id,name"), "categories").map((c) => [c.name, c.id]));
  const rows = [
    ["Fresh Tomatoes", "Vegetables & Fruits", "crate", 400000, 12],
    ["Rodo (Scotch Bonnet)", "Vegetables & Fruits", "paint_bucket", 250000, 8],
    ["Red Onions", "Vegetables & Fruits", "kg", 320000, 25],
    ["Local Rice (Ofada)", "Grains & Rice", "bag", 2500000, 30],
    ["Brown Beans", "Grains & Rice", "paint_bucket", 800000, 20],
    ["White Garri", "Foodstuff", "paint_bucket", 180000, 40],
  ];
  check(await admin.from("products").insert(rows.map(([name, cat, unit, price, stock]) => ({
    shop_id: shop.id, name, category_id: cats[cat] ?? null, unit, price_kobo: price, stock_qty: stock,
  }))), "create products");
}
console.log("\nDone. Open /dev-login and choose Customer, Seller or Admin.");
