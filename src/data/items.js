// Things you can buy: outfits (clothing store), electronics, gifts.
// Outfit `look` overrides the clothing part of the character's appearance;
// `style` feeds interviews and popularity.

export const OUTFITS = [
  { id: 'starter', name: '평상복', icon: '👕', price: 0, style: 2, look: null, desc: '이 도시에 올 때 입고 온 옷.' },
  { id: 'thrift', name: '빈티지 믹스', icon: '🧢', price: 45, style: 3, look: { top: 'tee', topColor: '#e9c04c', bottom: 'jeans', bottomColor: '#27406b', shoes: 'sneakers', shoeColor: '#f4f4f2', accessory: 'cap', accColor: '#3f76d0' }, desc: '중고지만 태도는 일류.' },
  { id: 'athleisure', name: '애슬레저 세트', icon: '🏃', price: 95, style: 4, look: { top: 'tank', topColor: '#2f8f8f', bottom: 'joggers', bottomColor: '#1d1f24', shoes: 'sneakers', shoeColor: '#f4f4f2', accessory: 'headphones', accColor: '#e06a9a' }, desc: '헬스장에서 브런치까지 갈아입지 않고.' },
  { id: 'workwear', name: '튼튼한 작업복', icon: '🥾', price: 110, style: 4, look: { top: 'jacket', topColor: '#8a5a3c', bottom: 'jeans', bottomColor: '#3a4254', shoes: 'boots', shoeColor: '#8a5a3c', accessory: 'none' }, desc: '2연속 근무도 견디는 내구성.' },
  { id: 'summer', name: '여름 드레스', icon: '👗', price: 120, style: 5, look: { top: 'dress', topColor: '#e06a9a', bottom: 'skirt', bottomColor: '#e06a9a', shoes: 'sandals', shoeColor: '#d9c7a8', accessory: 'necklace' }, desc: '가볍고 화사하고 편안하게.' },
  { id: 'smart', name: '스마트 캐주얼', icon: '👔', price: 140, style: 5, look: { top: 'shirt', topColor: '#f4f4f2', bottom: 'slacks', bottomColor: '#3a4254', shoes: 'dress', shoeColor: '#8a5a3c', accessory: 'watch' }, desc: '거의 모든 자리에서 무난한 선택.' },
  { id: 'creative', name: '예술가 거리 룩', icon: '🎨', price: 210, style: 6, look: { top: 'sweater', topColor: '#a04fc0', bottom: 'skirt', bottomColor: '#1d1f24', shoes: 'boots', shoeColor: '#1d1f24', accessory: 'beanie', accColor: '#e9c04c' }, desc: '안 꾸민 듯 보이지만, 아닙니다.' },
  { id: 'street', name: '스트릿웨어 드롭', icon: '🧥', price: 260, style: 6, look: { top: 'hoodie', topColor: '#1d1f24', bottom: 'joggers', bottomColor: '#7a8494', shoes: 'sneakers', shoeColor: '#c53a3a', accessory: 'cap', accColor: '#c53a3a' }, desc: '한정 발매. 줄 서서 샀습니다.' },
  { id: 'suit', name: '면접 정장', icon: '🤵', price: 320, style: 7, look: { top: 'blazer', topColor: '#3a4254', bottom: 'slacks', bottomColor: '#3a4254', shoes: 'dress', shoeColor: '#1d1f24', accessory: 'none' }, desc: '당신이 말하기 전에 "뽑아 주세요"라고 말합니다.' },
  { id: 'designer', name: '디자이너 핏', icon: '🕶️', price: 1400, style: 9, look: { top: 'jacket', topColor: '#1d1f24', bottom: 'slacks', bottomColor: '#1d1f24', shoes: 'dress', shoeColor: '#1d1f24', accessory: 'sunglasses' }, desc: '조용한 럭셔리, 시끄러운 가격표.' },
  { id: 'tailored', name: '맞춤 파워 슈트', icon: '💼', price: 2600, style: 10, look: { top: 'blazer', topColor: '#27406b', bottom: 'slacks', bottomColor: '#27406b', shoes: 'dress', shoeColor: '#8a5a3c', accessory: 'watch', accentColor: '#e8c45a' }, desc: '코너 오피스를 위한 재단.' },
  { id: 'gala', name: '레드카펫 룩', icon: '✨', price: 5200, style: 12, look: { top: 'dress', topColor: '#b5343c', bottom: 'skirt', bottomColor: '#b5343c', shoes: 'dress', shoeColor: '#e8c45a', accessory: 'necklace' }, desc: '뉴스에 실릴 밤을 위하여.' },
];
export const OUTFIT_BY_ID = Object.fromEntries(OUTFITS.map((o) => [o.id, o]));

