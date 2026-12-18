// Bulk mock reviews so the feed, filters and infinite scroll have realistic volume.
// Built deterministically (seeded PRNG) from a small catalog of dishes × spots, in English with a
// matching Vietnamese overlay. Hand-written showcase reviews live in reviews.data.ts.
import type {
  Area,
  Author,
  Category,
  MealSlot,
  PriceLevel,
  Review,
} from '../interface/review.interface';
import type { DeepPartial } from './deep-merge';

type Bi = [en: string, vi: string];

interface DishSeed {
  key: string;
  dish: string;
  cuisine: Bi;
  categories: Category[];
  slots: MealSlot[];
  image: string;
  price: PriceLevel;
  tags: Bi[];
  quotes: Bi[];
  spots: string[];
}

const dishes: DishSeed[] = [
  {
    key: 'bun-cha',
    dish: 'Bún Chả Hà Nội',
    cuisine: ['Northern Vietnamese', 'Ẩm thực miền Bắc'],
    categories: ['noodles', 'street'],
    slots: ['noon'],
    image: '/img/noodle-pull.jpg',
    price: 1,
    tags: [
      ['Charcoal Pork', 'Thịt nướng than'],
      ['Herb Basket', 'Rổ rau sống'],
      ['Lunch Rush', 'Cao điểm trưa'],
    ],
    quotes: [
      [
        'Smoky pork patties and belly slices bobbing in a warm, sweet-sour dipping broth. Pile on the herbs and the rice vermicelli soaks up every drop.',
        'Chả viên và ba chỉ nướng thơm khói nổi trong bát nước chấm chua ngọt ấm. Thêm rau sống, sợi bún thấm trọn từng giọt.',
      ],
      [
        'The grill smoke reaches the street before you do. Patties are charred at the edges and juicy inside, and the pickled papaya keeps it bright.',
        'Khói nướng bay ra tận đầu hẻm. Chả cháy cạnh mà bên trong vẫn mọng, đu đủ ngâm chua giữ vị tươi.',
      ],
    ],
    spots: [
      'Bún Chả Hàng Mành',
      'Bún Chả Cô Lan',
      'Bún Chả 47',
      'Bún Chả Gánh',
      'Bún Chả Phố Cổ',
    ],
  },
  {
    key: 'goi-cuon',
    dish: 'Gỏi Cuốn Tôm Thịt',
    cuisine: ['Vietnamese Fresh Rolls', 'Cuốn tươi Việt Nam'],
    categories: ['street', 'vegetarian'],
    slots: ['noon', 'afternoon'],
    image: '/img/banh-xeo.jpg',
    price: 1,
    tags: [
      ['Fresh Herbs', 'Rau thơm'],
      ['Peanut Hoisin', 'Tương đậu phộng'],
      ['Light Bite', 'Món nhẹ'],
    ],
    quotes: [
      [
        'Translucent rice paper wrapped tight around shrimp, pork, vermicelli and a garden of herbs. The peanut-hoisin dip is thick, nutty and addictive.',
        'Bánh tráng trong veo cuốn chặt tôm, thịt, bún và cả vườn rau thơm. Tương đậu phộng sánh, bùi, ăn là ghiền.',
      ],
      [
        'Clean, cool and crunchy — the perfect counterweight to a hot afternoon. They roll them to order, so the paper never turns gummy.',
        'Thanh, mát, giòn — món hợp nhất cho buổi chiều oi bức. Cuốn tại chỗ nên bánh tráng không bao giờ bị dẻo nhão.',
      ],
    ],
    spots: [
      'Cuốn Sài Gòn',
      'Gỏi Cuốn Bà Tư',
      'Cuốn & Chấm',
      'Quán Cuốn Xanh',
      'Hẻm Cuốn 18',
    ],
  },
  {
    key: 'hu-tieu-xao',
    dish: 'Hủ Tiếu Xào Bò',
    cuisine: ['Chinese-Vietnamese Wok', 'Món xào Hoa – Việt'],
    categories: ['noodles', 'street'],
    slots: ['evening'],
    image: '/img/hu-tieu.jpg',
    price: 1,
    tags: [
      ['Wok Hei', 'Hơi chảo'],
      ['Late Night', 'Ăn khuya'],
      ['Beef Lovers', 'Mê thịt bò'],
    ],
    quotes: [
      [
        'Flat rice noodles tossed over a roaring flame until they pick up smoky, caramelized edges. Tender beef and crunchy Chinese broccoli round it out.',
        'Hủ tiếu bản dẹt đảo trên lửa lớn đến khi cạnh sợi xém thơm khói. Thịt bò mềm và cải làn giòn hoàn thiện đĩa xào.',
      ],
      [
        'You can hear the wok from the curb. Proper wok hei, glossy soy, and a fried egg on request.',
        'Đứng ngoài lề đường đã nghe tiếng chảo. Hơi chảo chuẩn, nước tương bóng, muốn thì thêm trứng ốp la.',
      ],
    ],
    spots: [
      'Ký Ký Xào',
      'Mì Xào Hưng Phát',
      'Chảo Lửa Chợ Lớn',
      'Quán Xào A Phát',
      'Phố Xào Đêm',
    ],
  },
  {
    key: 'banh-cuon',
    dish: 'Bánh Cuốn Nóng',
    cuisine: ['Northern Vietnamese', 'Ẩm thực miền Bắc'],
    categories: ['street'],
    slots: ['morning'],
    image: '/img/gyoza.jpg',
    price: 1,
    tags: [
      ['Steamed Fresh', 'Tráng tại chỗ'],
      ['Breakfast', 'Bữa sáng'],
      ['Wood-Ear Pork', 'Nhân thịt mộc nhĩ'],
    ],
    quotes: [
      [
        'Silky rice sheets steamed on cloth right in front of you, filled with pork and wood-ear mushroom, topped with fried shallots.',
        'Lớp bánh mịn như lụa tráng ngay trước mặt, nhân thịt băm mộc nhĩ, rắc hành phi giòn.',
      ],
      [
        'Paper-thin and still steaming. A splash of fish sauce with cinnamon pork sausage on the side makes a perfect breakfast.',
        'Mỏng như giấy, còn nghi ngút khói. Chấm nước mắm, ăn kèm chả quế — bữa sáng hoàn hảo.',
      ],
    ],
    spots: [
      'Bánh Cuốn Thanh Trì',
      'Bánh Cuốn Bà Hoành',
      'Bánh Cuốn Tây Hồ',
      'Bánh Cuốn 1979',
      'Bánh Cuốn Cô Mai',
    ],
  },
  {
    key: 'oc',
    dish: 'Ốc Hương Rang Muối Ớt',
    cuisine: ['Saigon Snail Bar', 'Quán ốc Sài Gòn'],
    categories: ['street', 'wine'],
    slots: ['evening'],
    image: '/img/octopus.jpg',
    price: 2,
    tags: [
      ['Seafood', 'Hải sản'],
      ['Beer Night', 'Lai rai bia'],
      ['Chili Salt', 'Muối ớt'],
    ],
    quotes: [
      [
        'Sweet babylon snails tossed in a roaring wok with salt, chili and garlic. Twist, suck, repeat — and keep the cold beer coming.',
        'Ốc hương ngọt thịt rang lửa lớn với muối, ớt, tỏi. Xoay, mút, lặp lại — và nhớ gọi thêm bia lạnh.',
      ],
      [
        'A plastic-stool institution. The salt crust clings to every shell and the lime-pepper dip is non-negotiable.',
        'Một tượng đài ghế nhựa. Lớp muối bám khắp vỏ ốc, chén muối tiêu chanh là bắt buộc.',
      ],
    ],
    spots: ['Ốc Oanh', 'Ốc Đào', 'Ốc Chị Em', 'Ốc Thảo', 'Ốc Vũ'],
  },
  {
    key: 'lau-mam',
    dish: 'Lẩu Mắm Miền Tây',
    cuisine: ['Mekong Delta Hotpot', 'Lẩu miền Tây'],
    categories: ['street'],
    slots: ['evening'],
    image: '/img/bun-bo-hue.jpg',
    price: 2,
    tags: [
      ['Funky & Bold', 'Đậm đà'],
      ['Group Feast', 'Ăn nhóm'],
      ['Wild Greens', 'Rau đồng'],
    ],
    quotes: [
      [
        'A deeply funky fermented-fish broth that turns sweet as it simmers. Dozens of wild greens, eggplant and catfish go in by the handful.',
        'Nước lẩu mắm cá linh nồng nàn, càng sôi càng ngọt. Hàng chục loại rau đồng, cà tím và cá basa nhúng từng nắm.',
      ],
      [
        'Not for the timid, but rewarding once you are in. Bring friends — the pot is enormous.',
        'Không dành cho người yếu bụng, nhưng đã thử là mê. Rủ thêm bạn — nồi lẩu to khổng lồ.',
      ],
    ],
    spots: [
      'Lẩu Mắm Dạ Lý',
      'Lẩu Mắm Út Hương',
      'Mắm Cần Thơ',
      'Lẩu Mắm Cô Ba',
      'Bếp Miền Tây',
    ],
  },
  {
    key: 'bot-chien',
    dish: 'Bột Chiên Trứng',
    cuisine: ['Teochew Street Snack', 'Ăn vặt người Hoa'],
    categories: ['street', 'vegetarian'],
    slots: ['afternoon'],
    image: '/img/com-tam.jpg',
    price: 1,
    tags: [
      ['Crispy Cubes', 'Bột giòn'],
      ['After School', 'Ăn xế'],
      ['Pickled Papaya', 'Đu đủ ngâm'],
    ],
    quotes: [
      [
        'Rice-flour cubes fried until crackly, scrambled with egg and scallion, then drowned in tangy soy and pickled papaya.',
        'Bột gạo chiên đến giòn rụm, đảo cùng trứng và hành lá, rưới nước tương chua ngọt và đu đủ ngâm.',
      ],
      [
        'Crispy outside, chewy inside, with the egg lacing everything together. The chili sauce is homemade and fiery.',
        'Ngoài giòn trong dẻo, trứng phủ đều từng miếng. Tương ớt nhà làm, cay xé lưỡi.',
      ],
    ],
    spots: [
      'Bột Chiên Đạt Thành',
      'Bột Chiên Hồng Phát',
      'Bột Chiên Cô Ba',
      'Bột Chiên Phú Lâm',
      'Bột Chiên 61',
    ],
  },
  {
    key: 'banh-canh-cua',
    dish: 'Bánh Canh Cua',
    cuisine: ['Saigon Crab Noodle Soup', 'Bánh canh Sài Gòn'],
    categories: ['noodles'],
    slots: ['noon', 'afternoon'],
    image: '/img/pho-bo.jpg',
    price: 2,
    tags: [
      ['Crab Meat', 'Thịt cua'],
      ['Thick Noodles', 'Sợi bánh canh'],
      ['Rich Broth', 'Nước dùng sánh'],
    ],
    quotes: [
      [
        'A glossy, orange-tinted broth thick with tapioca noodles, crab claws and pork-crab cakes. Spoon-coatingly rich.',
        'Nước dùng sánh màu cam óng, sợi bánh canh bột lọc, càng cua và chả cua. Đậm đà sóng sánh.',
      ],
      [
        'Generous with the crab — whole claws, picked meat and roe. The quail eggs are a lovely bonus.',
        'Rất hào phóng cua — càng nguyên, thịt gỡ sẵn và gạch. Trứng cút là điểm cộng đáng yêu.',
      ],
    ],
    spots: [
      'Bánh Canh Cua 87',
      'Bánh Canh Cua Trần Khắc Chân',
      'Cua Đồng Quán',
      'Bánh Canh Út Lệ',
      'Bánh Canh Cô Tư',
    ],
  },
  {
    key: 'ca-phe-trung',
    dish: 'Cà Phê Trứng',
    cuisine: ['Vietnamese Coffee Bar', 'Quán cà phê Việt'],
    categories: ['bakery', 'vegetarian'],
    slots: ['morning', 'afternoon'],
    image: '/img/croissant.jpg',
    price: 1,
    tags: [
      ['Egg Cream', 'Kem trứng'],
      ['Robusta', 'Robusta'],
      ['Afternoon Treat', 'Ăn xế ngọt'],
    ],
    quotes: [
      [
        'Whipped egg yolk and condensed milk floating on strong robusta, like tiramisu you can drink. Served in a hot water bath to keep it warm.',
        'Lòng đỏ đánh bông với sữa đặc nổi trên robusta đậm — như tiramisu uống được. Đặt trong chén nước nóng để giữ ấm.',
      ],
      [
        'Custardy, bittersweet and dangerously smooth. The upstairs balcony is the move.',
        'Béo như custard, đắng ngọt và mượt mà khó cưỡng. Lên ban công tầng trên là chuẩn bài.',
      ],
    ],
    spots: [
      'Cà Phê Giảng',
      'Trứng & Robusta',
      'Lối Cũ Coffee',
      'Cà Phê Ban Công',
      'Nhà Hẻm Café',
    ],
  },
  {
    key: 'sourdough',
    dish: 'Country Sourdough Loaf',
    cuisine: ['Artisan Bakery', 'Tiệm bánh thủ công'],
    categories: ['bakery', 'vegetarian'],
    slots: ['morning'],
    image: '/img/croissant.jpg',
    price: 2,
    tags: [
      ['Wild Yeast', 'Men tự nhiên'],
      ['Dark Crust', 'Vỏ nướng sậm'],
      ['Morning Batch', 'Mẻ buổi sáng'],
    ],
    quotes: [
      [
        'A deeply blistered crust that crackles as it cools, and an open, glossy crumb with real tang. 36-hour cold ferment, and you can taste it.',
        'Vỏ nướng sậm phồng rộp, kêu lách tách khi nguội; ruột bánh mở, bóng và chua dịu. Ủ lạnh 36 tiếng và bạn cảm nhận được điều đó.',
      ],
      [
        'The best bread in town, full stop. Grab the cultured butter by the register.',
        'Bánh mì ngon nhất thành phố, hết. Nhớ lấy thêm bơ lên men ở quầy tính tiền.',
      ],
    ],
    spots: [
      "Baker's Bench",
      'Levain Saigon',
      'Crumb & Crust',
      'The Proof Room',
      'Bột & Lửa',
    ],
  },
  {
    key: 'pain-au-chocolat',
    dish: 'Pain au Chocolat',
    cuisine: ['Viennoiserie', 'Bánh Viennoiserie'],
    categories: ['bakery', 'vegetarian'],
    slots: ['morning', 'afternoon'],
    image: '/img/croissant.jpg',
    price: 2,
    tags: [
      ['Laminated Dough', 'Bột cán bơ'],
      ['Dark Chocolate', 'Socola đen'],
      ['Coffee Pairing', 'Hợp cà phê'],
    ],
    quotes: [
      [
        'Honeycombed layers, a shattering shell, and two batons of bittersweet chocolate that stay just molten when warm.',
        'Ruột tổ ong, vỏ giòn vỡ vụn, hai thanh socola đắng ngọt vẫn còn chảy khi bánh ấm.',
      ],
      [
        'Proper French butter and patience. They sell out by ten on weekends.',
        'Bơ Pháp chuẩn và sự kiên nhẫn. Cuối tuần hết sạch trước 10 giờ.',
      ],
    ],
    spots: [
      'Maison Lumière',
      'Le Petit Four',
      'Fournil Thảo Điền',
      'Boulangerie 22',
      'Café Lumière Annex',
    ],
  },
  {
    key: 'neapolitan-diavola',
    dish: 'Diavola Pizza',
    cuisine: ['Neapolitan Pizza', 'Pizza Napoli'],
    categories: ['pizza'],
    slots: ['noon', 'evening'],
    image: '/img/pizza.jpg',
    price: 2,
    tags: [
      ['Spicy Salami', 'Salami cay'],
      ['Wood Oven', 'Lò củi'],
      ['Hot Honey', 'Mật ong cay'],
    ],
    quotes: [
      [
        'Cupped spicy salami crisped into little chili-oil chalices over a blistered, chewy crust. A drizzle of hot honey ties it together.',
        'Salami cay cong lên thành những chén dầu ớt nhỏ trên đế bánh phồng dai. Một vòng mật ong cay gói trọn hương vị.',
      ],
      [
        'Ninety seconds at 450°C and the cornicione puffs like a pillow. Fold it in half and eat it on the walk home.',
        'Chín mươi giây ở 450°C, viền bánh phồng như gối. Gập đôi và vừa đi vừa ăn.',
      ],
    ],
    spots: [
      'Fuoco Pizza',
      'Lò Củi Pizzeria',
      'Pizza Bruno',
      'Forno Rosso',
      'Napoli 1889',
    ],
  },
  {
    key: 'burrata-pizza',
    dish: 'Burrata & Prosciutto Pizza',
    cuisine: ['Italian Wood-Fired', 'Ý nướng lò củi'],
    categories: ['pizza', 'wine'],
    slots: ['evening'],
    image: '/img/pizza.jpg',
    price: 3,
    tags: [
      ['Burrata', 'Burrata'],
      ['Prosciutto', 'Prosciutto'],
      ['Date Night', 'Hẹn hò'],
    ],
    quotes: [
      [
        'A whole ball of Đà Lạt burrata torn open at the table over salty prosciutto and wild rocket. Cool cream meets hot crust.',
        'Nguyên bánh burrata Đà Lạt xé ngay tại bàn trên lớp prosciutto mặn và rau rocket. Kem mát gặp đế bánh nóng.',
      ],
      [
        'Pricey but generous, and the natural wine list is curated with care.',
        'Hơi đắt nhưng hào phóng, danh sách vang tự nhiên được tuyển chọn kỹ.',
      ],
    ],
    spots: [
      "Pizza 4P's Corner",
      'Trattoria Sole',
      'Pizzeria Vesuvio',
      'Casa Lievito',
      'Amalfi Room',
    ],
  },
  {
    key: 'dan-dan',
    dish: 'Dan Dan Noodles',
    cuisine: ['Sichuan Kitchen', 'Bếp Tứ Xuyên'],
    categories: ['noodles'],
    slots: ['noon', 'evening'],
    image: '/img/biang-biang.jpg',
    price: 1,
    tags: [
      ['Mala', 'Tê cay'],
      ['Sesame Paste', 'Sốt mè'],
      ['Spicy Lv 3', 'Cay cấp 3'],
    ],
    quotes: [
      [
        'Springy wheat noodles over a pool of chili oil and sesame paste, topped with crispy minced pork and preserved mustard greens. Toss hard.',
        'Sợi mì lúa mì dai trên lớp dầu ớt và sốt mè, phủ thịt băm giòn và cải muối. Trộn thật đều.',
      ],
      [
        'The Sichuan peppercorn buzz builds slowly and then stays for ten minutes. Order the smashed cucumbers to cool down.',
        'Vị tê của tiêu Tứ Xuyên ngấm dần rồi lưu lại cả mười phút. Gọi thêm dưa leo đập để hạ nhiệt.',
      ],
    ],
    spots: [
      'Chengdu House',
      'Mala Lab',
      'Tứ Xuyên Quán',
      'Red Pepper Noodle Bar',
      'Sichuan Alley',
    ],
  },
  {
    key: 'tonkotsu',
    dish: 'Black Garlic Tonkotsu',
    cuisine: ['Japanese & Ramen', 'Nhật Bản & Ramen'],
    categories: ['noodles'],
    slots: ['noon', 'evening'],
    image: '/img/ramen-hero.jpg',
    price: 2,
    tags: [
      ['Mayu Oil', 'Dầu tỏi đen'],
      ['Creamy Broth', 'Nước dùng béo'],
      ['Ajitama', 'Trứng lòng đào'],
    ],
    quotes: [
      [
        'An opaque, collagen-thick pork broth streaked with burnt black garlic oil. Thin Hakata noodles and a perfectly jammy egg.',
        'Nước xương heo đục, sánh collagen, điểm dầu tỏi đen cháy. Mì Hakata sợi mảnh và quả trứng lòng đào hoàn hảo.',
      ],
      [
        'Order kaedama — the broth is too good to leave. The counter seats fill fast after 7 PM.',
        'Gọi thêm kaedama — nước dùng ngon quá không nỡ bỏ. Ghế quầy kín chỗ sau 7 giờ tối.',
      ],
    ],
    spots: [
      'Ramen Danbo',
      'Menya Kaze',
      'Hakata Ippon',
      'Tonkotsu Taro',
      'Little Tokyo Ramen Bar',
    ],
  },
  {
    key: 'gyoza',
    dish: 'Crispy Skirt Gyoza',
    cuisine: ['Japanese Izakaya', 'Izakaya Nhật Bản'],
    categories: ['street'],
    slots: ['evening'],
    image: '/img/gyoza.jpg',
    price: 2,
    tags: [
      ['Lattice Crust', 'Viền ren giòn'],
      ['Juicy Pork', 'Nhân heo mọng'],
      ['Izakaya', 'Izakaya'],
    ],
    quotes: [
      [
        'Pan-fried until a single golden lattice links every dumpling. Crackly base, juicy pork-ginger filling, rayu on the side.',
        'Áp chảo đến khi một lớp ren vàng nối liền từng chiếc. Đáy giòn rụm, nhân heo gừng mọng nước, kèm dầu ớt rayu.',
      ],
      [
        'A perfect beer snack. The yuzu-ponzu dip cuts through the fat beautifully.',
        'Món nhắm bia hoàn hảo. Nước chấm ponzu yuzu cắt vị béo tuyệt đẹp.',
      ],
    ],
    spots: [
      'Gyoza Bar Hana',
      'Izakaya Tori',
      'Nami Nami Izakaya Annex',
      'Kemuri Sake Bar',
      'Yatai 9',
    ],
  },
  {
    key: 'korean-fried-chicken',
    dish: 'Yangnyeom Fried Chicken',
    cuisine: ['Korean Pub Food', 'Quán nhậu Hàn Quốc'],
    categories: ['street'],
    slots: ['afternoon', 'evening'],
    image: '/img/burger.jpg',
    price: 2,
    tags: [
      ['Double Fried', 'Chiên hai lần'],
      ['Sweet Heat', 'Ngọt cay'],
      ['Chimaek', 'Gà & bia'],
    ],
    quotes: [
      [
        'Double-fried for a glassy crunch, then lacquered in sticky gochujang glaze. Somehow still crunchy twenty minutes later.',
        'Chiên hai lần cho lớp vỏ giòn như thủy tinh, rồi phủ sốt gochujang dẻo bóng. Hai mươi phút sau vẫn giòn.',
      ],
      [
        'Half-and-half with soy garlic is the order. Pickled radish cubes are refilled endlessly.',
        'Gọi nửa sốt nửa xì dầu tỏi là chuẩn. Củ cải ngâm được thêm không giới hạn.',
      ],
    ],
    spots: [
      'Chicken Plus',
      'Seoul Crunch',
      'Gà Rán Oppa',
      'Hongdae Pub',
      'Chimaek House',
    ],
  },
  {
    key: 'smash-burger',
    dish: 'Classic Smash Burger',
    cuisine: ['American Modern', 'Ẩm thực Mỹ hiện đại'],
    categories: ['street'],
    slots: ['noon', 'evening'],
    image: '/img/burger.jpg',
    price: 2,
    tags: [
      ['Crispy Edges', 'Viền giòn'],
      ['Potato Bun', 'Bánh khoai tây'],
      ['American Cheese', 'Phô mai Mỹ'],
    ],
    quotes: [
      [
        'Two thin patties smashed hard on a screaming griddle for lacy, crisp edges, melted cheese and a squishy potato bun.',
        'Hai miếng patty mỏng ép mạnh trên vỉ nóng rực cho viền giòn ren, phô mai tan chảy và bánh khoai tây mềm xốp.',
      ],
      [
        'No frills, all flavour. The house pickles are sharp and the fries are hand-cut.',
        'Không màu mè, chỉ có hương vị. Dưa chua nhà làm sắc vị, khoai tây cắt tay.',
      ],
    ],
    spots: [
      'Smash Bros. Burger',
      'Gotham Grill Express',
      'Patty Shack',
      'Griddle Co.',
      'Burger Hẻm',
    ],
  },
  {
    key: 'tacos',
    dish: 'Al Pastor Tacos',
    cuisine: ['Mexican Street Food', 'Đường phố Mexico'],
    categories: ['street'],
    slots: ['afternoon', 'evening'],
    image: '/img/banh-mi.jpg',
    price: 2,
    tags: [
      ['Trompo', 'Xiên quay'],
      ['Charred Pineapple', 'Dứa nướng'],
      ['Corn Tortilla', 'Bánh ngô'],
    ],
    quotes: [
      [
        'Achiote-marinated pork shaved straight off the trompo onto fresh corn tortillas, with charred pineapple, onion and coriander.',
        'Thịt heo ướp achiote lạng thẳng từ xiên quay lên bánh ngô mới, kèm dứa nướng, hành và ngò.',
      ],
      [
        'The salsa verde bar is the secret weapon. Three tacos is a snack; five is dinner.',
        'Quầy salsa verde là vũ khí bí mật. Ba chiếc là ăn vặt; năm chiếc là bữa tối.',
      ],
    ],
    spots: [
      'Taco Loco',
      'El Trompo',
      'La Cantina Saigon',
      'Maíz & Co.',
      'Taquería 7',
    ],
  },
  {
    key: 'mezze',
    dish: 'Hummus & Lamb Mezze',
    cuisine: ['Mediterranean Grill', 'Nướng Địa Trung Hải'],
    categories: ['wine'],
    slots: ['evening'],
    image: '/img/octopus.jpg',
    price: 3,
    tags: [
      ['Share Plates', 'Món chia'],
      ['Charcoal Lamb', 'Cừu nướng than'],
      ['Warm Pita', 'Pita nóng'],
    ],
    quotes: [
      [
        'Silky hummus swirled with spiced lamb and pine nuts, scooped with pita still puffed from the oven.',
        'Hummus mịn xoáy cùng thịt cừu tẩm gia vị và hạt thông, chấm với pita vẫn còn phồng từ lò.',
      ],
      [
        'A sunny terrace, a carafe of orange wine, and mezze for the table. Hard to beat.',
        'Sân thượng nắng, một bình vang cam, và mezze cho cả bàn. Khó mà chê.',
      ],
    ],
    spots: [
      'Mar y Sol',
      'Beirut Kitchen',
      'Olive & Ember',
      'Taverna Blu',
      'Zaytoun',
    ],
  },
  {
    key: 'small-plates',
    dish: 'Natural Wine Flight & Small Plates',
    cuisine: ['Wine Bar', 'Quán rượu vang'],
    categories: ['wine'],
    slots: ['evening'],
    image: '/img/agnolotti.jpg',
    price: 3,
    tags: [
      ['Skin Contact', 'Vang ngâm vỏ'],
      ['Cheese Board', 'Đĩa phô mai'],
      ['Late Evening', 'Tối muộn'],
    ],
    quotes: [
      [
        'Three pours of low-intervention wine paired with whipped cod roe, burnt-butter mushrooms and a sharp aged cheddar.',
        'Ba ly vang can thiệp tối thiểu đi kèm trứng cá tuyết đánh bông, nấm bơ cháy và cheddar ủ lâu.',
      ],
      [
        'Staff actually know their growers. Let them pick — you will leave with a new favourite bottle.',
        'Nhân viên thực sự hiểu nhà làm vang. Hãy để họ chọn — bạn sẽ ra về với chai yêu thích mới.',
      ],
    ],
    spots: [
      'Glou Glou Bar',
      'Cave Natura',
      'Skin & Bones Wine',
      'Bàn Gỗ Wine Room',
      'Orange Hour',
    ],
  },
  {
    key: 'carbonara',
    dish: 'Spaghetti Carbonara',
    cuisine: ['Roman Trattoria', 'Trattoria La Mã'],
    categories: ['wine'],
    slots: ['noon', 'evening'],
    image: '/img/agnolotti.jpg',
    price: 2,
    tags: [
      ['Guanciale', 'Guanciale'],
      ['Pecorino', 'Pecorino'],
      ['No Cream', 'Không kem'],
    ],
    quotes: [
      [
        'The real thing: guanciale rendered crisp, egg yolk and pecorino emulsified into a glossy sauce, black pepper everywhere. No cream in sight.',
        'Đúng chuẩn: guanciale chiên giòn, lòng đỏ và pecorino nhũ hoá thành sốt bóng, tiêu đen khắp nơi. Không một giọt kem.',
      ],
      [
        'Pasta is extruded in-house and cooked properly al dente. Ask for extra pepper.',
        'Mì ép tại bếp, luộc al dente chuẩn. Xin thêm tiêu nhé.',
      ],
    ],
    spots: [
      'Osteria Fiore',
      'Trattoria Roma',
      'Pasta Fresca',
      'Da Vittorio',
      'Cacio Bar',
    ],
  },
  {
    key: 'buddha-bowl',
    dish: 'Tofu & Mushroom Bowl',
    cuisine: ['Plant-Based Kitchen', 'Bếp thuần chay'],
    categories: ['vegetarian'],
    slots: ['noon'],
    image: '/img/ube.jpg',
    price: 2,
    tags: [
      ['Plant-Based', 'Thuần thực vật'],
      ['Crispy Tofu', 'Đậu hũ giòn'],
      ['Brown Rice', 'Gạo lứt'],
    ],
    quotes: [
      [
        'Crispy lemongrass tofu, king oyster mushrooms seared like scallops, brown rice and a sesame-miso dressing. Filling without the heaviness.',
        'Đậu hũ sả giòn, nấm đùi gà áp chảo như sò điệp, gạo lứt và sốt mè miso. No mà không nặng bụng.',
      ],
      [
        'Proof that vegetarian can be exciting. The kombucha on tap is a nice touch.',
        'Bằng chứng món chay cũng có thể hấp dẫn. Kombucha rót vòi là điểm cộng.',
      ],
    ],
    spots: [
      'Hum Vegetarian',
      'Green Bowl',
      'Chay Garden',
      'Leafy Saigon',
      'Mộc Chay',
    ],
  },
  {
    key: 'com-chay',
    dish: 'Cơm Chay Thập Cẩm',
    cuisine: ['Vietnamese Vegetarian', 'Cơm chay Việt'],
    categories: ['vegetarian', 'street'],
    slots: ['noon'],
    image: '/img/com-tam.jpg',
    price: 1,
    tags: [
      ['Mock Meats', 'Đồ chay giả mặn'],
      ['Temple Style', 'Kiểu nhà chùa'],
      ['Budget', 'Bình dân'],
    ],
    quotes: [
      [
        'A rotating spread of braised tofu, mock fish, sautéed greens and soy-glazed mushrooms over rice, for the price of a coffee.',
        'Đủ món thay đổi mỗi ngày: đậu hũ kho, cá chay, rau xào và nấm rim tương trên cơm, giá chỉ bằng ly cà phê.',
      ],
      [
        'Comforting home-style food served with a smile. Come on the 1st and 15th of the lunar month — it gets busy.',
        'Cơm nhà ấm áp, phục vụ niềm nở. Mùng 1 và Rằm thì rất đông.',
      ],
    ],
    spots: [
      'Cơm Chay Âu Lạc',
      'Chay Tịnh Tâm',
      'Quán Chay Bồ Đề',
      'Cơm Chay Diệu Pháp',
      'Chay Hoa Sen',
    ],
  },
  {
    key: 'che',
    dish: 'Chè Ba Màu',
    cuisine: ['Vietnamese Dessert', 'Chè Việt Nam'],
    categories: ['vegetarian', 'street'],
    slots: ['afternoon'],
    image: '/img/ube.jpg',
    price: 1,
    tags: [
      ['Coconut Milk', 'Nước cốt dừa'],
      ['Shaved Ice', 'Đá bào'],
      ['Sweet Tooth', 'Hảo ngọt'],
    ],
    quotes: [
      [
        'Layers of mung bean, red bean and pandan jelly under shaved ice and salty coconut cream. Colourful and cooling.',
        'Từng lớp đậu xanh, đậu đỏ và thạch lá dứa dưới đá bào và nước cốt dừa mặn ngọt. Rực rỡ và mát lạnh.',
      ],
      [
        'Sweet but not cloying, and only 20.000₫. The perfect end to a street-food crawl.',
        'Ngọt mà không gắt, chỉ 20.000₫. Kết thúc hoàn hảo cho một vòng ăn vặt.',
      ],
    ],
    spots: [
      'Chè Hà Ký',
      'Chè Thái Ý Phương',
      'Chè Bà Ba',
      'Chè Cô Tư',
      'Chè Mâm Sài Gòn',
    ],
  },
  {
    key: 'bo-ne',
    dish: 'Bò Né Ốp La',
    cuisine: ['Sizzling Breakfast', 'Bữa sáng chảo gang'],
    categories: ['street'],
    slots: ['morning'],
    image: '/img/burger.jpg',
    price: 1,
    tags: [
      ['Cast Iron', 'Chảo gang'],
      ['Pâté', 'Pate'],
      ['Breakfast', 'Bữa sáng'],
    ],
    quotes: [
      [
        'A sizzling cast-iron plate of steak, fried eggs, pâté and sausage, with a warm baguette for mopping. Duck as the butter spits.',
        'Chảo gang xèo xèo với bò, trứng ốp la, pate và xúc xích, kèm bánh mì nóng để chấm. Cẩn thận bơ bắn.',
      ],
      [
        'The ultimate Saigon breakfast. Ask for extra pepper-lime salt for the beef.',
        'Bữa sáng Sài Gòn đỉnh nhất. Xin thêm muối tiêu chanh để chấm bò.',
      ],
    ],
    spots: [
      'Bò Né 3 Ngon',
      'Bò Né Thanh Tuyền',
      'Bò Né Cô Hai',
      'Chảo Gang 1985',
      'Bò Né Bếp Nhà',
    ],
  },
  {
    key: 'banh-bao',
    dish: 'Bánh Bao Xá Xíu',
    cuisine: ['Cantonese Dim Sum', 'Dim sum Quảng Đông'],
    categories: ['bakery', 'street'],
    slots: ['morning'],
    image: '/img/gyoza.jpg',
    price: 1,
    tags: [
      ['Char Siu', 'Xá xíu'],
      ['Fluffy Buns', 'Bánh xốp mềm'],
      ['Dim Sum', 'Dim sum'],
    ],
    quotes: [
      [
        'Pillowy steamed buns split open to reveal sweet, sticky char siu. Order the shrimp har gow and a pot of chrysanthemum tea alongside.',
        'Bánh bao hấp mềm như gối, mở ra là nhân xá xíu ngọt sánh. Gọi kèm há cảo tôm và bình trà hoa cúc.',
      ],
      [
        'Old-school Cho Lon dim sum hall with trolleys rolling past. Arrive early on Sundays.',
        'Nhà hàng dim sum kiểu cũ ở Chợ Lớn với xe đẩy chạy qua lại. Chủ nhật nên đến sớm.',
      ],
    ],
    spots: [
      'Tửu Lầu Hồng Kông',
      'Dim Sum Tân Hải Vân',
      'Bánh Bao Thọ Phát',
      'Ming Court',
      'Phát Ký Dim Sum',
    ],
  },
  {
    key: 'cocktail',
    dish: 'Clarified Milk Punch',
    cuisine: ['Cocktail Lounge', 'Quầy cocktail'],
    categories: ['wine'],
    slots: ['evening'],
    image: '/img/rayu.jpg',
    price: 3,
    tags: [
      ['Milk-Washed', 'Rửa sữa'],
      ['Local Fruit', 'Trái cây địa phương'],
      ['Speakeasy', 'Quán bí mật'],
    ],
    quotes: [
      [
        'Crystal-clear, silky and bright — rum, Mekong pineapple and pandan washed through milk. Dangerous because it drinks like juice.',
        'Trong vắt, mượt và tươi — rum, dứa miền Tây và lá dứa lọc qua sữa. Nguy hiểm vì uống như nước ép.',
      ],
      [
        'Hidden up three flights of stairs behind a tailor shop. The bartenders love explaining the process.',
        'Ẩn trên tầng ba sau một tiệm may. Bartender rất thích giải thích quy trình.',
      ],
    ],
    spots: [
      'Firkin Bar',
      'Layla Rooftop',
      'The Alley Speakeasy',
      'Đêm Lounge',
      'Snuffbox',
    ],
  },
];

