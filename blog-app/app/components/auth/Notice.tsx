"use client";
import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

/** Success / error banner at the top of a form. */
export default function Notice({ tone, children }: { tone: "success" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-lg px-3 py-2.5 text-body-sm font-semibold",
        tone === "success" ? "bg-secondary-fixed text-on-secondary-fixed" : "bg-destructive/10 text-destructive",
      )}
    >
      <HugeiconsIcon
        icon={tone === "success" ? CheckmarkCircle02Icon : Alert02Icon}
        size={18}
        className="mt-0.5 shrink-0"
      />
      <span>{children}</span>
    </p>
  );
}
