import { ViewTransition } from "react";
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Logo } from "@/app/components/site/Header";
import AuthShell, { AuthPage } from "@/app/components/auth/AuthShell";
import { AUTH_CLOSE } from "@/app/components/auth/transitions";
import { getStaticI18n } from "@/app/i18n/server";

// Shell for /login, /register, /forgot-password: no site header/sidebar, just the form
// and a food photo (desktop only). AuthShell swaps their sides on /register, animated.
//
// The layout mounts when entering the (auth) group and unmounts when leaving it, so its
// <ViewTransition> gets enter/exit: links tagged AUTH_OPEN drop the whole screen in from the
// top, links tagged AUTH_CLOSE slide it back up. Untagged navigations (browser back, login ↔
// register) don't animate here. Animations live in app/globals.css (.auth-open / .auth-close).
export default async function AuthLayout({ children }: LayoutProps<"/[lang]">) {
  "use cache";
  cacheLife("staticPage");
  const { t, href } = await getStaticI18n();
  return (
    <ViewTransition
      enter={{ "auth-open": "auth-open", default: "none" }}
      exit={{ "auth-close": "auth-close", default: "none" }}
      default="none"
    >
      <AuthShell
        form={
          <div className="flex min-h-dvh flex-col px-4 py-6 md:px-8">
            <div className="flex items-center justify-between gap-4">
              <Logo transitionTypes={AUTH_CLOSE} />
              <Link
                href={href("/")}
                transitionTypes={AUTH_CLOSE}
                className="flex items-center gap-1 text-label-md font-semibold text-on-surface-variant transition-colors hover:text-primary"
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
                {t.auth.backHome}
              </Link>
            </div>
            <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
              <AuthPage>{children}</AuthPage>
            </main>
          </div>
        }
        aside={
          <>
            <Image
              src="/img/ramen-hero.jpg"
              alt=""
              fill
              priority
              sizes="50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
            <p className="absolute right-10 bottom-10 left-10 font-heading text-headline-lg font-semibold text-white">
              {t.auth.tagline}
            </p>
          </>
        }
      />
    </ViewTransition>
  );
}
