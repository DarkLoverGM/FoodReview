import { createHash } from 'node:crypto';
import type { Category, Locale } from '../interface/review.interface';

export interface GalleryPhoto {
  src: string;
  caption: string;
}

interface BilingualPhoto {
  src: string;
  en: string;
  vi: string;
}

/** Curated local food & dining photos under blog-app/public/img grouped by dish category. */
const CATEGORY_PHOTOS: Record<Category, BilingualPhoto[]> = {
  noodles: [
    { src: '/img/noodle-pull.jpg', en: 'Springy noodle lift', vi: 'Sợi mì dai nóng hổi' },
    { src: '/img/ramen-hero.jpg', en: 'Rich aromatic broth closeup', vi: 'Cận cảnh bát nước dùng đậm đà' },
    { src: '/img/pho-bo.jpg', en: 'Fresh herbs & steaming bowl', vi: 'Rau thơm tươi & tô nóng bốc khói' },
    { src: '/img/bun-bo-hue.jpg', en: 'Spicy lemongrass broth', vi: 'Nước dùng đậm vị sả ớt' },
    { src: '/img/hu-tieu.jpg', en: 'Clear savory noodle soup', vi: 'Tô hủ tiếu thanh ngọt đầy đặn' },
    { src: '/img/biang-biang.jpg', en: 'Hand-pulled chili oil noodles', vi: 'Mì kéo tay trộn dầu ớt thơm' },
    { src: '/img/rayu.jpg', en: 'House chili oil & table condiments', vi: 'Sa tế nhà làm & gia vị trên bàn' },
    { src: '/img/gyoza.jpg', en: 'Crispy side bites', vi: 'Món ăn kèm giòn rụm' },
    { src: '/img/counter.jpg', en: 'Warm counter atmosphere', vi: 'Góc quầy bếp ấm cúng' },
    { src: '/img/elena-photo.jpg', en: 'Diner snapshot from the table', vi: 'Ảnh thực khách chụp tại bàn' },
  ],
  street: [
    { src: '/img/banh-mi.jpg', en: 'Crisp crust & loaded filling', vi: 'Vỏ giòn rụm, nhân đầy ắp' },
    { src: '/img/banh-xeo.jpg', en: 'Sizzling golden crunch', vi: 'Vàng giòn rụm vừa ra chảo' },
    { src: '/img/com-tam.jpg', en: 'Charcoal-grilled street classic', vi: 'Nướng than thơm lừng chuẩn vị' },
    { src: '/img/hu-tieu.jpg', en: 'Late-night street bowl', vi: 'Món đêm nóng hổi bên lề đường' },
    { src: '/img/bun-bo-hue.jpg', en: 'Bold street-side flavors', vi: 'Hương vị đường phố đậm đà' },
    { src: '/img/gyoza.jpg', en: 'Crispy pan-seared side', vi: 'Món kèm áp chảo giòn cạnh' },
    { src: '/img/rayu.jpg', en: 'House dipping sauce & chili', vi: 'Nước chấm & tương ớt nhà làm' },
    { src: '/img/counter.jpg', en: 'Lively open kitchen counter', vi: 'Không gian bếp mở nhộn nhịp' },
  ],
  pizza: [
    { src: '/img/pizza.jpg', en: 'Blistered wood-fired crust', vi: 'Viền bánh nướng củi cháy cạnh' },
    { src: '/img/agnolotti.jpg', en: 'Handmade pasta pairing', vi: 'Món mì tươi ăn kèm' },
    { src: '/img/octopus.jpg', en: 'Charred small plate from the oven', vi: 'Món khai vị nướng thơm lừng' },
    { src: '/img/burger.jpg', en: 'Savory table favorite', vi: 'Món mặn được gọi nhiều nhất' },
    { src: '/img/counter.jpg', en: 'Dining counter & evening vibe', vi: 'Không gian quầy ăn buổi tối' },
    { src: '/img/rayu.jpg', en: 'Chili oil & dipping condiments', vi: 'Dầu ớt & gia vị chấm kèm' },
  ],
  wine: [
    { src: '/img/octopus.jpg', en: 'Charred small plate pairing', vi: 'Món nhắm nướng than đậm vị' },
    { src: '/img/agnolotti.jpg', en: 'Silky pasta course', vi: 'Món mì sốt béo mịn' },
    { src: '/img/pizza.jpg', en: 'Wood-fired flatbread to share', vi: 'Bánh nướng củi chia cùng bàn' },
    { src: '/img/counter.jpg', en: 'Intimate bar counter seating', vi: 'Góc quầy bar ấm áp' },
    { src: '/img/burger.jpg', en: 'Late-night savory bite', vi: 'Món ăn đêm bắt vị' },
    { src: '/img/croissant.jpg', en: 'Artisanal finish', vi: 'Món tráng miệng tinh tế' },
  ],
  bakery: [
    { src: '/img/croissant.jpg', en: 'Flaky laminated layers', vi: 'Từng lớp bánh ngàn lớp giòn tan' },
    { src: '/img/ube.jpg', en: 'Sweet creamy treat', vi: 'Món ngọt mát béo nhẹ' },
    { src: '/img/banh-mi.jpg', en: 'Freshly baked golden crust', vi: 'Ổ bánh mới ra lò vỏ vàng giòn' },
    { src: '/img/counter.jpg', en: 'Cozy bakery counter', vi: 'Góc quầy tiệm bánh ấm cúng' },
    { src: '/img/elena-photo.jpg', en: 'Morning table snapshot', vi: 'Góc bàn thưởng thức buổi sáng' },
  ],
  vegetarian: [
    { src: '/img/banh-xeo.jpg', en: 'Crispy herb-wrapped bite', vi: 'Giòn thơm cuốn đầy rau sống' },
    { src: '/img/agnolotti.jpg', en: 'Rich plant-forward plate', vi: 'Đĩa món thanh đạm tròn vị' },
    { src: '/img/noodle-pull.jpg', en: 'Fresh handmade noodles', vi: 'Sợi mì tươi thanh nhẹ' },
    { src: '/img/ube.jpg', en: 'Light sweet finish', vi: 'Món tráng miệng thanh mát' },
    { src: '/img/counter.jpg', en: 'Calm neighborhood seating', vi: 'Không gian quán nhẹ nhàng' },
    { src: '/img/rayu.jpg', en: 'Aromatic house chili sauce', vi: 'Sốt ớt thảo mộc nhà làm' },
  ],
};