export const ELECTRONICS = [
  { id: 'laptop', name: '노트북', icon: '💻', price: 650, desc: '집 어떤 책상에서든 코딩 연습, 온라인 강의, 프리랜스 작업.' },
  { id: 'gaming_pc', name: '게이밍·스트리밍 PC', icon: '🖥️', price: 1900, desc: '노트북의 모든 것, 게다가 더 매끄러운 방송과 더 큰 재미.' },
  { id: 'phone_pro', name: '플래그십 폰', icon: '📱', price: 900, desc: '더 선명한 사진: 게시물 팔로워가 20% 더 늘어납니다.' },
  { id: 'camera', name: '미러리스 카메라', icon: '📷', price: 750, desc: '프로 같은 사진: 게시물 팔로워가 30% 더 늘어납니다.' },
  { id: 'headphones', name: '노이즈캔슬링 헤드폰', icon: '🎧', price: 180, desc: '통근과 공부 시간에 재미가 덜 닳습니다.' },
];
export const ELECTRONIC_BY_ID = Object.fromEntries(ELECTRONICS.map((e) => [e.id, e]));

export const GIFTS = [
  { id: 'flowers', name: '꽃다발', icon: '💐', price: 18, power: 1.0 },
  { id: 'chocolates', name: '초콜릿', icon: '🍫', price: 28, power: 1.3 },
  { id: 'book', name: '좋은 책', icon: '📚', price: 22, power: 1.2 },
  { id: 'tickets', name: '콘서트 티켓', icon: '🎟️', price: 120, power: 2.4 },
  { id: 'watch_gift', name: '각인 시계', icon: '⌚', price: 480, power: 4 },
];

const CLOTHING_KEYS = ['top', 'topColor', 'bottom', 'bottomColor', 'shoes', 'shoeColor', 'accessory', 'accColor', 'accentColor'];

/** True if the player owns any computer. */
export const hasComputer = (state) => !!(state.inventory.items.laptop || state.inventory.items.gaming_pc);

/** Put on an owned outfit: updates appearance + outfit style. */
export function wearOutfit(state, id) {
  const o = OUTFIT_BY_ID[id];
  const p = state.profile;
  if (!o) return false;
  if (!p.baseLook) {
    p.baseLook = {};
    for (const k of CLOTHING_KEYS) p.baseLook[k] = p.appearance[k];
  }
  const look = o.look || p.baseLook;
  for (const k of CLOTHING_KEYS) {
    if (look[k] !== undefined) p.appearance[k] = look[k];
    else if (k === 'accessory') p.appearance[k] = 'none';
    else if (k === 'accColor' || k === 'accentColor') delete p.appearance[k];
  }
  p.outfit = id;
  p.outfitStyle = o.style;
  return true;
}

// Street carts (parks, transit entrances). needs = instant need changes.
export const STREET_FOOD = [
  { id: 'hotdog', name: '핫도그', icon: '🌭', price: 4, needs: { hunger: 32, fun: 3 }, line: '머스터드, 양파, 완벽합니다.' },
  { id: 'pretzel', name: '소프트 프레첼', icon: '🥨', price: 3.5, needs: { hunger: 22 }, line: '따뜻하고 짭짤하고, 1분이면 사라집니다.' },
  { id: 'icecream', name: '아이스크림 콘', icon: '🍦', price: 4.5, needs: { hunger: 10, fun: 14 }, line: '먹는 속도보다 빨리 녹습니다.' },
  { id: 'lemonade', name: '생레모네이드', icon: '🍋', price: 3, needs: { fun: 6, energy: 5 }, line: '차갑고 새콤. 딱 좋습니다.' },
  { id: 'taco', name: '길거리 타코', icon: '🌮', price: 6, needs: { hunger: 40, fun: 5 }, line: '타코 세 개와 라임 한 조각.' },
];
