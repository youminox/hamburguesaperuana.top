"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { CHAT_ENDPOINT } from "@/lib/chat-constants";

const AMAZON_HOST_RE =
  /(?:^|\.)amazon\.(?:es|com|com\.mx|co\.uk|de|fr|it|ca|jp)$|(?:^|\.)amzn\.to$/i;

const NON_ARTICLE_PREFIXES = new Set([
  "",
  "categoria",
  "guias",
  "calculadora-hamburguesas",
  "carlos-eden-lingan-borja",
  "sobre-nosotros",
  "politica-de-privacidad",
  "terminos-y-condiciones",
  "aviso-afiliados-amazon",
  "aviso-legal",
  "mapa-del-sitio",
]);

function extractArticleSlug(pathname: string): string | null {
  const clean = pathname.replace(/^\/+|\/+$/g, "");
  if (!clean || clean.includes("/")) return null;
  if (NON_ARTICLE_PREFIXES.has(clean)) return null;
  return clean;
}

export default function ClientEffects() {
  const pathname = usePathname();

  // 1. GPU-accelerated scroll reveals
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (els.length === 0) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  // 2. Global 0ms non-blocking Amazon affiliate click tracker (preserves direct Amazon URLs 100%)
  useEffect(() => {
    const handleGlobalClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || !anchor.href) return;

      let parsed: URL;
      try {
        parsed = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (!AMAZON_HOST_RE.test(parsed.hostname)) return;

      let visitorId: string | null = null;
      let sessionId: string | null = null;
      try {
        visitorId = window.localStorage.getItem("hp_visitor_id");
        sessionId = window.localStorage.getItem("hp_session_id");
      } catch {
        // ignore storage limits
      }

      const payload = {
        action: "track_click",
        category: "amazon",
        target_url: parsed.href,
        page_url: window.location.href,
        article_slug: anchor.dataset.articleSlug || extractArticleSlug(window.location.pathname),
        article_title:
          document.querySelector("h1")?.textContent?.trim().slice(0, 180) ||
          document.title.slice(0, 180),
        visitor_id: visitorId,
        session_id: sessionId,
      };

      const serialized = JSON.stringify(payload);
      try {
        if (typeof navigator.sendBeacon === "function") {
          const ok = navigator.sendBeacon(
            CHAT_ENDPOINT,
            new Blob([serialized], { type: "text/plain;charset=UTF-8" })
          );
          if (ok) return;
        }
      } catch {
        // fallback to keepalive fetch
      }

      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: serialized,
        keepalive: true,
      }).catch(() => {});
    };

    document.addEventListener("click", handleGlobalClick, true);
    return () => document.removeEventListener("click", handleGlobalClick, true);
  }, []);

  return null;
}
