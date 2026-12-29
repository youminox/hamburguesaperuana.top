"use client";

import type { ArticleProduct } from "@/lib/types";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  rank?: number;
  articleSlug?: string;
  compact?: boolean;
}

export default function AmazonProductCard({
  product,
  rank,
  articleSlug,
  compact = false,
}: AmazonProductCardProps) {
  return (
    <div
      data-reveal=""
      className="rounded-3xl border border-[#E3B23C]/25 bg-[#1A150E] p-6 text-[#F6EEDC] shadow-xl transition hover:border-[#E3B23C]/55 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {typeof rank === "number" && (
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#E3B23C] px-2.5 text-xs font-bold text-[#110E09]">
                #{rank}
              </span>
            )}
            {product.badge && (
              <span className="rounded-full border border-[#E3B23C]/40 bg-[#E3B23C]/12 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#E3B23C]">
                {product.badge}
              </span>
            )}
            {product.priceRange && (
              <span className="rounded-full bg-[#F6EEDC]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#F6EEDC]/80">
                {product.priceRange}
              </span>
            )}
          </div>
          <h3 className="font-display text-2xl leading-snug text-[#F6EEDC]">
            {product.name}
          </h3>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E3B23C]/90">
            Ideal para: {product.bestFor}
          </p>
        </div>

        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={product.asinES}
          asinUS={product.asinUS}
          articleSlug={articleSlug}
          label="Ver oferta en Amazon"
          variant={compact ? "compact" : "primary"}
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[#F6EEDC]/82 sm:text-[15px]">
        {product.analysis}
      </p>

      {product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec, idx) => (
            <span
              key={idx}
              className="rounded-xl border border-[#F6EEDC]/12 bg-[#110E09] px-3 py-1 text-xs text-[#F6EEDC]/80"
            >
              • {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros.length > 0 || product.cons.length > 0) && (
        <div className="mt-5 grid gap-4 border-t border-[#F6EEDC]/10 pt-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-emerald-950/35 border border-emerald-500/20 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              ✓ Puntos fuertes
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#F6EEDC]/85">
              {product.pros.map((pro, i) => (
                <li key={i}>+ {pro}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-red-950/30 border border-red-500/20 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-red-400">
              ✕ Aspectos a mejorar
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#F6EEDC]/85">
              {product.cons.map((con, i) => (
                <li key={i}>− {con}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
