"use client";
import { useState } from "react";

/** Lazy-loaded photo with a coloured fallback when there is no image or it fails to load. */
export function Photo({ src, tone, alt, className }: { src?: string | null; tone: string; alt: string; className?: string }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) {
    return <div className={className} style={{ background: `linear-gradient(135deg, ${tone}, ${tone}99)` }} role="img" aria-label={alt} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={`${className ?? ""} object-cover`} />;
}
