"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Spot } from "@/app/interface/Review";
import { useI18n } from "@/app/i18n/client";
import AdminField from "./AdminField";
import { ADMIN_BUTTON_CLASS, ADMIN_INPUT_CLASS } from "./styles";

export default function DeleteForm({
  spot,
  others,
  pending,
  error,
  onCancel,
  onDelete,
}: {
  spot: Spot;
  others: Spot[];
  pending: boolean;
  error: string | null;
  onCancel: () => void;
  onDelete: (moveTo?: string) => void;
}) {
  const { t } = useI18n();
  const a = t.pages.adminSpots;
  const [moveTo, setMoveTo] = useState("");
  const needsTarget = spot.reviewCount > 0;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-heading text-headline-sm font-semibold text-on-surface">{a.deleteTitle(spot.name)}</h2>
      <p className="text-body-md text-on-surface-variant">
        {needsTarget ? a.deleteWithReviews(spot.reviewCount) : a.deleteEmpty}
      </p>
      {needsTarget && (
        <AdminField label={a.moveTo}>
          <select value={moveTo} onChange={(e) => setMoveTo(e.target.value)} className={ADMIN_INPUT_CLASS}>
            <option value="">{a.pickSpot}</option>
            {others.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
                {s.address ? ` — ${s.address}` : ""}
              </option>
            ))}
          </select>
        </AdminField>
      )}
      {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-body-sm text-destructive">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={cn(ADMIN_BUTTON_CLASS, "text-on-surface-variant hover:bg-surface-container")}>
          {a.cancel}
        </button>
        <button
          type="button"
          disabled={pending || (needsTarget && !moveTo)}
          onClick={() => onDelete(needsTarget ? moveTo : undefined)}
          className={cn(ADMIN_BUTTON_CLASS, "bg-destructive text-on-primary hover:bg-destructive/90")}
        >
          {a.confirmDelete}
        </button>
      </div>
    </div>
  );
}
