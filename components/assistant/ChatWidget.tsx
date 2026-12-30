"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, MessageCircle, X } from "lucide-react";
import { CHAT_SUGGESTIONS, MAX_HISTORY, MAX_QUESTION, type ChatMessage } from "@/lib/assistant-config";

const WELCOME = "Bonjour ! Je suis l'assistant automatique de la boutique. Posez-moi votre question sur nos bornes, la livraison, l'installation ou les retours.";

const LINK = /\[([^\]]+)\]\(((?:\/(?!\/)|tel:|mailto:)[^\s)]*)\)/g;

/** Texte simple avec liens. Seules les pages du site, le téléphone et l'e-mail deviennent cliquables. */
function RichText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of Array.from(text.matchAll(LINK))) {
    parts.push(text.slice(last, m.index));
    const className = "font-medium text-charge-bright underline underline-offset-4";
    parts.push(
      m[2].startsWith("/")
        ? <Link key={m.index} href={m[2]} onClick={onNavigate} className={className}>{m[1]}</Link>
        : <a key={m.index} href={m[2]} className={className}>{m[1]}</a>,
    );
    last = m.index! + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

/** `ai` : les réponses sont rédigées par une intelligence artificielle, le visiteur doit le savoir. */
export default function ChatWidget({ ai }: { ai: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Sur téléphone, viser le champ ouvrirait le clavier par-dessus la discussion.
    (window.matchMedia("(pointer: fine)").matches ? inputRef : closeRef).current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const log = logRef.current;
    if (!open || !log) return;
    // La dernière question reste en haut : une longue réponse se lit depuis son début.
    const last = log.querySelector<HTMLElement>("[data-last-question]");
    log.scrollTop = last ? last.offsetTop - log.offsetTop - 16 : 0;
  }, [open, messages, pending, error]);

  // Ni dans l'administration, ni pendant le paiement.
  if (/^\/(admin|commande|paiement)/.test(pathname)) return null;

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  };

  // Sur téléphone, la discussion couvre la page : on la referme pour montrer le lien ouvert.
  const onNavigate = () => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  };

  async function ask(question: string) {
    const content = question.trim();
    if (!content || pending) return;
    // L'historique envoyé commence toujours par une question du visiteur.
    const recent = messages.slice(-MAX_HISTORY);
    const history = recent.slice(Math.max(0, recent.findIndex((m) => m.role === "user")));
    const next: ChatMessage[] = [...history, { role: "user", content }];
    setMessages([...messages, { role: "user", content }]);
    setInput("");
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.reply) throw new Error(data.error);
      setMessages((all) => [...all, { role: "assistant", content: data.reply }]);
    } catch (e) {
      // La question revient dans le champ pour pouvoir réessayer.
      setMessages(messages);
      setInput(content);
      setError((e instanceof Error && !(e instanceof TypeError) && e.message) || "Connexion impossible. Vérifiez votre réseau et réessayez.");
    } finally {
      setPending(false);
    }
  }

  const bubble = "max-w-[88%] whitespace-pre-line break-words rounded-2xl px-4 py-3 text-sm leading-6";

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir l'assistant"
          aria-expanded={false}
          className="btn-wave btn-wave-primary fixed bottom-[calc(1rem+var(--buy-bar,0px))] right-4 z-[45] flex h-14 w-14 items-center justify-center gap-2 rounded-full bg-paper font-semibold text-white shadow-xl sm:w-auto sm:px-5 lg:bottom-5 lg:right-5"
          style={{ position: "fixed" }}
        >
          <MessageCircle size={22} aria-hidden="true" />
          <span className="hidden text-sm sm:inline">Une question ?</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label="Assistant de la boutique"
          onKeyDown={(e) => e.key === "Escape" && close()}
          className="photo-in fixed inset-x-3 bottom-3 z-[65] flex h-[min(36rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-ink-soft shadow-2xl sm:left-auto sm:right-5 sm:w-96 lg:bottom-5"
        >
          <header className="flex shrink-0 items-center justify-between gap-3 bg-night px-5 py-3 text-white">
            <div>
              <h2 className="font-display text-base font-semibold">Assistant de la boutique</h2>
              <p className="text-xs text-white/75">{ai ? "Réponses rédigées par une IA, erreurs possibles" : "Réponses automatiques"}</p>
            </div>
            <button ref={closeRef} type="button" onClick={close} aria-label="Fermer l'assistant" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-white">
              <X size={20} aria-hidden="true" />
            </button>
          </header>

          <div ref={logRef} role="log" aria-live="polite" tabIndex={0} aria-label="Discussion" className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
            <p className={`${bubble} bg-ink-raised text-paper`}>{WELCOME}</p>
            {messages.map((m, i) => (
              <div key={i} data-last-question={m.role === "user" && i >= messages.length - 2 ? "" : undefined} className={m.role === "user" ? "flex justify-end" : ""}>
                <p className={`${bubble} ${m.role === "user" ? "bg-charge text-white" : "bg-ink-raised text-paper"}`}>
                  {m.role === "user" ? m.content : <RichText text={m.content} onNavigate={onNavigate} />}
                </p>
              </div>
            ))}
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {CHAT_SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="min-h-11 rounded-full border border-line px-4 py-2 text-left text-sm text-paper transition hover:border-charge">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {pending && <p className={`${bubble} w-fit animate-pulse bg-ink-raised text-paper/75`}>Je cherche la réponse…</p>}
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="shrink-0 border-t border-line p-3"
          >
            <div className="flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_QUESTION}
                aria-label="Votre question"
                placeholder="Votre question"
                autoComplete="off"
                enterKeyHint="send"
                // 16 px : en dessous, l'iPhone agrandit la page au toucher.
                className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-white px-4 text-base text-paper outline-none focus:border-charge"
              />
              <button type="submit" disabled={pending || !input.trim()} aria-label="Envoyer" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-charge text-white transition disabled:opacity-40">
                <ArrowUp size={20} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 px-1 text-xs leading-5 text-fog">
              N&apos;écrivez pas de données personnelles.{" "}
              <Link href="/contact" onClick={onNavigate} className="underline underline-offset-4">Parler à l&apos;équipe</Link>
            </p>
          </form>
        </section>
      )}
    </>
  );
}
