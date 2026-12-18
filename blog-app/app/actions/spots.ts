"use server";
import { updateTag } from "next/cache";
import { ApiError, apiSend, CONTENT_TAG } from "@/app/lib/api";
import { getSessionToken } from "@/app/lib/session";
import type { Area, Spot } from "@/app/interface/Review";

// Admin writes for spots (/admin/spots). The API checks the admin role on every call (AdminGuard);
// each write expires the cached content so /spots, the spot pages and the reviews show it right away.

export type SpotActionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; error: "auth" | "forbidden" | "conflict" | "invalid" | "unknown"; message?: string };

function failure(err: unknown): SpotActionResult<never> {
  if (err instanceof ApiError) {
    if (err.status === 401) return { ok: false, error: "auth" };
    if (err.status === 403) return { ok: false, error: "forbidden" };
    if (err.status === 409) return { ok: false, error: "conflict", message: err.message };
    if (err.status === 400 || err.status === 404) return { ok: false, error: "invalid", message: err.message };
  }
  console.error(err);
  return { ok: false, error: "unknown" };
}

async function requireToken() {
  const token = await getSessionToken();
  if (!token) throw new ApiError(401, "Not signed in");
  return token;
}

/**
 * Create (no `slug`) or update a spot. FormData fields: name, address, area, cuisine, price ("" = not set),
 * phone, hours (one per line), description, verified ("on"), image (current URL, "" = remove), photo? (File).
 */
export async function saveSpot(slug: string | null, form: FormData): Promise<SpotActionResult<{ spot: Spot }>> {
  try {
    const token = await requireToken();
    let image = String(form.get("image") ?? "");
    const photo = form.get("photo");
    if (photo instanceof File && photo.size > 0) {
      const body = new FormData();
      body.append("file", photo, photo.name);
      image = (await apiSend<{ url: string }>("/uploads", { body, token })).url;
    }
    const price = String(form.get("price") ?? "");
    const body = {
      name: String(form.get("name") ?? ""),
      address: String(form.get("address") ?? ""),
      area: String(form.get("area") ?? "hochiminh") as Area,
      cuisine: String(form.get("cuisine") ?? ""),
      price: price ? Number(price) : "",
      phone: String(form.get("phone") ?? ""),
      hours: String(form.get("hours") ?? "")
        .split("\n")
        .map((h) => h.trim())
        .filter(Boolean),
      description: String(form.get("description") ?? ""),
      verified: form.get("verified") === "on",
      image,
    };
    const spot = await apiSend<Spot>(slug ? `/spots/${encodeURIComponent(slug)}` : "/spots", {
      method: slug ? "PATCH" : "POST",
      body,
      token,
    });
    updateTag(CONTENT_TAG);
    return { ok: true, spot };
  } catch (err) {
    return failure(err);
  }
}

/** Deletes a spot; with `moveTo`, its reviews move to that spot first (merging a duplicate). */
export async function deleteSpot(slug: string, moveTo?: string): Promise<SpotActionResult<{ moved: number }>> {
  try {
    const query = moveTo ? `?moveTo=${encodeURIComponent(moveTo)}` : "";
    const res = await apiSend<{ moved: number }>(`/spots/${encodeURIComponent(slug)}${query}`, {
      method: "DELETE",
      token: await requireToken(),
    });
    updateTag(CONTENT_TAG);
    return { ok: true, moved: res.moved };
  } catch (err) {
    return failure(err);
  }
}
