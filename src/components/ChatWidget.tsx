"use client";

import { useState, useEffect, useRef } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";

interface ChatProductCard {
  id: string;
  asin: string | null;
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean | null;
  isOutOfStock: boolean | null;
  urlES: string;
  urlUS: string;
  live: boolean;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatProductCard[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor experto de HamburguesaPeruana.top. Pregúntame dónde comer las mejores smash burgers en Lima o provincias, cómo preparar una Royal o A lo Pobre casera, o qué prensa, plancha o picadora elegir en Amazon.";

const QUICK_PROMPTS = [
  "¿Cuáles son las 3 mejores smash burgers en Miraflores?",
  "¿Qué corte de carne pido en Perú para un blend 80/20?",
  "¿Qué prensa smash y plancha de hierro fundido recomiendas en Amazon?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<AmazonStoreRegion>("US");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>(QUICK_PROMPTS);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  useEffect(() => {
    const onOpen = (ev: Event) => {
      setOpen(true);
      const detail = (ev as CustomEvent<{ prompt?: string }>).detail;
      if (detail?.prompt) setInput(detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  function getOrCreateVisitorId(): string {
    try {
      const existing = window.localStorage.getItem("hp_visitor_id");
      if (existing) return existing;
      const fresh = `hp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem("hp_visitor_id", fresh);
      return fresh;
    } catch {
      return "hp_anon";
    }
  }

  async function sendMessage(textToSend?: string) {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const visitorId = getOrCreateVisitorId();
      const detectedRegion = detectUserAmazonRegion();
      setRegion(detectedRegion);

      let sessionId: string | null = null;
      try {
        sessionId = window.localStorage.getItem("hp_session_id");
      } catch {
        sessionId = null;
      }

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: detectedRegion,
          message: text,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        session_id?: string;
        reply?: string;
        suggested_options?: string[];
        recommended_products?: ChatProductCard[];
      };

      if (data.session_id) {
        try {
          window.localStorage.setItem("hp_session_id", data.session_id);
        } catch {
          // ignore
        }
      }

      if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
        setSuggestions(data.suggested_options);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            "Usa nuestra Guía Interactiva con Google Maps arriba o la Calculadora Blend 80/20 para encontrar tu burger ideal.",
          recommended_products: Array.isArray(data.recommended_products)
            ? data.recommended_products
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Hubo un problema temporal de conexión. Mientras tanto, puedes explorar el mapa de los 55 locales del Perú o nuestras comparativas de equipo smash.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const storeLabel = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <>
      {/* Floating Ember-Gold Chat Trigger (#chat aesthetic from reference HTML) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir chat asesor de hamburguesas"
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#E3B23C] text-[#17130F] shadow-2xl shadow-black/60 transition hover:scale-105 hover:bg-[#f2c652] cursor-pointer sm:h-16 sm:w-16"
      >
        {open ? (
          <span className="text-xl font-bold">✕</span>
        ) : (
          <svg
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          >
            <path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z" />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[540px] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-[#E3B23C]/40 bg-[#14100A] text-[#F6EEDC] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#E3B23C]/20 bg-[#1B150E] px-5 py-3.5">
            <div>
              <p className="font-display text-base text-[#E3B23C]">Asesor Burger Perú IA</p>
              <p className="text-[11px] text-[#F6EEDC]/65">
                Rutas en Perú · Recetas Smash · Equipo {storeLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-[#F6EEDC]/20 px-2.5 py-1 text-xs hover:border-[#E3B23C] cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-xs leading-relaxed">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 whitespace-pre-wrap ${
                    m.role === "user"
                      ? "ml-auto bg-[#E3B23C] font-medium text-[#110E09]"
                      : "bg-[#211A11] text-[#F6EEDC]/92 border border-[#F6EEDC]/10"
                  }`}
                >
                  {m.content}
                </div>

                {m.role === "assistant" &&
                  Array.isArray(m.recommended_products) &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 pr-2">
                      {m.recommended_products.map((prod, pIdx) => {
                        const showLivePrice =
                          region === "ES" &&
                          Boolean(prod.live) &&
                          Boolean(prod.priceDisplay) &&
                          !prod.isOutOfStock;
                        const href = region === "ES" ? prod.urlES : prod.urlUS;

                        return (
                          <div
                            key={`${prod.id}-${pIdx}`}
                            className="flex items-start gap-2.5 rounded-2xl border border-[#E3B23C]/30 bg-[#1B150E] p-2.5 shadow-md"
                          >
                            {prod.imageUrl && (
                              <a
                                href={href}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                data-article-slug="chat-ia"
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white p-1.5"
                              >
                                <img
                                  src={prod.imageUrl}
                                  alt={prod.title}
                                  loading="lazy"
                                  className="max-h-full max-w-full object-contain"
                                />
                              </a>
                            )}

                            <div className="min-w-0 flex-1 space-y-1">
                              {prod.badge && (
                                <span className="inline-block rounded-full border border-[#E3B23C]/40 bg-[#E3B23C]/12 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#E3B23C]">
                                  {prod.badge}
                                </span>
                              )}
                              <p className="line-clamp-2 text-[11.5px] font-semibold leading-snug text-[#F6EEDC]">
                                {prod.title}
                              </p>

                              {/* Price + Discount + Stock ONLY for ES Live */}
                              {region === "ES" && prod.live && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {showLivePrice && (
                                    <span className="text-xs font-extrabold text-[#E3B23C]">
                                      {prod.priceDisplay}
                                    </span>
                                  )}
                                  {showLivePrice &&
                                    prod.listPriceDisplay &&
                                    prod.listPriceDisplay !== prod.priceDisplay && (
                                      <span className="text-[10px] text-[#F6EEDC]/45 line-through">
                                        {prod.listPriceDisplay}
                                      </span>
                                    )}
                                  {showLivePrice &&
                                    typeof prod.savingsPercentage === "number" &&
                                    prod.savingsPercentage > 0 && (
                                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9.5px] font-bold text-white">
                                        -{prod.savingsPercentage}%
                                      </span>
                                    )}
                                  {prod.isOutOfStock ? (
                                    <span className="text-[10px] font-semibold text-amber-300">
                                      Sin stock
                                    </span>
                                  ) : prod.inStock ? (
                                    <span className="text-[10px] font-semibold text-emerald-400">
                                      ✓ En stock
                                    </span>
                                  ) : null}
                                </div>
                              )}

                              <a
                                href={href}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                data-article-slug="chat-ia"
                                className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E3B23C] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#110E09] transition hover:bg-[#f2c652]"
                              >
                                <span>Ver en {storeLabel}</span>
                                <span>↗</span>
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="max-w-[75%] rounded-2xl bg-[#211A11] px-3.5 py-2.5 text-[#E3B23C]">
                Preparando recomendación...
              </div>
            )}
          </div>

          {suggestions.length > 0 && messages.length <= 3 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#F6EEDC]/10 bg-[#18120B] px-3 py-2">
              {suggestions.slice(0, 3).map((q, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="rounded-full border border-[#E3B23C]/35 bg-[#110E09] px-2.5 py-1 text-[10.5px] text-[#F6EEDC]/85 transition hover:border-[#E3B23C] hover:text-[#E3B23C] cursor-pointer text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex gap-2 border-t border-[#E3B23C]/20 bg-[#1B150E] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta sobre hamburguesas..."
              className="flex-1 rounded-full border border-[#F6EEDC]/20 bg-[#110E09] px-4 py-2 text-xs text-[#F6EEDC] placeholder:text-[#F6EEDC]/45 focus:border-[#E3B23C] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#E3B23C] px-4 py-2 text-xs font-bold text-[#110E09] transition hover:bg-[#f2c652] disabled:opacity-50 cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </>
  );
}
