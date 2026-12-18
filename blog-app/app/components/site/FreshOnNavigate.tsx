"use client";
import { Fragment, type ReactNode } from "react";
import { useRouter } from "next/navigation";

// With `cacheComponents`, Next keeps visited pages alive (hidden with <Activity>), so coming back
// via a link (e.g. the logo) would show the old state: an open quick view, filters, scroll...
// Keying on bfcacheId remounts the page on every link / router.push navigation, while browser
// back/forward still restores it. Must be rendered inside a page (bfcacheId is per segment;
// in a layout it would be the layout's id and never change between pages).
export default function FreshOnNavigate({ children }: { children: ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
