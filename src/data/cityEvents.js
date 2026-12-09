// Recurring city happenings. Every city runs the same calendar at its own
// parks and plazas (chosen per city in world/CityEvents.js).
//   days   weekdays it runs (0 = Monday … 6 = Sunday)
//   week1  true = only in the first week of each month
//   hours  [start, end)
//   venue  park | plaza        set  market | stage | arch | festival
//   crowd  people gathered     dance true = the crowd dances
// Activities: price · minutes · needs (total change) · xp · meals (groceries)
//   followers · furniture (id put in storage)

export const CITY_EVENTS = [
  {
    id: 'farmers', name: '파머스 마켓', icon: '🥕', days: [5], hours: [8, 14], venue: 'park', set: 'market', crowd: 34,
    blurb: '지역 농부들, 갓 구운 빵, 그리고 지나칠 정도로 많은 종류의 꿀.',
    tents: ['#2f7d3a', '#e9c04c', '#c46a3a', '#f4f1ea', '#5a8fd0'],
    activities: [
      { id: 'produce', label: '신선한 농산물 사기 (8인분)', icon: '🧺', price: 16, minutes: 20, meals: 8, needs: { fun: 4 } },
      { id: 'samples', label: '돌아다니며 시식하기', icon: '🍯', minutes: 40, needs: { hunger: 14, fun: 10, social: 6 } },
      { id: 'farmers', label: '농부들과 요리 이야기 나누기', icon: '👩‍🌾', minutes: 45, needs: { social: 12 }, xp: { cooking: 0.3 } },
    ],
  },
  {
    id: 'nightmarket', name: '야시장', icon: '🏮', days: [3], hours: [18, 23.5], venue: 'plaza', set: 'market', crowd: 40,
    blurb: '등불, 지글지글 웍, 그리고 전부 수제.',
    tents: ['#b5343c', '#e9c04c', '#2f2f3a', '#c86bff', '#2f6e78'],
    lanterns: true,
    activities: [
      { id: 'foodcrawl', label: '길거리 음식 투어', icon: '🥟', price: 14, minutes: 60, needs: { hunger: 55, fun: 16, social: 8 } },
      { id: 'crafts', label: '수제 공예품 구경하기', icon: '🧶', minutes: 40, needs: { fun: 12, social: 5 }, xp: { creativity: 0.15 } },
      { id: 'lantern', label: '집에 둘 종이 등불 사기', icon: '🏮', price: 30, minutes: 10, needs: { fun: 4 }, furniture: 'lamp_table' },
    ],
  },
  {
    id: 'concert', name: '공원 라이브 공연', icon: '🎸', days: [4], hours: [19, 23], venue: 'park', set: 'stage', crowd: 60, dance: true,
    blurb: '무료 야외 콘서트. 친구도, 담요도 챙기세요.',
    activities: [
      { id: 'watch', label: '공연 관람하기', icon: '🎶', minutes: 90, needs: { fun: 34, social: 14 } },
      { id: 'dance', label: '맨 앞에서 춤추기', icon: '💃', minutes: 60, needs: { fun: 40, social: 18, energy: -14, hygiene: -10 }, xp: { fitness: 0.15 } },
      { id: 'merch', label: '밴드 굿즈 사고 SNS에 올리기', icon: '👕', price: 30, minutes: 10, needs: { fun: 8 }, followers: 60 },
    ],
  },
  {
    id: 'artfair', name: '아트 페어', icon: '🎨', days: [5, 6], week1: true, hours: [10, 18], venue: 'plaza', set: 'market', crowd: 30,
    blurb: '도시 전역에서 온 화가, 도예가, 사진가들.',
    tents: ['#f4f1ea', '#e8e4dc', '#d9c7a8', '#c9d4dc'],
    easels: true,
    activities: [
      { id: 'browse', label: '작품 구경하기', icon: '🖼️', minutes: 45, needs: { fun: 14 }, xp: { creativity: 0.3 } },
      { id: 'print', label: '집에 걸 액자 프린트 사기', icon: '🖼️', price: 80, minutes: 15, needs: { fun: 8 }, furniture: 'painting_s' },
      { id: 'sketch', label: '열린 스케치 모임 참여하기', icon: '✏️', minutes: 60, needs: { fun: 10, social: 10 }, xp: { creativity: 0.5 } },
    ],
  },
  {
    id: 'funrun', name: '일요일 펀런', icon: '🏃', days: [6], hours: [7, 10.5], venue: 'park', set: 'arch', crowd: 26,
    blurb: '친선 5K 달리기. 완주자 전원 메달.',
    activities: [
      { id: 'run', label: '5K 달리기', icon: '🏅', minutes: 50, needs: { energy: -24, hygiene: -30, fun: 14, health: 8 }, xp: { fitness: 0.7 }, followers: 25 },
      { id: 'cheer', label: '주자들 응원하기', icon: '📣', minutes: 30, needs: { fun: 10, social: 10 } },
    ],
  },
  {
    id: 'festival', name: '거리 축제', icon: '🎪', days: [6], hours: [12, 21], venue: 'plaza', set: 'festival', crowd: 55, dance: true,
    blurb: '음악, 푸드트럭, 페이스 페인팅, 그리고 동네 전체가 함께.',
    tents: ['#e84a4a', '#f2b33d', '#3f76d0', '#2f8f4a', '#a04fc0'],
    activities: [
      { id: 'join', label: '축제 참여하기', icon: '🎉', price: 18, minutes: 120, needs: { fun: 42, social: 26, hunger: 30 } },
      { id: 'games', label: '축제 게임 하기', icon: '🎯', price: 8, minutes: 30, needs: { fun: 18 } },
      { id: 'volunteer', label: '노점에서 자원봉사하기', icon: '🙋', minutes: 120, needs: { social: 24, fun: 8, energy: -10 }, xp: { charisma: 0.35, business: 0.15 } },
    ],
  },
];
export const CITY_EVENT_BY_ID = Object.fromEntries(CITY_EVENTS.map((e) => [e.id, e]));

/** Is event e running on absolute day d at hour h? (h = null: any time that day) */
export function eventOn(e, day, hour = null) {
  if (!e.days.includes(day % 7)) return false;
  if (e.week1 && (day % 28) >= 7) return false;
  return hour == null || (hour >= e.hours[0] && hour < e.hours[1]);
}
