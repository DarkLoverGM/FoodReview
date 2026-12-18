import { NextResponse, type NextRequest } from "next/server";
import { matchAreaFromText, nearestAreaFromCoords } from "@/app/lib/geo";

/**
 * GET /api/location -> detects the visitor's Vietnam province/city from reverse-proxy / CDN
 * geo headers (Cloudflare, Vercel, Nginx/custom proxy) without calling any third-party service.
 */
export async function GET(req: NextRequest) {
  const h = req.headers;

  const latRaw = h.get("x-vercel-ip-latitude") ?? h.get("cf-iplatitude") ?? h.get("x-geo-latitude");
  const lngRaw = h.get("x-vercel-ip-longitude") ?? h.get("cf-iplongitude") ?? h.get("x-geo-longitude");
  if (latRaw && lngRaw) {
    const area = nearestAreaFromCoords(Number(latRaw), Number(lngRaw));
    if (area) return NextResponse.json({ area, source: "geo-header" }, { headers: { "Cache-Control": "no-store" } });
  }

  const candidates = [
    h.get("x-vercel-ip-city"),
    h.get("cf-ipcity"),
    h.get("x-geo-city"),
    h.get("x-city"),
    h.get("cf-region"),
    h.get("x-geo-region"),
  ];
  for (const value of candidates) {
    const area = matchAreaFromText(value);
    if (area) return NextResponse.json({ area, source: "geo-header" }, { headers: { "Cache-Control": "no-store" } });
  }

  return NextResponse.json({ area: null, source: "none" }, { headers: { "Cache-Control": "no-store" } });
}
