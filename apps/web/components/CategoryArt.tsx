import type { ReactNode } from "react";

// Original OjaSquare category illustrations (simple flat shapes, no third-party art).
const art: Record<string, ReactNode> = {
  "Foodstuff": <><path d="M12 30h40l-4 22a4 4 0 0 1-4 3H20a4 4 0 0 1-4-3z" fill="#F4A340" /><path d="M20 30l9-14M44 30l-9-14" stroke="#167C45" strokeWidth="3.5" strokeLinecap="round" /><circle cx="27" cy="23" r="5.5" fill="#D62828" /><circle cx="38" cy="21" r="5.5" fill="#25A765" /></>,
  "Vegetables & Fruits": <><circle cx="26" cy="38" r="15" fill="#E4572E" /><path d="M26 23c-1-5 2-8 6-9M20 25c3-3 6-3 9-1" stroke="#167C45" strokeWidth="3" strokeLinecap="round" fill="none" /><ellipse cx="45" cy="42" rx="7" ry="11" fill="#F4A340" transform="rotate(25 45 42)" /></>,
  "Grains & Rice": <><path d="M16 22h32l5 30a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" fill="#E9D8A6" /><path d="M16 22c4-6 28-6 32 0" stroke="#C9A66B" strokeWidth="4" fill="none" strokeLinecap="round" /><rect x="22" y="34" width="20" height="9" rx="3" fill="#167C45" /></>,
  "Meat & Poultry": <><ellipse cx="29" cy="28" rx="16" ry="14" fill="#C97A4B" transform="rotate(-20 29 28)" /><path d="M38 38l11 11" stroke="#F3E7D3" strokeWidth="5" strokeLinecap="round" /><circle cx="52" cy="52" r="4" fill="#F3E7D3" /></>,
  "Fish & Seafood": <><ellipse cx="28" cy="32" rx="19" ry="11" fill="#5BB5E0" /><path d="M44 32l13-9v18z" fill="#3A8FBF" /><circle cx="19" cy="29" r="2.5" fill="#fff" /></>,
  "Provisions": <><rect x="14" y="20" width="22" height="34" rx="4" fill="#9D4EDD" /><rect x="14" y="30" width="22" height="10" fill="#E9D8FF" /><rect x="38" y="30" width="14" height="24" rx="3" fill="#F4A340" /></>,
  "Household Items": <><path d="M16 24h32l-4 30H20z" fill="#4C8DFF" /><ellipse cx="32" cy="24" rx="16" ry="4" fill="#9CC2FF" /><path d="M18 24c0-12 28-12 28 0" stroke="#2F5FBF" strokeWidth="3" fill="none" /></>,
  "Drinks & Beverages": <><rect x="25" y="12" width="14" height="10" rx="3" fill="#D62828" /><path d="M22 22h20l3 30a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3z" fill="#F4A340" /><rect x="22" y="32" width="20" height="10" fill="#fff" opacity=".8" /></>,
  "Personal Care": <><rect x="22" y="26" width="20" height="30" rx="5" fill="#B38CF0" /><rect x="28" y="12" width="8" height="14" rx="2" fill="#7B4DC4" /><circle cx="46" cy="18" r="4" fill="#F7B6D2" /></>,
  "Cooking Ingredients": <><path d="M20 24h24v26a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5z" fill="#F4A340" /><rect x="18" y="16" width="28" height="8" rx="3" fill="#167C45" /><path d="M26 34h12M26 42h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>,
};
export const categoryTone: Record<string, string> = {
  "Foodstuff": "#FFF5DC", "Vegetables & Fruits": "#E6F7EC", "Grains & Rice": "#FFF0DE", "Meat & Poultry": "#FCE9EA",
  "Fish & Seafood": "#E4F3FB", "Provisions": "#F0EAFB", "Household Items": "#E8F0FF", "Drinks & Beverages": "#FFEFF4",
  "Personal Care": "#F2ECFF", "Cooking Ingredients": "#FFEEDD",
};
export function CategoryArt({ name, className }: { name: string; className?: string }) {
  return <svg viewBox="0 0 64 64" className={className} aria-hidden>{art[name] ?? art["Foodstuff"]}</svg>;
}
