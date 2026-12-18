import type { ReactNode } from "react";

export default function AdminField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-label-md font-semibold text-on-surface">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-label-sm text-on-surface-variant">{hint}</span>}
    </label>
  );
}