const streets: Record<
  Area,
  { en: string; vi: string; distance: [number, number] }[]
> = {
  // 6 centrally-governed cities
  hochiminh: [
    {
      en: 'Le Thanh Ton, Ho Chi Minh City',
      vi: 'Lê Thánh Tôn, TP. Hồ Chí Minh',
      distance: [0.3, 1.5],
    },
    {
      en: 'Nguyen Hue, Ho Chi Minh City',
      vi: 'Nguyễn Huệ, TP. Hồ Chí Minh',
      distance: [0.2, 1.0],
    },
    {
      en: 'Vo Van Tan, Ho Chi Minh City',
      vi: 'Võ Văn Tần, TP. Hồ Chí Minh',
      distance: [1.3, 2.4],
    },
    {
      en: 'Nguyen Trai, Ho Chi Minh City',
      vi: 'Nguyễn Trãi, TP. Hồ Chí Minh',
      distance: [3.2, 5.0],
    },
    {
      en: 'Thao Dien, Ho Chi Minh City',
      vi: 'Thảo Điền, TP. Hồ Chí Minh',
      distance: [6.8, 8.5],
    },
  ],
  hanoi: [
    {
      en: 'Hang Bong, Hanoi',
      vi: 'Hàng Bông, TP. Hà Nội',
      distance: [0.4, 1.4],
    },
    {
      en: 'Pho Hue, Hanoi',
      vi: 'Phố Huế, TP. Hà Nội',
      distance: [1.2, 2.5],
    },
    {
      en: 'Ta Hien, Hanoi',
      vi: 'Tạ Hiện, TP. Hà Nội',
      distance: [0.5, 1.2],
    },
    {
      en: 'Xuan Dieu, Hanoi',
      vi: 'Xuân Diệu, TP. Hà Nội',
      distance: [3.8, 5.5],
    },
  ],
  danang: [
    {
      en: 'Bach Dang, Da Nang',
      vi: 'Bạch Đằng, TP. Đà Nẵng',
      distance: [0.5, 1.6],
    },
    {
      en: 'Tran Phu, Da Nang',
      vi: 'Trần Phú, TP. Đà Nẵng',
      distance: [0.8, 1.9],
    },
    {
      en: 'Vo Nguyen Giap, Da Nang',
      vi: 'Võ Nguyên Giáp, TP. Đà Nẵng',
      distance: [2.8, 4.5],
    },
  ],
  haiphong: [
    {
      en: 'Lach Tray, Hai Phong',
      vi: 'Lạch Tray, TP. Hải Phòng',
      distance: [1.1, 2.6],
    },
    {
      en: 'Dien Bien Phu, Hai Phong',
      vi: 'Điện Biên Phủ, TP. Hải Phòng',
      distance: [0.6, 1.8],
    },
    {
      en: 'To Hieu, Hai Phong',
      vi: 'Tô Hiệu, TP. Hải Phòng',
      distance: [1.4, 2.9],
    },
  ],
  hue: [
    { en: 'Le Loi, Hue', vi: 'Lê Lợi, TP. Huế', distance: [0.4, 1.5] },
    { en: 'Hung Vuong, Hue', vi: 'Hùng Vương, TP. Huế', distance: [0.9, 2.1] },
    {
      en: 'Pham Ngu Lao, Hue',
      vi: 'Phạm Ngũ Lão, TP. Huế',
      distance: [0.7, 1.7],
    },
  ],
  cantho: [
    {
      en: 'Ninh Kieu, Can Tho',
      vi: 'Ninh Kiều, TP. Cần Thơ',
      distance: [0.4, 1.4],
    },
    {
      en: 'Hai Ba Trung, Can Tho',
      vi: 'Hai Bà Trưng, TP. Cần Thơ',
      distance: [0.6, 1.6],
    },
    {
      en: '30 Thang 4, Can Tho',
      vi: '30 Tháng 4, TP. Cần Thơ',
      distance: [1.8, 3.2],
    },
  ],
  // 28 provinces
  angiang: [
    {
      en: 'Long Xuyen, An Giang',
      vi: 'Long Xuyên, An Giang',
      distance: [0.6, 2.2],
    },
    {
      en: 'Rach Gia, An Giang',
      vi: 'Rạch Giá, An Giang',
      distance: [1.2, 3.0],
    },
  ],
  bacninh: [
    {
      en: 'Tran Hung Dao, Bac Ninh',
      vi: 'Trần Hưng Đạo, Bắc Ninh',
      distance: [0.5, 1.9],
    },
    {
      en: 'Ngo Gia Tu, Bac Ninh',
      vi: 'Ngô Gia Tự, Bắc Ninh',
      distance: [0.9, 2.4],
    },
  ],
  camau: [
    {
      en: 'Tran Hung Dao, Ca Mau',
      vi: 'Trần Hưng Đạo, Cà Mau',
      distance: [0.6, 2.0],
    },
    {
      en: 'Ly Thuong Kiet, Ca Mau',
      vi: 'Lý Thường Kiệt, Cà Mau',
      distance: [1.0, 2.6],
    },
  ],
  caobang: [
    {
      en: 'Kim Dong, Cao Bang',
      vi: 'Kim Đồng, Cao Bằng',
      distance: [0.4, 1.5],
    },
    {
      en: 'Hoang Dinh Giong, Cao Bang',
      vi: 'Hoàng Đình Giong, Cao Bằng',
      distance: [0.8, 2.0],
    },
  ],
  daklak: [
    {
      en: 'Buon Ma Thuot, Dak Lak',
      vi: 'Buôn Ma Thuột, Đắk Lắk',
      distance: [0.7, 2.5],
    },
    {
      en: 'Tuy Hoa, Dak Lak',
      vi: 'Tuy Hòa, Đắk Lắk',
      distance: [1.1, 2.9],
    },
  ],
  dienbien: [
    {
      en: 'Vo Nguyen Giap, Dien Bien',
      vi: 'Võ Nguyên Giáp, Điện Biên',
      distance: [0.5, 1.8],
    },
    {
      en: 'Truong Chinh, Dien Bien',
      vi: 'Trường Chinh, Điện Biên',
      distance: [0.9, 2.2],
    },
  ],
  dongnai: [
    {
      en: 'Pham Van Thuan, Dong Nai',
      vi: 'Phạm Văn Thuận, Đồng Nai',
      distance: [0.8, 2.6],
    },
    {
      en: 'Dong Khoi, Dong Nai',
      vi: 'Đồng Khởi, Đồng Nai',
      distance: [1.5, 3.4],
    },
  ],
  dongthap: [
    {
      en: 'Cao Lanh, Dong Thap',
      vi: 'Cao Lãnh, Đồng Tháp',
      distance: [0.6, 2.0],
    },
    {
      en: 'My Tho, Dong Thap',
      vi: 'Mỹ Tho, Đồng Tháp',
      distance: [0.9, 2.5],
    },
  ],
  gialai: [
    { en: 'Pleiku, Gia Lai', vi: 'Pleiku, Gia Lai', distance: [0.7, 2.3] },
    { en: 'Quy Nhon, Gia Lai', vi: 'Quy Nhơn, Gia Lai', distance: [0.8, 2.6] },
  ],
  hatinh: [
    { en: 'Tran Phu, Ha Tinh', vi: 'Trần Phú, Hà Tĩnh', distance: [0.5, 1.8] },
    {
      en: 'Phan Dinh Phung, Ha Tinh',
      vi: 'Phan Đình Phùng, Hà Tĩnh',
      distance: [0.9, 2.2],
    },
  ],
  hungyen: [
    {
      en: 'Pho Hien, Hung Yen',
      vi: 'Phố Hiến, Hưng Yên',
      distance: [0.6, 2.0],
    },
    {
      en: 'Nguyen Van Linh, Hung Yen',
      vi: 'Nguyễn Văn Linh, Hưng Yên',
      distance: [1.0, 2.7],
    },
  ],
  khanhhoa: [
    {
      en: 'Tran Phu, Nha Trang, Khanh Hoa',
      vi: 'Trần Phú, Nha Trang, Khánh Hòa',
      distance: [0.5, 2.0],
    },
    {
      en: 'Nguyen Thien Thuat, Khanh Hoa',
      vi: 'Nguyễn Thiện Thuật, Khánh Hòa',
      distance: [0.8, 2.2],
    },
  ],
  laichau: [
    {
      en: 'Tran Phu, Lai Chau',
      vi: 'Trần Phú, Lai Châu',
      distance: [0.5, 1.7],
    },
    {
      en: 'Le Loi, Lai Chau',
      vi: 'Lê Lợi, Lai Châu',
      distance: [0.8, 2.1],
    },
  ],
  lamdong: [
    {
      en: 'Hoa Binh, Da Lat, Lam Dong',
      vi: 'Hòa Bình, Đà Lạt, Lâm Đồng',
      distance: [0.4, 1.6],
    },
    {
      en: 'Phan Dinh Phung, Da Lat, Lam Dong',
      vi: 'Phan Đình Phùng, Đà Lạt, Lâm Đồng',
      distance: [0.8, 2.2],
    },
  ],
  langson: [
    {
      en: 'Tran Dang Ninh, Lang Son',
      vi: 'Trần Đăng Ninh, Lạng Sơn',
      distance: [0.5, 1.8],
    },
    {
      en: 'Le Loi, Lang Son',
      vi: 'Lê Lợi, Lạng Sơn',
      distance: [0.7, 2.0],
    },
  ],
  laocai: [
    {
      en: 'Hoang Lien, Lao Cai',
      vi: 'Hoàng Liên, Lào Cai',
      distance: [0.6, 1.9],
    },
    { en: 'Sa Pa, Lao Cai', vi: 'Sa Pa, Lào Cai', distance: [0.5, 2.4] },
  ],
  nghean: [
    {
      en: 'Le Loi, Vinh, Nghe An',
      vi: 'Lê Lợi, Vinh, Nghệ An',
      distance: [0.6, 2.0],
    },
    {
      en: 'Nguyen Van Cu, Vinh, Nghe An',
      vi: 'Nguyễn Văn Cừ, Vinh, Nghệ An',
      distance: [1.0, 2.5],
    },
  ],
  ninhbinh: [
    {
      en: 'Tran Hung Dao, Ninh Binh',
      vi: 'Trần Hưng Đạo, Ninh Bình',
      distance: [0.5, 1.8],
    },
    {
      en: 'Trang An, Ninh Binh',
      vi: 'Tràng An, Ninh Bình',
      distance: [1.4, 3.2],
    },
  ],
  phutho: [
    {
      en: 'Hung Vuong, Viet Tri, Phu Tho',
      vi: 'Hùng Vương, Việt Trì, Phú Thọ',
      distance: [0.7, 2.2],
    },
    {
      en: 'Nguyen Tat Thanh, Phu Tho',
      vi: 'Nguyễn Tất Thành, Phú Thọ',
      distance: [1.1, 2.8],
    },
  ],
  quangngai: [
    {
      en: 'Quang Trung, Quang Ngai',
      vi: 'Quang Trung, Quảng Ngãi',
      distance: [0.5, 1.9],
    },
    {
      en: 'Hung Vuong, Quang Ngai',
      vi: 'Hùng Vương, Quảng Ngãi',
      distance: [0.8, 2.3],
    },
  ],
  quangninh: [
    {
      en: 'Ha Long, Quang Ninh',
      vi: 'Hạ Long, Quảng Ninh',
      distance: [0.7, 2.4],
    },
    {
      en: 'Le Thanh Tong, Quang Ninh',
      vi: 'Lê Thánh Tông, Quảng Ninh',
      distance: [0.9, 2.6],
    },
  ],
  quangtri: [
    {
      en: 'Hung Vuong, Dong Ha, Quang Tri',
      vi: 'Hùng Vương, Đông Hà, Quảng Trị',
      distance: [0.5, 1.8],
    },
    {
      en: 'Dong Hoi, Quang Tri',
      vi: 'Đồng Hới, Quảng Trị',
      distance: [0.8, 2.2],
    },
  ],
  sonla: [
    { en: 'To Hieu, Son La', vi: 'Tô Hiệu, Sơn La', distance: [0.5, 1.7] },
    {
      en: 'Chu Van Thinh, Son La',
      vi: 'Chu Văn Thịnh, Sơn La',
      distance: [0.8, 2.1],
    },
  ],
  tayninh: [
    {
      en: 'Cach Mang Thang 8, Tay Ninh',
      vi: 'Cách Mạng Tháng 8, Tây Ninh',
      distance: [0.6, 2.0],
    },
    {
      en: '30 Thang 4, Tay Ninh',
      vi: '30 Tháng 4, Tây Ninh',
      distance: [1.0, 2.5],
    },
  ],
  thainguyen: [
    {
      en: 'Hoang Van Thu, Thai Nguyen',
      vi: 'Hoàng Văn Thụ, Thái Nguyên',
      distance: [0.6, 2.0],
    },
    {
      en: 'Luong Ngoc Quyen, Thai Nguyen',
      vi: 'Lương Ngọc Quyến, Thái Nguyên',
      distance: [0.9, 2.4],
    },
  ],
  thanhhoa: [
    {
      en: 'Le Loi, Thanh Hoa',
      vi: 'Lê Lợi, Thanh Hóa',
      distance: [0.6, 2.1],
    },
    {
      en: 'Tran Phu, Thanh Hoa',
      vi: 'Trần Phú, Thanh Hóa',
      distance: [1.0, 2.6],
    },
  ],
  tuyenquang: [
    {
      en: 'Quang Trung, Tuyen Quang',
      vi: 'Quang Trung, Tuyên Quang',
      distance: [0.5, 1.8],
    },
    {
      en: 'Binh Thuan, Tuyen Quang',
      vi: 'Bình Thuận, Tuyên Quang',
      distance: [0.8, 2.2],
    },
  ],
  vinhlong: [
    {
      en: 'Pham Thai Buong, Vinh Long',
      vi: 'Phạm Thái Bường, Vĩnh Long',
      distance: [0.5, 1.9],
    },
    {
      en: 'Trung Nu Vuong, Vinh Long',
      vi: 'Trưng Nữ Vương, Vĩnh Long',
      distance: [0.8, 2.3],
    },
  ],
};