const FALLBACK_PHOTOS: BilingualPhoto[] = [
  { src: '/img/counter.jpg', en: 'Inside the dining counter', vi: 'Không gian bên trong quán' },
  { src: '/img/elena-photo.jpg', en: 'Snapshot from the table', vi: 'Ảnh chụp thực tế tại bàn' },
  { src: '/img/rayu.jpg', en: 'Table condiments & dipping sauce', vi: 'Gia vị & nước chấm tại bàn' },
  { src: '/img/gyoza.jpg', en: 'Popular side dish', vi: 'Món ăn kèm được yêu thích' },
  { src: '/img/noodle-pull.jpg', en: 'Closeup texture shot', vi: 'Cận cảnh độ hấp dẫn của món' },
];

/**
 * Returns deterministic, category-matched gallery photos (excluding `excludeSrcs`) so every
 * review page displays a rich multi-photo carousel instead of a single static hero image.
 */
export function buildCuratedGallery(
  slug: string,
  categories: Category[],
  excludeSrcs: Set<string>,
  lang: Locale,
  needed: number,
): GalleryPhoto[] {
  if (needed <= 0) return [];
  const pool: BilingualPhoto[] = [];
  const seen = new Set<string>(excludeSrcs);

  for (const cat of categories) {
    for (const p of CATEGORY_PHOTOS[cat] ?? []) {
      if (!seen.has(p.src)) {
        seen.add(p.src);
        pool.push(p);
      }
    }
  }
  for (const p of FALLBACK_PHOTOS) {
    if (!seen.has(p.src)) {
      seen.add(p.src);
      pool.push(p);
    }
  }
  if (!pool.length) return [];

  const hash = createHash('sha1').update(slug).digest();
  const start = hash[0] % pool.length;
  const result: GalleryPhoto[] = [];
  for (let i = 0; i < Math.min(needed, pool.length); i++) {
    const item = pool[(start + i) % pool.length];
    result.push({ src: item.src, caption: lang === 'vi' ? item.vi : item.en });
  }
  return result;
}
