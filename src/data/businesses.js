// Entrepreneur ventures. cost = startup capital; base = daily gross margin at
// level 1 with perfect management; skills = weights of the owner's skills;
// vol = day-to-day swing (risk). Tuning notes live in balance.js -> business.

export const BUSINESS_TYPES = [
  { id: 'food_truck', name: '푸드트럭', icon: '🚚', cost: 18000, base: 150, skills: { cooking: 1, business: 0.6 }, vol: 0.35, desc: '적은 돈으로 시작하지만 고된 일. 맛있는 음식이 골목 끝까지 줄을 세웁니다.' },
  { id: 'clothing_brand', name: '의류 브랜드', icon: '👚', cost: 30000, base: 215, skills: { creativity: 1, business: 0.6 }, vol: 0.55, fame: true, desc: '품절되는 디자인 드롭. 당신의 인기가 곧 마케팅 예산입니다.' },
  { id: 'app_startup', name: '앱 스타트업', icon: '📱', cost: 40000, base: 250, skills: { coding: 1.2, business: 0.6 }, vol: 0.95, desc: '롤러코스터: 대부분의 달은 빠듯하지만, 몇 번은 인생을 바꿉니다.' },
  { id: 'property_mgmt', name: '부동산 관리', icon: '🏢', cost: 50000, base: 300, skills: { business: 1, finance: 0.8 }, vol: 0.2, perProperty: 70, desc: '꾸준한 수수료. 보유한 부동산마다 수입이 늘어납니다.' },
  { id: 'cafe_biz', name: '동네 카페', icon: '☕', cost: 65000, base: 390, skills: { business: 1, cooking: 0.5, charisma: 0.5 }, vol: 0.3, desc: '단골, 임대료, 종잇장 마진. 2호점을 내기 전까지는.' },
];
export const BUSINESS_BY_ID = Object.fromEntries(BUSINESS_TYPES.map((b) => [b.id, b]));

export const BUSINESS = {
  maxOwned: 3,
  maxLevel: 5,
  levelGrowth: 1.45, // profit multiplier per level
  upgradeCost: 1.0, // × startup cost × current level
  staffWage: 105, // per staff per day (× city salaryIndex)
  fixedCost: 0.22, // of base, per day, grows with level
  marketingCost: 650, // × level
  marketingRep: 11,
  workHours: 4,
  bankruptAt: 0.3, // closes when cash < -cost × this
  sellMultiple: 8, // months of average profit a buyer pays
};
