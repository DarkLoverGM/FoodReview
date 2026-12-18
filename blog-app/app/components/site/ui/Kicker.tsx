import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("block text-label-sm font-bold tracking-wider text-primary uppercase", className)}>
      {children}
    </span>
  );
}
