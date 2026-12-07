/** Format kobo as Nigerian naira, e.g. 2500000 -> "₦25,000" */
export function naira(kobo: number): string {
  const n = kobo / 100;
  return "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 2 });
}
export function greeting(date = new Date()): string {
  const h = date.getHours();
  return h < 12 ? "Good morning!" : h < 17 ? "Good afternoon!" : "Good evening!";
}
