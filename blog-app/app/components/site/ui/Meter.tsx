import { cn } from "@/lib/utils";

/** Thin horizontal score bar, `value` 0–100. */
export default function Meter({ value, className }: { value: number; className?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
      <div className={cn("h-full rounded-full bg-primary", className)} style={{ width: `${value}%` }} />
    </div>
  );
}
