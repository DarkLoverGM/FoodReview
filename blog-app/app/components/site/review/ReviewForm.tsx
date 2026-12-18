"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, CloudUploadIcon, Delete02Icon, UserCircleIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";
import { AUTH_OPEN } from "@/app/components/auth/transitions";
import Avatar from "../Avatar";
import { Kicker } from "../ui";

export interface ReviewDraft {
  /** 0 when `inline` and the user left the stars empty — a plain comment rather than a review. */
  rating: number;
  tags: string[];
  notes: string;
  /** Cover photo (first selected photo); the publish handler uploads it with the post. */
  photo?: File;
  /** Additional gallery photos when creating a full review (up to 5 extra). */
  gallery?: File[];
}

/** Image types the API accepts (≤ 5 MB). */
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_PHOTO = 5 * 1024 * 1024;
const MAX_REVIEW_PHOTOS = 6;
/** Same limits as the API (CreateReviewDto.tags). */
const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 50;

/** "  #Bún   bò " -> "Bún bò" */
const cleanTag = (raw: string) => raw.replace(/^#+/, "").replace(/\s+/g, " ").trim().slice(0, MAX_TAG_LENGTH);

export default function ReviewForm({
  title,
  extraFields,
  inline = false,
  onPublish,
}: {
  title?: string;
  /** Extra inputs rendered at the top of the form (e.g. dish / spot on the Post page). */
  extraFields?: ReactNode;
  /**
   * Single composer inside the discussion thread: starts as one line, opens up to the
   * rating / tags / photo fields on focus, and the star rating becomes optional.
   */
  inline?: boolean;
  /** Saves the post; resolves to an error message to show, or nothing on success (the form then resets). */
  onPublish: (draft: ReviewDraft, form: HTMLFormElement) => Promise<string | void>;
}) {
  const { t, content, href } = useI18n();
  const user = useTasteStore((s) => s.user);
  const router = useRouter();
  const pathname = usePathname();
  const loginHref = href(`/login?next=${encodeURIComponent(`${pathname}#submit-review`)}`);
  const [pending, setPending] = useState(false);
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const reduceMotion = useReducedMotion();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [expanded, setExpanded] = useState(!inline);
  const [overflowVisible, setOverflowVisible] = useState(!inline);
  const fileInput = useRef<HTMLInputElement>(null);
  const maxPhotos = inline ? 1 : MAX_REVIEW_PHOTOS;
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const addPhotos = (files: FileList | File[] | null) => {
    if (!files || !files.length) return;
    const picked = Array.from(files);
    for (const file of picked) {
      if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO) {
        return setError(t.form.errPhoto);
      }
    }
    setError("");
    setPhotos((cur) => {
      if (inline) {
        cur.forEach((p) => URL.revokeObjectURL(p.url));
        const first = picked[0];
        return first ? [{ file: first, url: URL.createObjectURL(first) }] : [];
      }
      const room = Math.max(0, maxPhotos - cur.length);
      const next = picked.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }));
      return [...cur, ...next];
    });
  };

  const removePhotoAt = (index: number) => {
    setPhotos((cur) => {
      const target = cur[index];
      if (target) URL.revokeObjectURL(target.url);
      return cur.filter((_, i) => i !== index);
    });
  };

  const clearPhotos = () => {
    setPhotos((cur) => {
      cur.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });
  };

  const reset = () => {
    clearPhotos();
    setRating(0);
    setTags([]);
    setTagInput("");
    setNotes("");
    setError("");
    if (inline) setExpanded(false);
  };

  const shown = hover || rating;

  /** Adds typed tags (comma-separated allowed); duplicates are skipped, ignoring case. */
  const addTags = (raw: string) => {
    const next = [...tags];
    for (const part of raw.split(",")) {
      const tag = cleanTag(part);
      if (tag && next.length < MAX_TAGS && !next.some((x) => x.toLowerCase() === tag.toLowerCase())) next.push(tag);
    }
    setTags(next);
    setTagInput("");
  };
  /** Typed tags (not in the quick list) are shown as removable chips. */
  const customTags = tags.filter((tag) => !content.quickTags.includes(tag));

  const notesField = (
    <textarea
      id="review-notes"
      rows={inline ? undefined : 4}
      value={notes}
      onChange={(e) => setNotes(e.target.value)}
      onFocus={() => setExpanded(true)}
      placeholder={inline ? t.form.inlinePlaceholder : t.form.notesPlaceholder}
      aria-label={inline ? t.form.notes : undefined}
      className={cn(
        "w-full resize-y rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-3 text-body-md focus:border-primary focus:outline-none",
        // Inline: grow smoothly from one line to a full box when it opens.
        inline && "transition-[height] duration-300 ease-out",
        inline && (expanded ? "h-28" : "h-12 resize-none"),
      )}
    />
  );

  const form = (
    <form
      // Inline: the gap below the text box lives inside the animated block so it opens/closes with it.
      className={inline ? undefined : "space-y-6"}
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending) return;
        if (!user) return router.push(loginHref, { transitionTypes: AUTH_OPEN });
        if (!rating && !inline) return setError(t.form.errRating);
        if (!notes.trim()) return setError(t.form.errNotes);
        setPending(true);
        setError("");
        try {
          const [cover, ...extra] = photos.map((p) => p.file);
          const failed = await onPublish(
            { rating, tags, notes: notes.trim(), photo: cover, ...(extra.length > 0 && { gallery: extra }) },
            e.currentTarget,
          );
          if (failed) setError(failed);
          else reset();
        } catch {
          setError(t.discussion.postFailed);
        } finally {
          setPending(false);
        }
      }}
    >
      {extraFields}

      {inline && (
        <div className="flex gap-3">
          {user ? <Avatar author={user} size={36} /> : <HugeiconsIcon icon={UserCircleIcon} size={36} className="shrink-0 text-outline" />}
          <div className="min-w-0 flex-1">{notesField}</div>
        </div>
      )}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="more"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
            // Clip only while animating so focus rings / star hover scale aren't cut off once open.
            style={{ overflow: "hidden" }}
            onAnimationComplete={(def) => {
              if (typeof def === "object" && "height" in def && def.height === "auto") setOverflowVisible(true);
            }}
            onAnimationStart={() => setOverflowVisible(false)}
            className={cn(overflowVisible && "!overflow-visible")}
          >
            <div className={inline ? "space-y-4 pt-4" : "space-y-6"}>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low p-4">
                <div>
                  <span className="block text-title-md font-semibold text-on-surface">
                    {t.form.score}
                    {inline && <span className="ml-1 text-label-sm font-bold text-outline">{t.form.optional}</span>}
                  </span>
                  <span className="text-label-sm font-bold text-outline">{t.form.ratingLabels[shown]}</span>
                </div>
                <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label={t.form.score}>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <motion.button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={rating === v}
                      aria-label={t.form.rate(v)}
                      whileHover={{ scale: 1.18 }}
                      transition={{ type: "spring", stiffness: 500, damping: 15 }}
                      onMouseEnter={() => setHover(v)}
                      // Inline: clicking the chosen star again clears it, since the rating is optional there.
                      onClick={() => setRating(inline && rating === v ? 0 : v)}
                      className={cn("text-3xl leading-none transition-colors", v <= shown ? "text-star" : "text-surface-container-highest")}
                    >
                      ★
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-label-md font-semibold text-on-surface">{t.form.quickTags}</span>
                <div className="flex flex-wrap gap-2">
                  {customTags.map((tag) => (
                    <span key={tag} className="flex items-center gap-1 rounded-full border border-on-surface bg-on-surface py-1 pr-1 pl-3 text-label-md font-semibold text-surface">
                      {tag}
                      <button
                        type="button"
                        aria-label={t.form.removeTag(tag)}
                        onClick={() => setTags((cur) => cur.filter((x) => x !== tag))}
                        className="flex size-5 items-center justify-center rounded-full hover:bg-surface/20"
                      >
                        <HugeiconsIcon icon={Cancel01Icon} size={12} />
                      </button>
                    </span>
                  ))}
                  {content.quickTags.map((tag) => {
                    const on = tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setTags((cur) => (on ? cur.filter((x) => x !== tag) : cur.length < MAX_TAGS ? [...cur, tag] : cur))}
                        className={cn(
                          "rounded-full border px-3 py-1 text-label-md font-semibold transition-colors",
                          on ? "border-on-surface bg-on-surface text-surface" : "border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    value={tagInput}
                    onChange={(e) => {
                      // A typed comma adds what's before it right away
                      if (e.target.value.includes(",")) addTags(e.target.value);
                      else setTagInput(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      // Enter adds the tag instead of submitting the form (IME composition keeps working)
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        addTags(tagInput);
                      } else if (e.key === "Backspace" && !tagInput && customTags.length) {
                        setTags((cur) => cur.filter((x) => x !== customTags.at(-1)));
                      }
                    }}
                    onBlur={() => tagInput.trim() && addTags(tagInput)}
                    disabled={tags.length >= MAX_TAGS}
                    maxLength={MAX_TAG_LENGTH}
                    placeholder={tags.length >= MAX_TAGS ? t.form.tagLimit(MAX_TAGS) : t.form.tagPlaceholder}
                    aria-label={t.form.tagPlaceholder}
                    className="h-9 min-w-0 flex-1 rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 text-body-sm focus:border-primary focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => addTags(tagInput)}
                    disabled={!tagInput.trim() || tags.length >= MAX_TAGS}
                    className="h-9 rounded-lg bg-surface-container px-3 text-label-md font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-50"
                  >
                    {t.form.addTag}
                  </button>
                </div>
              </div>

              {!inline && (
                <div>
                  <label htmlFor="review-notes" className="mb-2 block text-label-md font-semibold text-on-surface">
                    {t.form.notes}
                  </label>
                  {notesField}
                </div>
              )}

              <div>
                <span className="mb-2 block text-label-md font-semibold text-on-surface">{t.form.upload}</span>
                {photos.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {photos.map((p, idx) => (
                      <div key={p.url} className={cn("relative overflow-hidden rounded-xl", inline ? "h-48 w-full sm:w-72" : "h-32 w-40")}>
                        <Image src={p.url} alt={t.form.photoAlt} fill unoptimized className="object-cover" />
                        <button
                          type="button"
                          aria-label={t.form.removePhoto}
                          onClick={() => removePhotoAt(idx)}
                          className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface"
                        >
                          <HugeiconsIcon icon={Delete02Icon} size={15} />
                        </button>
                      </div>
                    ))}
                    {!inline && photos.length < maxPhotos && (
                      <button
                        type="button"
                        onClick={() => fileInput.current?.click()}
                        className="flex h-32 w-40 flex-col items-center justify-center rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-low text-center transition-colors hover:border-primary/50"
                      >
                        <HugeiconsIcon icon={CloudUploadIcon} size={24} className="mb-1 text-primary" />
                        <span className="text-label-sm font-semibold text-primary">{t.form.addMorePhotos}</span>
                        <span className="text-label-sm text-outline">{photos.length}/{maxPhotos}</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      addPhotos(e.dataTransfer.files);
                    }}
                    className={cn(
                      "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-colors",
                      inline ? "p-5" : "p-8",
                      dragging ? "border-primary bg-primary-fixed/30" : "border-outline-variant bg-surface-container-low hover:border-primary/50",
                    )}
                  >
                    <HugeiconsIcon icon={CloudUploadIcon} size={32} className="mb-2 text-primary" />
                    <p className="text-body-sm text-on-surface">
                      {t.form.drop} <span className="font-semibold text-primary underline">{t.form.browse}</span>
                    </p>
                    <p className="text-label-sm text-outline">{inline ? t.form.fileHint : t.form.photosHint}</p>
                  </button>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  multiple={!inline}
                  accept={PHOTO_TYPES.join(",")}
                  className="hidden"
                  onChange={(e) => {
                    addPhotos(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>

              {error && <p role="alert" className="text-body-sm font-semibold text-destructive">{error}</p>}

              <div className="flex justify-end gap-3 border-t border-outline-variant/30 pt-4">
                <button type="button" onClick={reset} className="h-10 rounded-lg px-4 text-title-md font-semibold text-on-surface-variant hover:bg-surface-container">
                  {t.form.discard}
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="h-10 rounded-lg bg-primary px-5 text-title-md font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:opacity-60"
                >
                  {pending ? t.auth.pending : !user ? t.form.loginToPost : inline && !rating ? t.form.postComment : t.form.publish}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );

  if (inline) {
    return (
      <div id="submit-review" className="scroll-mt-28">
        {form}
      </div>
    );
  }

  return (
    <section id="submit-review" className="scroll-mt-28 rounded-2xl border-2 border-primary/15 bg-surface-container-lowest p-6 shadow-sm">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <Kicker>{t.form.kicker}</Kicker>
          <h3 className="font-heading text-headline-sm font-semibold text-on-surface">{title ?? t.form.title}</h3>
        </div>
        {user ? (
          <span className="text-label-sm font-bold text-outline">{t.form.signedInAs(user.name)}</span>
        ) : (
          <Link href={loginHref} transitionTypes={AUTH_OPEN} className="text-label-sm font-bold text-primary hover:underline">
            {t.form.loginToPost}
          </Link>
        )}
      </div>
      {form}
    </section>
  );
}
