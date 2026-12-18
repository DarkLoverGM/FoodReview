import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("rounded-md bg-surface-container px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant", className)}>
      {children}
    </span>
  );
}
