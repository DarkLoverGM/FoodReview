import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function Panel({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={cn("rounded-2xl bg-surface-container-lowest p-6 shadow-sm", className)}>
      {children}
    </div>
  );
}
