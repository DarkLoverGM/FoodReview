import { notFound } from "next/navigation";

// Any unknown path inside a locale (e.g. /vi/khong-co) renders the localized app/[lang]/not-found.tsx
// instead of Next's default 404.
export default function CatchAll() {
  notFound();
}
