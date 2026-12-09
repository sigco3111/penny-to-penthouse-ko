// Housing ladder. Rent and price are base values (× city rentIndex/homePriceIndex
// × district rentMul). `size` is the interior footprint in grid cells (1 cell = 1 m),
// `floors` the number of storeys build mode may use, `comfort` scales how well
// needs recover at home before furniture is counted.

export const HOME_TYPES = [
  { id: 'couch', name: '친구 집 소파', icon: '🛋️', tier: 0, rent: 260, price: 0, size: [5, 4], floors: 1, comfort: 0.7, rentOnly: true, desc: '공용 거실의 울퉁불퉁한 소파. 그래도 지붕은 있습니다.' },
  { id: 'room', name: '월세 방', icon: '🚪', tier: 1, rent: 720, price: 0, size: [5, 5], floors: 1, comfort: 0.85, rentOnly: true, desc: '셰어하우스의 작은 방 하나. 거의 당신 것입니다.' },
  { id: 'studio', name: '스튜디오', icon: '🏢', tier: 2, rent: 1180, price: 185000, size: [7, 6], floors: 1, comfort: 1.0, desc: '주방, 침대, 소파가 전부 팔 닿는 거리에.' },
  { id: 'apartment', name: '원룸 아파트', icon: '🏬', tier: 3, rent: 1750, price: 295000, size: [9, 8], floors: 1, comfort: 1.1, desc: '진짜 침실 문이 있습니다. 손님과 책상을 둘 자리도.' },
  { id: 'condo', name: '콘도', icon: '🏙️', tier: 4, rent: 2550, price: 420000, size: [11, 9], floors: 1, comfort: 1.2, desc: '전망과 도어맨이 있는 모던한 투베드룸.' },
  { id: 'townhouse', name: '타운하우스', icon: '🏘️', tier: 5, rent: 3300, price: 575000, size: [9, 10], floors: 2, comfort: 1.25, desc: '두 층, 현관 계단, 인사하는 이웃들.' },
  { id: 'house', name: '단독주택', icon: '🏡', tier: 6, rent: 4100, price: 740000, size: [13, 11], floors: 2, comfort: 1.3, desc: '통째로 한 채. 원하는 삶을 그대로 지을 공간.' },
  { id: 'penthouse', name: '럭셔리 펜트하우스', icon: '🌇', tier: 7, rent: 11500, price: 2150000, size: [16, 13], floors: 2, comfort: 1.5, desc: '꼭대기 층. 도시가 당신의 배경화면입니다.' },
];
export const HOME_BY_ID = Object.fromEntries(HOME_TYPES.map((h) => [h.id, h]));

/** Monthly rent of a home type in a district of a city. */
export function rentFor(typeId, city, district) {
  const t = HOME_BY_ID[typeId];
  return Math.round((t.rent * city.rentIndex * (district?.rentMul || 1)) / 10) * 10;
}
/** Purchase price of a home type in a district of a city. */
export function priceFor(typeId, city, district) {
  const t = HOME_BY_ID[typeId];
  return Math.round((t.price * (city.homePriceIndex || city.rentIndex) * (0.6 + 0.4 * (district?.rentMul || 1))) / 1000) * 1000;
}