const badges: Bi[] = [
  ['Hidden Gem', 'Viên ngọc ẩn'],
  ['Local Favorite', 'Dân địa phương mê'],
  ['Worth the Queue', 'Đáng xếp hàng'],
  ['Rising Star', 'Ngôi sao mới'],
  ["Editor's Pick", 'Biên tập viên chọn'],
  ['Open Late', 'Mở khuya'],
  ['Great Value', 'Đáng đồng tiền'],
  ['Date Night', 'Hẹn hò'],
];

const closers: Bi[] = [
  ['Worth the detour.', 'Đáng để đi đường vòng.'],
  ['Already planning my next visit.', 'Đã lên kế hoạch quay lại.'],
  ['Go early — they sell out.', 'Đến sớm — hết hàng nhanh lắm.'],
  [
    'Bring cash; cards are hit and miss.',
    'Mang tiền mặt; quẹt thẻ lúc được lúc không.',
  ],
  [
    'Service is quick even when it is packed.',
    'Phục vụ nhanh dù quán kín chỗ.',
  ],
  ['Portions are bigger than you expect.', 'Phần ăn to hơn bạn nghĩ.'],
  [
    'A little hard to find, but that is half the fun.',
    'Hơi khó tìm, nhưng đó cũng là cái thú.',
  ],
  ['', ''],
];

