"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonLinkInput,
  type AmazonStoreRegion,
} from "@/lib/amazon";

interface AmazonButtonProps extends AmazonLinkInput {
  label?: string;
  articleSlug?: string;
  variant?: "primary" | "outline" | "compact";
  className?: string;
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label = "Ver precio en Amazon",
  articleSlug,
  variant = "primary",
  className = "",
}: AmazonButtonProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const href = buildAmazonUrl({ queryES, queryUS, asinES, asinUS }, region);
  const storeSuffix = region === "ES" ? "Amazon.es" : "Amazon.com";

  const styles =
    variant === "compact"
      ? "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#E3B23C] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#110E09] transition hover:bg-[#f2c652]"
      : variant === "outline"
      ? "inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#E3B23C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#E3B23C] transition hover:bg-[#E3B23C] hover:text-[#110E09]"
      : "inline-flex items-center justify-center gap-2 rounded-full bg-[#E3B23C] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#110E09] shadow-lg shadow-[#E3B23C]/20 transition hover:-translate-y-0.5 hover:bg-[#f2c652]";

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      data-article-slug={articleSlug}
      className={`${styles} ${className}`}
    >
      <span>{label}</span>
      <span className="opacity-75 text-[10px]">({storeSuffix}) ↗</span>
    </a>
  );
}
