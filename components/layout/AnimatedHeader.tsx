"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { Menu, Search, User, ShoppingBag, ShieldCheck } from "lucide-react";
import { useCartStore, cartCount } from "@/lib/cart-store";
import { ButtonLink } from "@/components/ui/Button";
import LogoMark from "@/components/ui/LogoMark";
import AnimatedMenu from "./AnimatedMenu";

const NAV = [
  { href: "/produits", match: "/produits", label: "Bornes de recharge" },
  { href: "/installation", match: "/installation", label: "Installation" },
  { href: "/simulateur", match: "/simulateur", label: "Simulateur" },
  { href: "/guides", match: "/guides", label: "Conseils" },
];

const ICON = "h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-paper/5";

type SessionUser = { name: string | null; email: string; role: string };

export default function AnimatedHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const lines = useCartStore((s) => s.lines);
  const toggleCart = useCartStore((s) => s.toggle);
  const lastAddedKey = useCartStore((s) => s.lastAddedKey);
  const count = cartCount(lines);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setUser(data.user ?? null))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let compact = false;
    const onScroll = () => {
      const shouldCompact = window.scrollY > 80;
      if (shouldCompact !== compact) {
        compact = shouldCompact;
        gsap.to(header, {
          paddingTop: compact ? "0.4rem" : "1rem",
          paddingBottom: compact ? "0.4rem" : "1rem",
          backgroundColor: compact ? "rgba(250,249,246,0.92)" : "rgba(250,249,246,0)",
          backdropFilter: compact ? "blur(14px)" : "blur(0px)",
          borderColor: compact ? "rgba(20,23,28,0.08)" : "rgba(20,23,28,0)",
          duration: 0.5,
          ease: "power2.out",
        });
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!lastAddedKey || !badgeRef.current) return;
    gsap.fromTo(badgeRef.current, { scale: 1.6 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
  }, [lastAddedKey]);

  const isAdmin = user?.role === "ADMIN";

  return (
    <>
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 border-b border-transparent px-6 py-4 md:px-12" style={{ backgroundColor: "rgba(250,249,246,0)" }}>
        <div className="mx-auto flex max-w-content items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-lg tracking-tight text-paper">
            <LogoMark className="h-7 w-7" />
            <span><span className="font-normal">choisis</span><span className="font-normal text-fog">ta</span><span className="font-extrabold">borne</span></span>
          </Link>

          <nav aria-label="Navigation principale" className="hidden items-center gap-7 text-[15px] font-medium lg:flex">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.match);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-2 transition-colors after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-charge after:transition-transform after:duration-300 hover:text-paper hover:after:scale-x-100 ${active ? "text-paper after:scale-x-100" : "text-paper/75 after:scale-x-0"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 text-paper">
            <Link href="/produits" aria-label="Rechercher un produit" className={`hidden sm:flex ${ICON}`}><Search size={20} strokeWidth={1.5} /></Link>
            {isAdmin && (
              <Link href="/admin" aria-label="Administration" title="Administration" className="hidden items-center gap-1.5 text-xs font-semibold text-charge transition-opacity hover:opacity-70 lg:flex">
                <ShieldCheck size={18} strokeWidth={1.7} /> Admin
              </Link>
            )}
            <Link href="/compte" aria-label={user ? `Compte de ${user.name || user.email}` : "Compte"} className={`flex ${ICON}`}>
              <User size={20} strokeWidth={1.5} />
            </Link>
            <button type="button" aria-label={count > 0 ? `Ouvrir le panier, ${count} article${count > 1 ? "s" : ""}` : "Ouvrir le panier"} onClick={toggleCart} className={`relative flex ${ICON}`}>
              <ShoppingBag size={20} strokeWidth={1.5} />
              {count > 0 && <span ref={badgeRef} className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-charge text-[11px] font-semibold text-white">{count}</span>}
            </button>
            <ButtonLink href="/installation#devis" size="sm" className="ml-3 !hidden lg:!inline-flex">Devis gratuit</ButtonLink>
            <button type="button" aria-label="Ouvrir le menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className={`flex lg:hidden ${ICON}`}><Menu size={22} strokeWidth={1.5} /></button>
          </div>
        </div>
      </header>
      <AnimatedMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}
