"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";
import Clock from "./Clock";
import Logo from "./header/Logo";
import LanguageSwitcher from "./header/LanguageSwitcher";
import LocationPicker from "./header/LocationPicker";
import Notifications from "./header/Notifications";
import UserMenu from "./header/UserMenu";
import SearchBox from "./header/SearchBox";
import { isActiveNav, useNavLinks } from "./header/nav";

export { Logo };

export default function Header() {
  const pathname = usePathname();
  const { t, href } = useI18n();
  const user = useTasteStore((s) => s.user);
  const logout = useTasteStore((s) => s.logout);
  const navLinks = useNavLinks();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu after navigating.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-outline-variant/30 bg-surface-container-lowest/90 shadow-[0_1px_8px_rgba(0,0,0,0.03)] backdrop-blur-xl">
      <div className="mx-auto flex h-20 w-full items-center justify-between gap-6 px-4 md:px-8">
        <Logo />

        <div className="hidden max-w-3xl flex-1 items-center gap-4 px-4 lg:flex">
          <LocationPicker />
          <SearchBox />
        </div>

        <nav className="hidden shrink-0 items-center gap-6 lg:flex">
          {navLinks.map((l) => {
            const active = isActiveNav(pathname, l.href, href("/"));
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-title-lg font-semibold transition-colors",
                  active
                    ? "border-b-2 border-primary pb-1 text-primary"
                    : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 md:gap-4">
          <Clock className="hidden md:flex" />
          <LanguageSwitcher />
          <Link
            href={href("/reviews/new")}
            className="flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-title-md font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container md:px-5"
          >
            <HugeiconsIcon icon={Add01Icon} size={22} />
            <span className="hidden sm:inline">{t.header.post}</span>
          </Link>
          <Notifications />
          <UserMenu />
          <button
            type="button"
            aria-label={t.header.toggleMenu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="rounded-lg p-2 text-on-surface hover:bg-surface-container lg:hidden"
          >
            <HugeiconsIcon icon={menuOpen ? Cancel01Icon : Menu01Icon} size={24} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-outline-variant/30 bg-surface-container-lowest px-4 py-4 lg:hidden">
          <Clock className="mb-3 w-full md:hidden" />
          <div className="mb-3">
            <LocationPicker className="w-full" />
          </div>
          <SearchBox className="mb-4" />
          <nav className="flex flex-col">
            {[
              ...navLinks,
              { label: t.header.menu.saved, href: href("/saved") },
              { label: t.header.menu.foodies, href: href("/foodies") },
              ...(user?.isAdmin ? [{ label: t.header.menu.adminSpots, href: href("/admin/spots") }] : []),
              { label: t.header.menu.about, href: href("/about") },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-title-md font-semibold",
                  isActiveNav(pathname, l.href, href("/"))
                    ? "bg-primary-fixed text-primary"
                    : "text-on-surface-variant",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap gap-2 border-t border-outline-variant/30 pt-3 sm:hidden">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void logout();
                }}
                className="rounded-lg bg-surface-container px-4 py-2 text-label-md font-semibold text-on-surface"
              >
                {t.header.menu.logout} ({user.name})
              </button>
            ) : (
              <>
                <Link
                  href={href("/login")}
                  className="rounded-lg bg-primary px-4 py-2 text-label-md font-semibold text-on-primary"
                >
                  {t.header.menu.login}
                </Link>
                <Link
                  href={href("/register")}
                  className="rounded-lg border border-outline-variant/60 px-4 py-2 text-label-md font-semibold text-on-surface"
                >
                  {t.header.menu.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
