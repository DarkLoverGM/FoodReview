"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowDown01Icon,
  Bookmark01Icon,
  InformationCircleIcon,
  Login03Icon,
  Logout03Icon,
  Settings01Icon,
  UserAdd01Icon,
  UserCircleIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useTasteStore } from "@/app/store/useTasteStore";
import { useI18n } from "@/app/i18n/client";
import Avatar from "../Avatar";
import { useDismiss } from "../useDismiss";
import { DropBlock, DropItem, DropPanel, bubbleHover } from "../Dropdown";
import { AUTH_OPEN } from "@/app/components/auth/transitions";
import { HEADER_DROPDOWN_CLASS } from "./nav";

/** Avatar menu: the user's stats from the store plus shortcuts. */
export default function UserMenu() {
  const { t, href } = useI18n();
  const router = useRouter();
  const { open, setOpen, ref } = useDismiss();
  const user = useTasteStore((s) => s.user);
  const logout = useTasteStore((s) => s.logout);
  const liked = useTasteStore((s) => s.liked.length);
  const saved = useTasteStore((s) => s.saved.length);
  const loginHref = href("/login");
  const registerHref = href("/register");

  const warmAuth = () => {
    if (user !== null) return;
    router.prefetch(loginHref);
    router.prefetch(registerHref);
  };

  // DropPanel only mounts its <Link> items when opened, so Next.js won't prefetch /login or
  // /register on its own. Warm them proactively for guests so opening auth feels instant.
  useEffect(() => {
    if (user !== null) return;
    router.prefetch(loginHref);
    router.prefetch(registerHref);
  }, [user, loginHref, registerHref, router]);

  const authLinks = [
    {
      label: t.header.menu.login,
      href: loginHref,
      icon: Login03Icon,
      transitionTypes: AUTH_OPEN,
    },
    {
      label: t.header.menu.register,
      href: registerHref,
      icon: UserAdd01Icon,
      transitionTypes: AUTH_OPEN,
    },
  ];
  const links = [
    { label: t.header.menu.saved, href: href("/saved"), icon: Bookmark01Icon },
    { label: t.header.menu.post, href: href("/reviews/new"), icon: Add01Icon },
    { label: t.header.menu.foodies, href: href("/foodies"), icon: UserGroupIcon },
    { label: t.header.menu.about, href: href("/about"), icon: InformationCircleIcon },
    ...(user?.isAdmin
      ? [{ label: t.header.menu.adminSpots, href: href("/admin/spots"), icon: Settings01Icon }]
      : []),
    ...(user ? [] : authLinks),
  ];

  return (
    <div
      ref={ref}
      className="relative hidden items-center border-l border-outline-variant/40 pl-1 sm:flex"
    >
      <button
        type="button"
        aria-label={t.header.userMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        onMouseEnter={warmAuth}
        onFocus={warmAuth}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 rounded-full p-0.5 transition-all hover:ring-2 hover:ring-primary/40"
      >
        {user ? (
          <Avatar author={user} size={40} />
        ) : (
          <HugeiconsIcon icon={UserCircleIcon} size={40} className="text-outline" />
        )}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={18}
          className={cn("text-outline transition-transform", open && "rotate-180")}
        />
      </button>
      <DropPanel open={open} role="menu" className={cn(HEADER_DROPDOWN_CLASS, "w-60")}>
        <DropBlock className="border-b border-outline-variant/30 px-4 py-3">
          <p className="text-title-md font-semibold text-on-surface">
            {user ? user.name : t.header.menu.guest}
          </p>
          <p className="text-label-sm font-bold text-outline">
            {t.header.menu.stats(liked, saved)}
          </p>
        </DropBlock>
        <ul className="py-1">
          {links.map((l) => (
            <DropItem key={l.href}>
              <Link
                {...bubbleHover}
                role="menuitem"
                href={l.href}
                transitionTypes={"transitionTypes" in l ? l.transitionTypes : undefined}
                onClick={() => setOpen(false)}
                className="bubble flex items-center gap-2.5 px-4 py-2 text-label-md font-semibold text-on-surface-variant transition-colors hover:text-on-surface"
              >
                <HugeiconsIcon icon={l.icon} size={18} className="text-primary" />
                {l.label}
              </Link>
            </DropItem>
          ))}
          {user && (
            <DropItem>
              <button
                {...bubbleHover}
                type="button"
                role="menuitem"
                onClick={async () => {
                  setOpen(false);
                  await logout();
                  router.refresh();
                }}
                className="bubble flex w-full items-center gap-2.5 px-4 py-2 text-left text-label-md font-semibold text-on-surface-variant transition-colors hover:text-on-surface"
              >
                <HugeiconsIcon icon={Logout03Icon} size={18} className="text-primary" />
                {t.header.menu.logout}
              </button>
            </DropItem>
          )}
        </ul>
      </DropPanel>
    </div>
  );
}
