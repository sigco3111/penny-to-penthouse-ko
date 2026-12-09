// Starting archetypes. Each sets cash, debt, skills, a signature trait (free,
// on top of the two the player picks) and optional extras the sim understands:
//   followers, degrees[], items[], friends (number of starting acquaintances),
//   monthlyExtra {label, amount} (a recurring bill), look (appearance hints).

export const ARCHETYPES = [
  {
    id: 'dreamer', name: '시골 출신 몽상가', icon: '🌾', age: 22,
    backstory: '가방 하나를 싸고 부모님을 포옹한 뒤 편도 버스표를 샀습니다. 도시는 크고 시끄럽고, 당신이 열어 볼 문으로 가득합니다.',
    cash: 1500, debt: null, trait: 'ambitious',
    skills: { charisma: 2, cooking: 2, handiness: 2 },
    look: { top: 'shirt', bottom: 'jeans', shoes: 'boots' },
  },
  {
    id: 'citykid', name: '도시 토박이', icon: '🏙️', age: 21,
    backstory: '이 동네에서 태어나고 자랐습니다. 어떤 기차를 타야 하는지, 누구에게 전화해야 하는지 압니다. 월세는 아무도 기다려 주지 않죠.',
    cash: 900, debt: null, trait: 'social', friends: 3,
    skills: { charisma: 3, business: 1, creativity: 1 },
    look: { top: 'jacket', bottom: 'joggers', shoes: 'sneakers', accessory: 'cap' },
  },
  {
    id: 'heir', name: '부유한 상속자', icon: '💎', age: 23,
    backstory: '드디어 신탁 기금이 들어왔습니다. 가족은 당신이 그걸 불리길 기대하지만, 당신은 평생 일해 본 적이 없습니다.',
    cash: 60000, debt: null, trait: 'lazy',
    skills: { charisma: 1, finance: 1 },
    look: { top: 'blazer', bottom: 'slacks', shoes: 'dress', accessory: 'watch' },
  },
  {
    id: 'dropout', name: '대학 중퇴자', icon: '💻', age: 21,
    backstory: '컴퓨터공학 2년, 큰 아이디어 하나, 그리고 한 무더기의 대출. 강의는 너무 느렸습니다. 현실은 더 빠르길 바랄 뿐.',
    cash: 600, debt: { type: 'student', amount: 18000 }, trait: 'genius',
    skills: { coding: 3, business: 1 },
    look: { top: 'hoodie', bottom: 'jeans', shoes: 'sneakers', accessory: 'glasses' },
  },
  {
    id: 'hustler', name: '1세대 허슬러', icon: '🧾', age: 22,
    backstory: '부모님은 바다를 건너 하루 두 일을 뛰며 당신에게 기회를 만들어 주셨습니다. 모든 달러에는 할 일이 있고, 당신에게도 있습니다.',
    cash: 800, debt: null, trait: 'frugal',
    skills: { business: 2, finance: 2, cooking: 1 },
    look: { top: 'shirt', bottom: 'slacks', shoes: 'sneakers' },
  },
  {
    id: 'athlete', name: '은퇴 선수', icon: '🏅', age: 27,
    backstory: '인대 파열로 프로의 꿈은 일찍 끝났습니다. 약간의 저축과 조금 알려진 얼굴이 있지만, 스프레드시트가 뭔지는 전혀 모릅니다.',
    cash: 12000, debt: null, trait: 'charismatic', followers: 2500,
    skills: { fitness: 6, charisma: 2 },
    look: { body: 'athletic', top: 'tee', bottom: 'joggers', shoes: 'sneakers', height: 1.07 },
  },
  {
    id: 'artist', name: '미대 졸업생', icon: '🎨', age: 23,
    backstory: '순수미술 학위, 자랑스러운 포트폴리오, 그리고 보지 않으려는 대출 잔액. 창의력이 밥 벌이가 됨을 증명할 시간입니다.',
    cash: 700, debt: { type: 'student', amount: 32000 }, trait: 'creative', degrees: ['ba_arts'], followers: 300,
    skills: { creativity: 5, charisma: 1 },
    look: { top: 'sweater', bottom: 'skirt', shoes: 'boots', accessory: 'beanie', hair: 'bob' },
  },
  {
    id: 'military', name: '전역 군인', icon: '🎖️', age: 26,
    backstory: '4년의 복무가 규율, 아침 기상, 그리고 거의 모든 걸 고치는 법을 가르쳐 줬습니다. 다음 임무는 민간인 생활.',
    cash: 6000, debt: null, trait: 'fitness',
    skills: { fitness: 4, handiness: 3, business: 1 },
    look: { body: 'athletic', hair: 'buzz', top: 'tee', bottom: 'jeans', shoes: 'boots' },
  },
  {
    id: 'parent', name: '싱글 부모', icon: '🧸', age: 29,
    backstory: '당신이 하는 모든 일은 아이를 위해서입니다. 보육비는 비싸고 잠은 소문 속 이야기지만, 당신만큼 멀티태스킹하는 사람은 없습니다.',
    cash: 2200, debt: { type: 'personal', amount: 4000 }, trait: 'generous',
    monthlyExtra: { label: '보육비', amount: 450 },
    skills: { cooking: 4, charisma: 2, business: 1 },
    look: { top: 'sweater', bottom: 'jeans', shoes: 'sneakers', hair: 'ponytail' },
  },
  {
    id: 'streamer', name: '게이머 / 스트리머', icon: '🎮', age: 20,
    backstory: '800명의 팔로워가 새벽 2시에 당신의 플레이를 봅니다. 장비는 카드로 샀고, 꿈은 취미가 스스로 값을 치르는 것.',
    cash: 1100, debt: { type: 'card', amount: 1500 }, trait: 'nightowl', followers: 800, items: ['gaming_pc'],
    skills: { coding: 2, creativity: 3, charisma: 1 },
    look: { top: 'hoodie', bottom: 'shorts', shoes: 'sneakers', accessory: 'headphones' },
  },
];
export const ARCHETYPE_BY_ID = Object.fromEntries(ARCHETYPES.map((a) => [a.id, a]));

export const SKILLS = [
  { id: 'coding', name: '코딩', icon: '💻' },
  { id: 'business', name: '사업', icon: '💼' },
  { id: 'finance', name: '재무', icon: '📊' },
  { id: 'charisma', name: '카리스마', icon: '🗣️' },
  { id: 'fitness', name: '체력', icon: '💪' },
  { id: 'creativity', name: '창의력', icon: '🎨' },
  { id: 'cooking', name: '요리', icon: '🍳' },
  { id: 'handiness', name: '손재주', icon: '🔧' },
];
export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
