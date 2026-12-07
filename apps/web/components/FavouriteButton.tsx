"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { HeartIcon } from "./icons";

export function FavouriteButton({ shopId }: { shopId: string }) {
  const supabase = getSupabase();
  const router = useRouter();
  const [uid, setUid] = useState<string | null>(null);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    (async () => {
      const { data: a } = await supabase.auth.getUser();
      if (!a.user) return;
      setUid(a.user.id);
      const { data } = await supabase.from("favourites").select("shop_id").eq("shop_id", shopId).maybeSingle();
      setFav(!!data);
    })();
  }, [supabase, shopId]);

  if (!supabase) return null;
  async function toggle() {
    if (!uid) return router.push("/login");
    const next = !fav;
    setFav(next);
    const { error } = next
      ? await supabase!.from("favourites").insert({ user_id: uid, shop_id: shopId })
      : await supabase!.from("favourites").delete().eq("shop_id", shopId);
    if (error) setFav(!next);
  }
  return (
    <button onClick={toggle} aria-pressed={fav} className={`group inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold bg-white ${fav ? "border-red-300 text-red-600" : "border-black/15"}`}>
      <HeartIcon width={22} height={22} filled={fav} /> {fav ? "Favourited" : "Favourite"}
    </button>
  );
}
