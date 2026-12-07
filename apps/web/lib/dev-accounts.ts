// DEV ONLY. Matches scripts/seed-dev.mjs. Never enable the dev login outside a dev project.
export const DEV_PASSWORD = "DevPass#2026";
export const DEV_ACCOUNTS = [
  { role: "Customer", email: "customer@dev.ojasquare.test", to: "/", blurb: "Browse, add to cart, order, chat" },
  { role: "Seller", email: "seller@dev.ojasquare.test", to: "/seller", blurb: "Approved test shop with products" },
  { role: "Admin", email: "admin@dev.ojasquare.test", to: "/admin", blurb: "Approve sellers, manage markets" },
] as const;
