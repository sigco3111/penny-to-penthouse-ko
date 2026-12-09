// Dogs you can adopt at each city's pet rescue. Breeds are real dog breeds;
// the rescues themselves are fictional. `coat` tints the shared dog model,
// `scale` sizes it, `fee` is the adoption fee before the city's price index.

export const BREEDS = [
  { id: 'mixed', name: '믹스견', icon: '🐕', coat: '#c9a26b', scale: 0.95, fee: 60, desc: '조금씩 다 섞였고, 뼛속까지 충직합니다.' },
  { id: 'retriever', name: '골든 리트리버', icon: '🦮', coat: '#d9a95b', scale: 1.12, fee: 180, desc: '모든 사람에게 친근합니다. 정말 모두에게.' },
  { id: 'labrador', name: '블랙 래브라도', icon: '🐕', coat: '#2b2b2e', scale: 1.1, fee: 160, desc: '끝없는 에너지. 당신 팔이 뻗을 때까지 물어 옵니다.' },
  { id: 'beagle', name: '비글', icon: '🐶', coat: '#b07a45', scale: 0.84, fee: 120, desc: '코가 먼저, 당신은 그다음.' },
  { id: 'husky', name: '허스키', icon: '🐺', coat: '#c9ccd2', scale: 1.08, fee: 200, desc: '드라마틱하고 수다스럽고 아주 폭신합니다.' },
  { id: 'poodle', name: '푸들', icon: '🐩', coat: '#f4f1ea', scale: 0.8, fee: 220, desc: '영리하고 우아하고, 사실은 익살꾼.' },
  { id: 'shiba', name: '시바 이누', icon: '🐕', coat: '#d8843c', scale: 0.82, fee: 240, desc: '독립적인 영혼에 말린 꼬리.' },
  { id: 'terrier', name: '테리어', icon: '🐕', coat: '#8a5a34', scale: 0.74, fee: 100, desc: '작은 몸, 큰 성격, 더 큰 짖는 소리.' },
];
export const BREED_BY_ID = Object.fromEntries(BREEDS.map((b) => [b.id, b]));

export const DOG_NAMES = ['Biscuit', 'Mochi', 'Pepper', 'Scout', 'Luna', 'Rocky', 'Maple', 'Ziggy', 'Olive', 'Bruno', 'Nacho', 'Daisy', 'Koda', 'Pickles', 'Juniper', 'Waffles', 'Bean', 'Rosie', 'Tank', 'Clover'];

export const PET = {
  foodPerDay: 5, // dog food, charged every morning
  walkMinutes: 30, // game minutes of walking outside that count as "walked today"
  cuddleEvery: 60, // game minutes between cuddles that still lift your mood
  vet: 90, // check-up at the rescue clinic
  groom: 45,
  toys: 25,
  treat: 3,
};

/** Happiness label for the UI. */
export const petMood = (h) => (h >= 80 ? ['행복 최고', '🥰'] : h >= 60 ? ['행복해요', '😊'] : h >= 40 ? ['안절부절', '😐'] : h >= 20 ? ['슬퍼요', '😢'] : ['비참해요', '😭']);
