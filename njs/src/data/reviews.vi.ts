// Vietnamese text for the mock content in reviews.data.ts. Only translated fields are listed;
// arrays follow the same order as reviews.data.ts (deep-merged by index). Dish and spot names stay in
// their original language; neighborhoods use their Vietnamese names.
import type {
  CategoryOption,
  Foodie,
  Review,
} from '../interface/review.interface';
import type { DeepPartial } from './deep-merge';

export const vi: {
  reviews: Record<string, DeepPartial<Review>>;
  categories: DeepPartial<CategoryOption[]>;
  topFoodies: DeepPartial<Foodie[]>;
  debates: DeepPartial<{ tag: string; question: string }[]>;
  quickTags: string[];
  neighborhoods: string[];
} = {
  categories: [
    { label: 'Tất cả món' },
    { label: 'Pizza lò củi' },
    { label: 'Mì kéo tay' },
    { label: 'Rượu vang tự nhiên & món nhỏ' },
    { label: 'Tiệm bánh thủ công' },
    { label: 'Ăn đêm đường phố' },
    { label: 'Món chay ngon' },
  ],

  reviews: {
    'charred-miso-butter-ramen': {
      neighborhood: 'Little Tokyo, Quận 1',
      cuisine: 'Nhật Bản & Ramen',
      badge: 'Món ngon hôm nay',
      quote:
        'Một bài học bậc thầy về nhũ hoá. Nước dùng chintan hầm chậm 18 tiếng mang vị miso caramel ám khói sâu lắng, hoàn thiện với bơ Hokkaido và sợi mì sóng Tokyo gấp tay dai giòn.',
      tags: ['#BomUmami', '#MìGấpTay', '#PhảiThử2025', 'Món ấm mùa đông'],
      author: { title: 'Nhà phê bình chính · 1.420 lần nếm' },
      detail: {
        hours: [
          'Bữa tối: 17:30 – 23:00',
          'Bữa trưa (chỉ T7 & CN): 12:00 – 15:30',
        ],
        transit: 'Metro số 1 đến ga Nhà hát Thành phố (đi bộ 7 phút)',
        highlights: ['Lựa chọn ẩm thực Little Tokyo', 'Món gây sốt mùa đông'],
        heroCaption: {
          kicker: 'Ảnh chính của biên tập viên',
          title: 'Khoảnh khắc rưới bơ miso đặc trưng',
          text: 'Bắp ngọt nướng cháy cạnh trên than binchotan, phủ bơ tỏi lên men đánh bông.',
        },
        gallery: [
          { caption: 'Sợi mì dai giòn' },
          { caption: 'Gyoza viền giòn ren' },
          { caption: 'Quầy gỗ tuyết tùng' },
          { caption: 'Ảnh từ thực khách' },
        ],
        metrics: [
          {
            label: 'Nước dùng & độ đậm vị',
            note: 'Nước xương hầm 18 tiếng, nhũ hoá cùng miso đỏ ủ lâu năm.',
          },
          {
            label: 'Độ dai của sợi mì (Koshi)',
            note: 'Mì lúa mì sóng #18 cắt tay, độ dai chắc.',
          },
          {
            label: 'Khẩu phần & giá trị',
            note: '185.000₫ kèm những lát chashu Berkshire hào phóng.',
          },
          {
            label: 'Không gian & tốc độ phục vụ',
            note: 'Quầy 14 ghế chật, nhạc vinyl lofi, xoay bàn nhanh.',
          },
        ],
        dietaryTags: [
          'Nước dùng béo đậm',
          'Vua món ăn an ủi',
          'Nền Tonkotsu & Berkshire',
          'Độ cay: nhẹ – vừa',
          'Không nhận đặt chỗ (chỉ walk-in)',
        ],
        tastedOn: '24/10/2024',
        body: [
          'Giữa một thành phố đầy rẫy chicken paitan nhạt nhẽo và tonkotsu nhái âm ấm, **Charred Miso Butter Ramen** của Nami Nami xuất hiện như một sự khai sáng. Nằm trong một con hẻm nhỏ trên đường Lê Thánh Tôn, bên trong một căn hầm ốp gỗ tuyết tùng chỉ có 14 ghế quầy, món ăn này không hề tiết chế tinh tế — đó là một lễ hội không ngại ngần của vị mặn mà, độ nóng và chất béo.',
          'Kiến trúc của bát mì bắt đầu từ nước tuỷ heo hầm 18 tiếng, pha với hỗn hợp riêng giữa miso đỏ Sendai và miso trắng ngọt Kyoto. Nhưng nước đi bậc thầy là bắp ngọt xém chảo và miếng bơ tỏi lên men tự làm đặt ngay trên cùng. Khi bạn cúi xuống bát mì bốc khói, miếng bơ từ từ tan vào nước dùng màu đất nung, phủ lên từng sợi mì kiềm một lớp vàng lỏng.',
          'Chashu xứng đáng được tôn vinh riêng. Thay vì những khoanh cuộn mềm nhũn, Chef Kenji cắt dày thịt ba chỉ Berkshire, khò trên than binchotan trắng theo từng order cho đến khi lớp mỡ ngoài nứt giòn caramel còn phần giữa mềm đến mức xắn bằng thìa. Món kèm **Crispy Skirt Gyoza** (95.000₫ cho năm cái) đến bàn với lớp ren vàng mỏng như giấy nối liền nhau — giòn rụm ở đáy, bên trong mọng nước với vai heo băm, gừng và hẹ Tàu.',
        ],
        pullQuote:
          'Nước dùng 18 tiếng có độ sâu nguyên bản đáng kinh ngạc — ngọt lên nhờ hạt bắp xém, neo giữ bởi lớp miso ám khói và hoà quyện nhờ bơ lên men tan chảy.',
        tips: [
          {
            title: 'Canh giờ xếp hàng',
            text: 'Có mặt trước 17:15 cho lượt ngồi đầu lúc 17:30. Đến 18:15, hàng đã tràn ra tận đường Thái Văn Lung.',
          },
          {
            title: 'Mẹo trứng',
            text: 'Bát mì có nửa quả trứng ajitsuke; hãy luôn gọi thêm một quả trứng ngâm nguyên — độ lòng đào ở đây là huyền thoại.',
          },
          {
            title: 'Yêu cầu sợi mì',
            text: 'Gọi “Katame” (mì cứng) để sợi mì giữ được độ dai trong nước dùng béo, nóng hổi.',
          },
        ],
        tasteProfile: [
          { label: 'Độ béo & đậm đặc', text: 'Đậm' },
          { label: 'Cường độ umami', text: 'Bùng nổ' },
          { label: 'Độ cay', text: 'Cay nhẹ' },
          { label: 'Độ ngọt (mirin & bắp)', text: 'Cân bằng' },
        ],
        discussion: [
          {
            badge: 'Thực khách đã xác minh',
            meta: 'Ghé hôm qua • Chấm 5.0 ★',
            content:
              'Xác nhận 100% về bắp! Mình từng nghi ngờ chuyện cho bơ vào ramen vì nó hay bị tách và làm nước dùng ngấy, nhưng độ nhũ hoá ở đây đúng chuẩn đầu bếp. Mình còn gọi thêm salad dưa leo để làm mới vị giác giữa các lần húp — nước đi bắt buộc!',
            photo: {
              caption:
                'Elena đã thêm 1 ảnh: “Bát trống sau bữa ăn. Nước dùng sạch bóng.”',
            },
            replies: [
              {
                author: { name: 'Kenji Sato (Chủ quán Nami Nami)' },
                badge: 'Bếp trưởng',
                content:
                  'Cảm ơn Elena! Bọn mình đánh thêm một chút collagen gà nướng để giúp bơ Hokkaido quyện vào tare. Rất vui vì salad dưa leo giúp bạn đỡ ngấy!',
              },
            ],
          },
          {
            badge: 'Sành ramen',
            meta: 'Ghé ngày 20/10/2024 • Chấm 4.5 ★',
            content:
              'Sợi mì đúng là được nấu hoàn hảo tuyệt đối. Chỉ trừ chút điểm giá trị: 185.000₫ là hơi cao so với ramen ở Little Tokyo, nhưng với chất lượng thịt chashu Berkshire thì ăn mỗi tháng một lần là xứng đáng. Dầu ớt rayu ăn kèm là thứ không thể thiếu!',
          },
        ],
      },
    },
    'crispy-smashed-double-wagyu-burger': {
      neighborhood: 'Thảo Điền, Thủ Đức',
      cuisine: 'Ẩm thực Mỹ hiện đại',
      badge: 'Top 10 burger',
      quote:
        'Viền giòn ren trên miếng patty thật siêu phàm. Độ mặn chuẩn xác, mứt hành ngọt cân lại vân mỡ Wagyu béo ngậy.',
    },
    'pistachio-croissant-vanilla-bean-matcha': {
      neighborhood: 'Võ Văn Tần, Quận 3',
      cuisine: 'Bánh Viennoiserie',
      badge: 'Cao điểm buổi sáng',
      quote:
        'Nhân kem hạt dẻ cười đỉnh thật sự! 72 lớp gấp bơ mà không hề bị ỉu. Đến trước 9:30 sáng không là hết.',
      tags: ['Lớp vỏ giòn xốp', 'Matcha loại nghi lễ', 'Nghệ thuật bánh ngọt'],
    },
    'spicy-cumin-lamb-biang-biang-noodles': {
      neighborhood: 'Chợ Lớn, Quận 5',
      cuisine: 'Đường phố Thiểm Tây',
      badge: 'Cay cấp 3',
      quote:
        'Sợi mì bản to xé tay theo từng order. Vị tê cay mala và hạt thì là rang phủ kín từng milimét. Húp là mê.',
      tags: ['Tiêu Tứ Xuyên', 'Mì bản to', 'Ớt giòn'],
    },
    'truffle-ricotta-agnolotti': {
      neighborhood: 'Trần Quốc Thảo, Quận 3',
      cuisine: 'Ẩm thực Bắc Ý',
      badge: 'Bib Gourmand',
      quote:
        'Vỏ pasta mềm như gối, ngập nhân ricotta trâu đánh bông. Lớp bơ nâu hạt phỉ cân lại hương thơm nồng của nấm truffle mùa đông bào mỏng.',
      tags: ['Truffle tươi', 'Bơ nâu', 'Pasta tự làm'],
    },
    'ube-soft-serve-toasted-coconut': {
      neighborhood: 'Nguyễn Huệ, Quận 1',
      cuisine: 'Món ngọt Philippines',
      badge: 'Tráng miệng gây sốt',
      quote:
        'Khoai mỡ tím halaya xay thật tạo nên khác biệt. Mịn mượt, bùi béo, không quá ngọt. Vụn dừa nướng cho độ giòn quan trọng.',
      tags: ['Hảo ngọt', 'Halaya thật', 'Ốc quế than tre'],
    },
    'charred-octopus-with-romesco': {
      neighborhood: 'Thảo Điền, Thủ Đức',
      cuisine: 'Đồ nướng Địa Trung Hải',
      badge: 'Tapas miền biển',
      quote:
        'Than gỗ sồi ám khói làm caramel hoá lớp ngoài mà vẫn giữ thịt mềm tan. Sốt romesco ớt chuông nướng và hạt phỉ đúng là huyền thoại.',
      tags: ['Nướng củi', 'Sốt Romesco', 'Hải sản Tây Ban Nha'],
    },
    'pho-bo-tai-nam': {
      neighborhood: 'Pasteur, Quận 1',
      cuisine: 'Phở & món nước Việt',
      badge: 'Bữa sáng kinh điển',
      quote:
        'Nước dùng trong, thơm hồi quế, ngọt đúng kiểu ninh xương cả đêm. Thịt tái nhúng sống, chín hồng ngay trên bàn; chỉ cần thêm chút chanh và rau quế, không cần gì nữa.',
      tags: ['Nước dùng trong', 'Bò tái', 'Tô phở sáng'],
    },
    'com-tam-suon-nuong': {
      neighborhood: 'Nguyễn Đình Chiểu, Quận 3',
      cuisine: 'Cơm tấm Sài Gòn',
      badge: 'Ăn khuya',
      quote:
        'Sườn cây nướng than đến khi viền cháy cạnh, bóng mật. Hạt tấm tơi, mỡ hành rưới tay, nước mắm chua ngọt kéo mọi thứ lại với nhau.',
      tags: ['Nướng than', 'Mỡ hành', 'Mở khuya'],
    },
    'banh-mi-thit-nguoi': {
      neighborhood: 'Lê Thị Riêng, Quận 1',
      cuisine: 'Bánh mì Việt',
      badge: 'Dưới 30k',
      quote:
        'Vỏ bánh mỏng giòn rụm ngay miếng đầu, kẹp thịt nguội, pa-tê gan, đồ chua cà rốt củ cải, dưa leo và một nắm ngò. Bữa sáng chỉ 25.000₫.',
      tags: ['Vỏ giòn', 'Pa-tê nhà làm', 'Mua mang đi'],
    },
    'bun-bo-hue-dac-biet': {
      neighborhood: 'Lý Chính Thắng, Quận 3',
      cuisine: 'Ẩm thực miền Trung',
      badge: 'Cay cấp 2',
      quote:
        'Mùi sả lên trước, sau đó là vị cay âm ỉ của sa tế và cái nền đậm đà của mắm ruốc. Sợi bún to và bắp bò thái mỏng thấm trọn nước dùng.',
      tags: ['Sả', 'Sa tế', 'Mắm ruốc'],
    },
    'hu-tieu-nam-vang-gio-heo': {
      neighborhood: 'Nguyễn Trãi, Quận 5',
      cuisine: 'Hủ tiếu & mì người Hoa',
      badge: 'Đặc sản Chợ Lớn',
      quote:
        'Nước lèo xương heo trong veo, ngọt thanh, giò heo hầm mềm rục, thêm trứng cút và cả rổ hẹ, ngò. Muốn sợi dai lâu thì gọi nước lèo riêng.',
      tags: ['Nước lèo xương heo', 'Giò heo', 'Quán gia đình'],
    },
    'banh-xeo-tom-thit': {
      neighborhood: 'Trần Quang Khải, Quận 1',
      cuisine: 'Món ăn miền Tây',
      badge: 'Ăn chung',
      quote:
        'Vỏ bánh vàng nghệ, viền mỏng giòn rụm, gói tôm, thịt và giá. Cuốn với cải bẹ xanh và rau thơm, chấm nước mắm, rồi lặp lại.',
      tags: ['Viền giòn', 'Cuốn rau', 'Chấm nước mắm'],
    },
    'wood-fired-margherita': {
      neighborhood: 'Thảo Điền, Thủ Đức',
      cuisine: 'Pizza Napoli',
      badge: 'Đế ngon nhất',
      quote:
        'Viền bánh phồng, cháy đốm da báo mà bên trong vẫn mềm dai. Sốt cà chua tươi, mozzarella béo sữa và lá húng tây — 90 giây trong lò củi là xong.',
      tags: ['Lò củi', 'Viền da báo', 'Mozzarella tươi'],
    },
  },

  topFoodies: [],

  debates: [
    {
      tag: 'Tranh luận nóng',
      question:
        "Xếp hàng 2 tiếng để mua focaccia sourdough ở Baker's Bench có thật sự đáng không?",
    },
    {
      tag: 'Viên ngọc Chợ Lớn',
      question:
        'Những xe hủ tiếu đêm bị đánh giá thấp ở Chợ Lớn: 3 xe vượt cả lời đồn.',
    },
    {
      tag: 'Khoa học cocktail',
      question:
        'Cocktail lọc sữa (milk-washed): Trào lưu đã hết thời hay các quán đang xử lý độ chua khéo hơn?',
    },
  ],

  quickTags: [
    'Nước dùng siêu phàm',
    'Đáng tiền ($)',
    'Đáng xếp hàng',
    'Đậm / béo',
    'Nhất định gọi gyoza giòn',
  ],

  neighborhoods: [
    'Ven sông Sài Gòn',
    'Little Tokyo, Quận 1',
    'Chợ Lớn',
    'Thảo Điền',
  ],
};
