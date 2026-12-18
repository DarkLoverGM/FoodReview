import type { Area } from "@/app/interface/Review";

/**
 * Geographic reference points (lat, lng) for all 34 provinces & centrally-governed cities of Vietnam
 * (Resolution 202/2025/QH15, effective 2025-07-01). Includes former capitals of merged provinces so
 * GPS coordinates anywhere inside a merged province map to the correct new province.
 */
const PROVINCE_POINTS: readonly (readonly [Area, number, number])[] = [
  // 6 centrally-governed cities
  ["hochiminh", 10.7769, 106.7009], // TP. Hồ Chí Minh
  ["hochiminh", 10.9804, 106.6519], // Thủ Dầu Một (Bình Dương cũ)
  ["hochiminh", 10.346, 107.0843], // Vũng Tàu (Bà Rịa - Vũng Tàu cũ)
  ["hanoi", 21.0285, 105.8542], // TP. Hà Nội
  ["danang", 16.0544, 108.2022], // TP. Đà Nẵng
  ["danang", 15.5736, 108.474], // Tam Kỳ (Quảng Nam cũ)
  ["haiphong", 20.8449, 106.6881], // TP. Hải Phòng
  ["haiphong", 20.9373, 106.3146], // Hải Dương cũ
  ["hue", 16.4637, 107.5909], // TP. Huế
  ["cantho", 10.0452, 105.7469], // TP. Cần Thơ
  ["cantho", 9.7845, 105.4701], // Vị Thanh (Hậu Giang cũ)
  ["cantho", 9.6025, 105.9739], // Sóc Trăng cũ

  // 28 provinces
  ["angiang", 10.3864, 105.4352], // Long Xuyên
  ["angiang", 10.0125, 105.0809], // Rạch Giá (Kiên Giang cũ)
  ["angiang", 10.227, 103.9571], // Phú Quốc (Kiên Giang cũ)
  ["bacninh", 21.1861, 106.0763], // Bắc Ninh
  ["bacninh", 21.2731, 106.1946], // Bắc Giang cũ
  ["camau", 9.1768, 105.1524], // Cà Mau
  ["camau", 9.294, 105.7216], // Bạc Liêu cũ
  ["caobang", 22.6657, 106.2579], // Cao Bằng
  ["daklak", 12.6667, 108.05], // Buôn Ma Thuột
  ["daklak", 13.0955, 109.3209], // Tuy Hòa (Phú Yên cũ)
  ["dienbien", 21.386, 103.023], // Điện Biên Phủ
  ["dongnai", 10.9574, 106.8427], // Biên Hòa
  ["dongnai", 11.535, 106.8832], // Đồng Xoài (Bình Phước cũ)
  ["dongthap", 10.4592, 105.6325], // Cao Lãnh
  ["dongthap", 10.36, 106.36], // Mỹ Tho (Tiền Giang cũ)
  ["gialai", 13.9833, 108.0], // Pleiku
  ["gialai", 13.7829, 109.2196], // Quy Nhơn (Bình Định cũ)
  ["hatinh", 18.3428, 105.9057], // Hà Tĩnh
  ["hungyen", 20.6464, 106.0511], // Hưng Yên
  ["hungyen", 20.4463, 106.3366], // Thái Bình cũ
  ["khanhhoa", 12.2388, 109.1967], // Nha Trang
  ["khanhhoa", 11.5675, 108.9886], // Phan Rang (Ninh Thuận cũ)
  ["laichau", 22.3964, 103.4582], // Lai Châu
  ["lamdong", 11.9404, 108.4583], // Đà Lạt
  ["lamdong", 10.9289, 108.1021], // Phan Thiết (Bình Thuận cũ)
  ["lamdong", 12.0042, 107.6907], // Gia Nghĩa (Đắk Nông cũ)
  ["langson", 21.8537, 106.7615], // Lạng Sơn
  ["laocai", 22.4856, 103.9707], // Lào Cai
  ["laocai", 21.7168, 104.8986], // Yên Bái cũ
  ["nghean", 18.6796, 105.6813], // Vinh
  ["ninhbinh", 20.2506, 105.9745], // Ninh Bình
  ["ninhbinh", 20.4388, 106.1621], // Nam Định cũ
  ["ninhbinh", 20.5453, 105.9122], // Phủ Lý (Hà Nam cũ)
  ["phutho", 21.3227, 105.402], // Việt Trì
  ["phutho", 21.3089, 105.6049], // Vĩnh Yên (Vĩnh Phúc cũ)
  ["phutho", 20.8172, 105.3376], // Hòa Bình cũ
  ["quangngai", 15.1214, 108.8044], // Quảng Ngãi
  ["quangngai", 14.3497, 108.0005], // Kon Tum cũ
  ["quangninh", 20.9599, 107.0425], // Hạ Long
  ["quangtri", 16.8163, 107.1003], // Đông Hà
  ["quangtri", 17.4689, 106.6223], // Đồng Hới (Quảng Bình cũ)
  ["sonla", 21.3256, 103.9188], // Sơn La
  ["tayninh", 11.31, 106.0983], // Tây Ninh
  ["tayninh", 10.5359, 106.4137], // Tân An (Long An cũ)
  ["thainguyen", 21.5942, 105.8482], // Thái Nguyên
  ["thainguyen", 22.147, 105.8348], // Bắc Kạn cũ
  ["thanhhoa", 19.8067, 105.7852], // Thanh Hóa
  ["tuyenquang", 21.8236, 105.2142], // Tuyên Quang
  ["tuyenquang", 22.8233, 104.9836], // Hà Giang cũ
  ["vinhlong", 10.2537, 105.9722], // Vĩnh Long
  ["vinhlong", 10.2433, 106.3756], // Bến Tre cũ
  ["vinhlong", 9.9347, 106.3453], // Trà Vinh cũ
];