// Mulberry32: small seeded PRNG so the mock data is identical on server and client.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Builds the bulk reviews plus their Vietnamese overlay (keyed by slug, same shape as reviews.vi.ts). */
export function generateReviews(authors: Author[]): {
  reviews: Review[];
  vi: Record<string, DeepPartial<Review>>;
} {
  const rand = rng(20241114);
  const pick = <T>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
  const between = (min: number, max: number) => min + rand() * (max - min);
  const areas = Object.keys(streets) as Area[];

  const reviews: Review[] = [];
  const vi: Record<string, DeepPartial<Review>> = {};
  let recency = 8;

  let seq = 0;
  dishes.forEach((d) => {
    d.spots.forEach((spot, si) => {
      const area = areas[seq++ % areas.length];
      const street = pick(streets[area]);
      const [quoteEn, quoteVi] = d.quotes[si % d.quotes.length];
      const [closeEn, closeVi] = pick(closers);
      const badge = rand() < 0.6 ? pick(badges) : undefined;
      const tagCount = 1 + Math.floor(rand() * d.tags.length);
      const tags = d.tags.slice(0, tagCount);
      const rating = round1(between(3.9, 4.9));
      const likes = Math.floor(between(8, 260));
      const slug = slugify(`${d.dish}-${spot}`);
      recency = round1(recency + between(0.3, 1.5));

      reviews.push({
        slug,
        dish: d.dish,
        spot,
        cuisine: d.cuisine[0],
        price: d.price,
        neighborhood: street.en,
        area,
        distanceKm: round1(between(...street.distance)),
        rating,
        badge: badge?.[0],
        image: d.image,
        quote: closeEn ? `${quoteEn} ${closeEn}` : quoteEn,
        tags: tags.map((t) => t[0]),
        categories: d.categories,
        slots: d.slots,
        author: pick(authors),
        likes,
        comments: Math.floor(likes * between(0.1, 0.45)),
        quickScores:
          rand() < 0.3
            ? {
                taste: round1(Math.min(5, rating + between(-0.2, 0.3))),
                value: round1(between(3.6, 5)),
                vibe: round1(between(3.5, 5)),
              }
            : undefined,
        recency,
      });

      vi[slug] = {
        cuisine: d.cuisine[1],
        neighborhood: street.vi,
        badge: badge?.[1],
        quote: closeVi ? `${quoteVi} ${closeVi}` : quoteVi,
        tags: tags.map((t) => t[1]),
      };
    });
  });

  return { reviews, vi };
}
