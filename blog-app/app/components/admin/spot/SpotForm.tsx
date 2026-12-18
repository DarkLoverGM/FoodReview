"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { AREAS, type Spot } from "@/app/interface/Review";
import { priceLabel } from "@/app/lib/content";
import { useI18n } from "@/app/i18n/client";
import AdminField from "./AdminField";
import { ADMIN_BUTTON_CLASS, ADMIN_INPUT_CLASS } from "./styles";

export default function SpotForm({
  spot,
  pending,
  error,
  onCancel,
  onSubmit,
}: {
  spot?: Spot;
  pending: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (form: FormData) => void;
}) {
  const { t } = useI18n();
  const a = t.pages.adminSpots;
  const f = a.fields;
  // `image` falls back to the newest review's photo; only the spot's own photo is edited here.
  const [image, setImage] = useState(spot?.customImage ?? "");
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(new FormData(e.currentTarget));
      }}
      className="flex flex-col gap-4"
    >
      <h2 className="font-heading text-headline-sm font-semibold text-on-surface">
        {spot ? a.editTitle(spot.name) : a.newTitle}
      </h2>

      <AdminField label={f.name}>
        <input name="name" required maxLength={255} defaultValue={spot?.name} className={ADMIN_INPUT_CLASS} />
      </AdminField>
      <AdminField label={f.address}>
        <input name="address" maxLength={500} defaultValue={spot?.address} className={ADMIN_INPUT_CLASS} />
      </AdminField>
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminField label={f.area}>
          <select name="area" defaultValue={spot?.area ?? "hochiminh"} className={ADMIN_INPUT_CLASS}>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {t.header.location.areas[area]}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label={f.price}>
          <select name="price" defaultValue={spot?.price ? String(spot.price) : ""} className={ADMIN_INPUT_CLASS}>
            <option value="">{f.noPrice}</option>
            {[1, 2, 3, 4].map((p) => (
              <option key={p} value={p}>
                {priceLabel(p)}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label={f.cuisine}>
          <input name="cuisine" maxLength={255} defaultValue={spot?.cuisine} className={ADMIN_INPUT_CLASS} />
        </AdminField>
        <AdminField label={f.phone}>
          <input name="phone" type="tel" maxLength={50} defaultValue={spot?.phone} className={ADMIN_INPUT_CLASS} />
        </AdminField>
      </div>
      <AdminField label={f.hours} hint={f.hoursHint}>
        <textarea
          name="hours"
          rows={3}
          defaultValue={spot?.hours?.join("\n")}
          className={cn(ADMIN_INPUT_CLASS, "h-auto py-2")}
        />
      </AdminField>
      <AdminField label={f.description}>
        <textarea
          name="description"
          rows={4}
          maxLength={5000}
          defaultValue={spot?.description}
          className={cn(ADMIN_INPUT_CLASS, "h-auto py-2")}
        />
      </AdminField>

      <div>
        <span className="mb-1.5 block text-label-md font-semibold text-on-surface">{f.image}</span>
        <input type="hidden" name="image" value={image} />
        <div className="flex items-center gap-3">
          {(preview || image) && (
            <Image
              src={preview ?? image}
              alt=""
              width={64}
              height={64}
              unoptimized={!!preview}
              className="size-16 rounded-lg object-cover"
            />
          )}
          <label
            className={cn(
              ADMIN_BUTTON_CLASS,
              "cursor-pointer border border-outline-variant/60 text-on-surface hover:bg-surface-container",
            )}
          >
            {f.upload}
            <input
              type="file"
              name="photo"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setPreview(file ? URL.createObjectURL(file) : null);
              }}
            />
          </label>
          {(preview || image) && (
            <button
              type="button"
              onClick={(e) => {
                setImage("");
                setPreview(null);
                const file = e.currentTarget.form?.elements.namedItem("photo") as HTMLInputElement | null;
                if (file) file.value = "";
              }}
              className="text-label-md font-semibold text-destructive hover:underline"
            >
              {f.removeImage}
            </button>
          )}
        </div>
        <span className="mt-1 block text-label-sm text-on-surface-variant">{f.imageHint}</span>
      </div>

      <label className="flex items-center gap-2 text-body-md text-on-surface">
        <input type="checkbox" name="verified" defaultChecked={spot ? spot.verified : true} className="size-4 accent-primary" />
        {f.verified}
      </label>

      {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-body-sm text-destructive">{error}</p>}

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={cn(ADMIN_BUTTON_CLASS, "text-on-surface-variant hover:bg-surface-container")}>
          {a.cancel}
        </button>
        <button type="submit" disabled={pending} className={cn(ADMIN_BUTTON_CLASS, "bg-primary text-on-primary hover:bg-primary-container")}>
          {spot ? a.save : a.create}
        </button>
      </div>
    </form>
  );
}