const MAX_DISTANCE_KM = 250;

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Maps a GPS coordinate pair to the closest of Vietnam's 34 provinces/cities, or null if outside Vietnam. */
export function nearestAreaFromCoords(lat: number, lng: number): Area | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  let bestArea: Area | null = null;
  let bestDist = Infinity;
  for (const [area, pLat, pLng] of PROVINCE_POINTS) {
    const d = haversineKm(lat, lng, pLat, pLng);
    if (d < bestDist) {
      bestDist = d;
      bestArea = area;
    }
  }
  return bestDist <= MAX_DISTANCE_KM ? bestArea : null;
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

/** Normalized province/city names (including major urban centers & pre-2025 merged province names). */
const TEXT_ALIASES: Record<string, Area> = {
  hochiminh: "hochiminh",
  hochiminhcity: "hochiminh",
  tphochiminh: "hochiminh",
  tphcm: "hochiminh",
  hcm: "hochiminh",
  saigon: "hochiminh",
  binhduong: "hochiminh",
  thudaumot: "hochiminh",
  bariavungtau: "hochiminh",
  vungtau: "hochiminh",
  hanoi: "hanoi",
  tphanoi: "hanoi",
  danang: "danang",
  tpdanang: "danang",
  quangnam: "danang",
  hoian: "danang",
  tamky: "danang",
  haiphong: "haiphong",
  tphaiphong: "haiphong",
  haiduong: "haiphong",
  hue: "hue",
  tphue: "hue",
  thuathienhue: "hue",
  cantho: "cantho",
  tpcantho: "cantho",
  haugiang: "cantho",
  soctrang: "cantho",
  angiang: "angiang",
  longxuyen: "angiang",
  kiengiang: "angiang",
  rachgia: "angiang",
  phuquoc: "angiang",
  bacninh: "bacninh",
  bacgiang: "bacninh",
  camau: "camau",
  baclieu: "camau",
  caobang: "caobang",
  daklak: "daklak",
  buonmathuot: "daklak",
  phuyen: "daklak",
  tuyhoa: "daklak",
  dienbien: "dienbien",
  dienbienphu: "dienbien",
  dongnai: "dongnai",
  bienhoa: "dongnai",
  binhphuoc: "dongnai",
  dongxoai: "dongnai",
  dongthap: "dongthap",
  caolanh: "dongthap",
  tiengiang: "dongthap",
  mytho: "dongthap",
  gialai: "gialai",
  pleiku: "gialai",
  binhdinh: "gialai",
  quynhon: "gialai",
  hatinh: "hatinh",
  hungyen: "hungyen",
  thaibinh: "hungyen",
  khanhhoa: "khanhhoa",
  nhatrang: "khanhhoa",
  ninhthuan: "khanhhoa",
  phanrang: "khanhhoa",
  laichau: "laichau",
  lamdong: "lamdong",
  dalat: "lamdong",
  binhthuan: "lamdong",
  phanthiet: "lamdong",
  daknong: "lamdong",
  langson: "langson",
  laocai: "laocai",
  sapa: "laocai",
  yenbai: "laocai",
  nghean: "nghean",
  vinh: "nghean",
  ninhbinh: "ninhbinh",
  namdinh: "ninhbinh",
  hanam: "ninhbinh",
  phutho: "phutho",
  viettri: "phutho",
  vinhphuc: "phutho",
  hoabinh: "phutho",
  quangngai: "quangngai",
  kontum: "quangngai",
  quangninh: "quangninh",
  halong: "quangninh",
  quangtri: "quangtri",
  dongha: "quangtri",
  quangbinh: "quangtri",
  donghoi: "quangtri",
  sonla: "sonla",
  tayninh: "tayninh",
  longan: "tayninh",
  tanan: "tayninh",
  thainguyen: "thainguyen",
  backan: "thainguyen",
  thanhhoa: "thanhhoa",
  tuyenquang: "tuyenquang",
  hagiang: "tuyenquang",
  vinhlong: "vinhlong",
  bentre: "vinhlong",
  travinh: "vinhlong",
};

/** Maps a city/province name from CDN/proxy headers (e.g. "Ho Chi Minh City", "Da Nang") to an Area. */
export function matchAreaFromText(raw: string | null | undefined): Area | null {
  if (!raw) return null;
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    // keep raw if malformed percent-encoding
  }
  const key = fold(decoded);
  if (!key) return null;
  if (TEXT_ALIASES[key]) return TEXT_ALIASES[key];
  for (const [alias, area] of Object.entries(TEXT_ALIASES)) {
    if (alias.length >= 4 && key.includes(alias)) return area;
  }
  return null;
}

/** Lightweight client-side fallback from browser timezone when neither GPS nor CDN geo headers are available. */
export function detectAreaFromBrowserAgent(): Area | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz === "Asia/Ho_Chi_Minh" || tz === "Asia/Saigon") return "hochiminh";
    if (tz === "Asia/Hanoi") return "hanoi";
  } catch {
    // ignore environments without Intl timezone support
  }
  return null;
}
