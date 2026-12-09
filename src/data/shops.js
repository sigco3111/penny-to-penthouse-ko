// Neighbourhood businesses that fill the ground floors of ordinary buildings:
// bars, clubs, pizza places, delis, pharmacies, barbers... Each one gets a
// fictional name, opening hours, a storefront look, an interior and a menu.
//
// menu item: { id, name, icon, price, minutes, needs:{need:delta}, line, special? }
//   special: 'haircut' | 'gift' | 'lottery' | 'books' | 'popularity'
// hours: [open, close] in hours; close may pass midnight (e.g. 26 = 2 AM)
// cat: map filter group ('food' | 'night' | 'shop' | 'service' | 'fun')

export const SHOP_TYPES = {
  pub: {
    label: '바', icon: '🍺', color: '#c27a2c', cat: 'night', hours: [16, 26], interior: 'pub', weight: 2.4,
    look: { front: 'shopfront', brand: '#3b2418', trim: '#e2b35a', awning: 'flat', extras: ['neonSign', 'bladeLogo'] },
    names: ['녹슨 못', '반달 주막', '취한 부엉이', '구리 여우', '벽돌과 통', '등불 방', '모퉁이 포켓', '라스트콜 살룬', '속 빈 참나무', '빨간 문 주점', '홉스 앤 홀러스', '올빼미'],
    menu: [
      { id: 'beer', name: '생맥주', icon: '🍺', price: 7, minutes: 30, needs: { fun: 8, social: 5 }, line: '차갑고 깔끔하고, 이제 바텐더가 당신 이름을 압니다.' },
      { id: 'cocktail', name: '하우스 칵테일', icon: '🍸', price: 14, minutes: 40, needs: { fun: 12, social: 7 }, line: '스모키한 무언가에 트위스트. 기분이 우아해집니다.' },
      { id: 'darts', name: '단골들과 다트 하기', icon: '🎯', price: 0, minutes: 30, needs: { fun: 10, social: 9 }, line: '과녁 정중앙! 단골들이 환호합니다. 대부분 비꼬는 걸로.' },
      { id: 'game', name: '대형 화면으로 경기 보기', icon: '📺', price: 6, minutes: 90, needs: { fun: 16, social: 8 }, line: '연장전! 바 전체가 일어섭니다.' },
    ],
  },
  club: {
    label: '나이트클럽', icon: '🪩', color: '#c43bd6', cat: 'night', hours: [21, 28], interior: 'club', weight: 1.5,
    look: { front: 'shopfront', brand: '#0f0b1a', trim: '#ff4fd8', awning: 'none', extras: ['neonStrip', 'velvetRope'] },
    names: ['펄스', '네온 가든', '애프터글로우', '베이스라인', '클럽 에코', '미드나이트 홀', '루멘', '벨벳 룸', '프리즘', '더 볼트'],
    menu: [
      { id: 'dance', name: '입장료 — 밤새 춤추기', icon: '💃', price: 25, minutes: 120, needs: { fun: 32, social: 16, energy: -18 }, line: '베이스가 가슴을 때립니다. 발이 포기할 때까지 춤춥니다.' },
      { id: 'drink', name: '바에서 한 잔', icon: '🍹', price: 16, minutes: 30, needs: { fun: 10, social: 6 }, line: '네온 칵테일. 좋은 의미로 야광봉 맛입니다.' },
      { id: 'vip', name: 'VIP 테이블과 보틀 서비스', icon: '🍾', price: 450, minutes: 180, needs: { fun: 45, social: 35, energy: -20 }, line: '불꽃, 부스, 그리고 당신을 찍는 사람들.', special: 'popularity' },
    ],
  },
  pizza: {
    label: '피자집', icon: '🍕', color: '#d9482b', cat: 'food', hours: [10, 25], interior: 'pizza', weight: 3,
    look: { front: 'shopfront', brand: '#b3261e', trim: '#f4efe4', awning: 'slant', extras: ['chalkboard'] },
    names: ['논나 로사 피자', '빅 슬라이스', '코너 슬라이스', '지노 앤 선스', '화덕 피자', '럭키 파이', '두 형제 슬라이스', '마마 루치아', '반죽 상자', '올드타운 피자'],
    menu: [
      { id: 'slice', name: '플레인 한 조각', icon: '🍕', price: 3.5, minutes: 10, needs: { hunger: 22 }, line: '반으로 접어 보도에서 먹습니다. 완벽합니다.' },
      { id: 'pepperoni', name: '페퍼로니 두 조각과 탄산음료', icon: '🥤', price: 9, minutes: 20, needs: { hunger: 40, fun: 4 }, line: '바삭한 가장자리, 종이 접시의 기름. 값어치 있습니다.' },
      { id: 'pie', name: '한 판 통째로 나누기', icon: '🍕', price: 24, minutes: 40, needs: { hunger: 60, social: 6, fun: 5 }, line: '옆 테이블과 나눠 먹었습니다. 새 친구가 생겼습니다.' },
    ],
  },
  deli: {
    label: '델리·잡화점', icon: '🥪', color: '#3f8f4a', cat: 'food', hours: [0, 24], interior: 'deli', weight: 2.4,
    look: { front: 'shopfront', brand: '#1f5f36', trim: '#ffd84a', awning: 'flat', extras: ['produce'] },
    names: ['럭키스타 델리', '코너 마트', '선라이즈 델리', '황금사과 마켓', '애비뉴 델리', '24시 보데가', '브라더스 델리', '업타운 그로서리', '해피데이 델리', '그린리프 마트'],
    menu: [
      { id: 'bec', name: '베이컨 에그 치즈 롤', icon: '🥪', price: 6.5, minutes: 10, needs: { hunger: 32, fun: 3 }, line: '소금, 후추, 케첩. 챔피언의 아침입니다.' },
      { id: 'coffee', name: '레귤러 커피', icon: '☕', price: 2, minutes: 5, needs: { energy: 12 }, line: '파란 종이컵에, 가볍고 달콤하게.' },
      { id: 'energy', name: '에너지 드링크', icon: '🥫', price: 4, minutes: 3, needs: { energy: 22, health: -1 }, line: '이제 색깔이 들립니다.' },
      { id: 'snacks', name: '과자와 탄산음료', icon: '🍟', price: 4, minutes: 5, needs: { hunger: 14, fun: 4 }, line: '바삭하고 톡 쏘고, 1분이면 끝.' },
      { id: 'lotto', name: '즉석 복권', icon: '🎟️', price: 2, minutes: 2, needs: { fun: 3 }, line: '', special: 'lottery' },
    ],
  },
  pharmacy: {
    label: '약국', icon: '💊', color: '#2f8fd6', cat: 'service', hours: [8, 22], interior: 'pharmacy', weight: 2,
    look: { front: 'shopfront', brand: '#1d5fa8', trim: '#ffffff', awning: 'none', extras: ['redCross'] },
    names: ['웰케어 약국', '메인스트리트 약국', '그린리프 약국', '시티케어 약국', '동네 약국', '코너 드러그', '헬스와이즈 약국'],
    menu: [
      { id: 'cold', name: '감기·독감약', icon: '💊', price: 12, minutes: 5, needs: { health: 12 }, line: '약사는 휴식과 수분을 권합니다. 주로 휴식을.' },
      { id: 'vitamins', name: '종합비타민', icon: '🧴', price: 18, minutes: 3, needs: { health: 6, energy: 4 }, line: '벌써 건강해진 기분. 플라시보겠지만, 그래도.' },
      { id: 'firstaid', name: '구급상자', icon: '🩹', price: 9, minutes: 3, needs: { health: 8 }, line: '모든 상황에 대비한 반창고.' },
      { id: 'flushot', name: '계절 독감 예방접종', icon: '💉', price: 0, minutes: 15, needs: { health: 10 }, line: '따끔 한 번. 보험 적용됩니다.' },
    ],
  },
  barber: {
    label: '이발소', icon: '💈', color: '#c53a3a', cat: 'service', hours: [9, 20], interior: 'barber', weight: 2.2,
    look: { front: 'shopfront', brand: '#1d2433', trim: '#e9e6df', awning: 'slant', extras: ['bladeLogo'] },
    names: ['페이드 팩토리', '샤프 라인', '클래식 컷', '신사의 의자', '클리퍼 킹스', '프레시 페이드', '메인스트리트 이발소', '면도날과 빗'],
    menu: [
      { id: 'cut', name: '커트 — 새 스타일 고르기', icon: '✂️', price: 28, minutes: 40, needs: { hygiene: 10, fun: 6 }, line: '아주 멋집니다. 이발사가 의자를 돌려 보여 줍니다.', special: 'haircut' },
      { id: 'shave', name: '핫타월 면도', icon: '🪒', price: 22, minutes: 30, needs: { hygiene: 14, fun: 8 }, line: '김 나는 수건, 스트레이트 면도날, 완전한 이완.' },
    ],
  },
  salon: {
    label: '네일·스파', icon: '💅', color: '#e06a9a', cat: 'service', hours: [10, 20], interior: 'salon', weight: 1.4,
    look: { front: 'shopfront', brand: '#f2c4d6', trim: '#7a2a4a', awning: 'slant', extras: ['planters'] },
    names: ['글로우 네일 스파', '폴리시 앤 코', '럭스 네일', '로터스 스파', '핑크 오키드 네일', '세레니티 데이 스파'],
    menu: [
      { id: 'mani', name: '매니큐어', icon: '💅', price: 30, minutes: 40, needs: { fun: 14, hygiene: 8 }, line: '새 색깔, 새 기분.' },
      { id: 'massage', name: '1시간 마사지', icon: '💆', price: 75, minutes: 60, needs: { energy: 24, fun: 18, health: 4 }, line: '일주일 동안 뭉친 것이 전부 풀립니다.' },
    ],
  },
  bookstore: {
    label: '서점', icon: '📚', color: '#7a5a3c', cat: 'shop', hours: [9, 21], interior: 'bookstore', weight: 1.4,
    look: { front: 'shopfront', brand: '#2e4a3f', trim: '#f2e2b0', awning: 'slant', extras: ['chalkboard', 'planters'] },
    names: ['귀 접힌 책방', '페이지 터너', '독서실', '잉크웰 북스', '두 번째 챕터', '종이등불 서점', '책등과 이야기'],
    menu: [
      { id: 'browse', name: '책장 둘러보기', icon: '📖', price: 0, minutes: 30, needs: { fun: 9 }, line: '여행 코너에서 30분을 잃었습니다.' },
      { id: 'novel', name: '베스트셀러 사서 구석에서 읽기', icon: '📕', price: 16, minutes: 60, needs: { fun: 18, energy: 4 }, line: '첫 페이지부터 빠져듭니다. 서서 다 읽었습니다.' },
      { id: 'skill', name: '커리어·스킬 책 보기', icon: '🧠', price: 0, minutes: 0, needs: {}, line: '', special: 'books' },
    ],
  },
  laundromat: {
    label: '빨래방', icon: '🧺', color: '#4fb3c8', cat: 'service', hours: [6, 23], interior: 'laundromat', weight: 1.6,
    look: { front: 'shopfront', brand: '#2f7d9a', trim: '#e8f6fb', awning: 'flat', extras: [] },
    names: ['스핀 시티 빨래방', '거품과 옷', '클린 머신', '버블 워시', '플러프 앤 폴드', '워시 월드'],
    menu: [
      { id: 'wash', name: '세탁과 건조 한 통', icon: '🧺', price: 8, minutes: 70, needs: { hygiene: 22, fun: 2 }, line: '따뜻하고 깨끗하고 봄 냄새. 양말 도둑도 없었습니다.' },
      { id: 'fold', name: '맡기는 세탁·개기', icon: '👕', price: 18, minutes: 10, needs: { hygiene: 22 }, line: '나중에 찾으러 오면 당신보다 훨씬 잘 개어 있습니다.' },
    ],
  },
  florist: {
    label: '꽃집', icon: '💐', color: '#e85c8a', cat: 'shop', hours: [8, 19], interior: 'florist', weight: 1,
    look: { front: 'shopfront', brand: '#4f7a3a', trim: '#fbe4ec', awning: 'slant', extras: ['planters', 'produce'] },
    names: ['꽃잎과 줄기', '블룸 룸', '들꽃 상회', '플라워 박스', '초록손 꽃집'],
    menu: [
      { id: 'bouquet', name: '꽃다발 (친구 선물)', icon: '💐', price: 28, minutes: 10, needs: { fun: 4 }, line: '크라프트지 포장. 특별한 사람에게 주세요.', special: 'gift' },
      { id: 'rose', name: '나를 위한 장미 한 송이', icon: '🌹', price: 5, minutes: 3, needs: { fun: 4 }, line: '안 될 이유가 있나요?' },
    ],
  },
  cinema: {
    label: '영화관', icon: '🎬', color: '#b5343c', cat: 'fun', hours: [11, 25], interior: 'cinema', weight: 1.1,
    look: { front: 'shopfront', brand: '#7a1420', trim: '#ffd84a', awning: 'flat', extras: ['neonStrip', 'bladeLogo'] },
    names: ['스타라이트 시네마', '마제스틱 극장', '릴 팰리스', '픽처 하우스', '애비뉴 시네마'],
    menu: [
      { id: 'movie', name: '영화 티켓', icon: '🎟️', price: 16, minutes: 130, needs: { fun: 34 }, line: '반전! 전혀 예상 못 했습니다.' },
      { id: 'combo', name: '영화 + 팝콘과 음료', icon: '🍿', price: 26, minutes: 130, needs: { fun: 38, hunger: 15 }, line: '버터 묻은 손, 큰 화면, 최고의 자리.' },
    ],
  },
  diner: {
    label: '다이너', icon: '🍳', color: '#e0a23c', cat: 'food', hours: [0, 24], interior: 'diner', weight: 1.6,
    look: { front: 'shopfront', brand: '#c0392b', trim: '#f4f1ea', awning: 'none', extras: ['neonSign'] },
    names: ['실버 스푼 다이너', '스타라이트 다이너', '9번 국도 다이너', '엄마의 부엌', '블루 플레이트 다이너', '서니 사이드 업'],
    menu: [
      { id: 'pancakes', name: '팬케이크 탑과 커피', icon: '🥞', price: 12, minutes: 30, needs: { hunger: 45, energy: 8 }, line: '커피 무한 리필. 웨이트리스가 당신을 "귀여운 분"이라 부릅니다.' },
      { id: 'burger', name: '버거, 감자튀김, 셰이크', icon: '🍔', price: 17, minutes: 35, needs: { hunger: 55, fun: 8 }, line: '클래식에는 이유가 있습니다.' },
      { id: 'pie', name: '파이 한 조각', icon: '🥧', price: 6, minutes: 15, needs: { hunger: 15, fun: 5 }, line: '따뜻한 체리, 아이스크림 곁들임.' },
    ],
  },
  firehouse: {
    label: '소방서', icon: '🚒', color: '#c41e1e', cat: 'service', hours: [0, 24], interior: 'firehouse', weight: 0,
    look: { front: 'firehouse', brand: '#8a1a1a', trim: '#e9e2d0', awning: 'none', extras: [] },
    names: ['47 펌프차대', '12 사다리대'],
    menu: [
      { id: 'tour', name: '소방관과 소방서 견학', icon: '🚒', price: 0, minutes: 30, needs: { fun: 14, social: 6 }, line: '소방차 운전석에 앉아 봅니다. 경적이 엄청나게 큽니다.' },
      { id: 'pole', name: '소방 폴 체험 (지도 하에)', icon: '🧯', price: 0, minutes: 10, needs: { fun: 10 }, line: '슝! 1초 만에 두 층 하강.' },
      { id: 'cookies', name: '대원들에게 쿠키 한 상자 선물', icon: '🍪', price: 12, minutes: 15, needs: { social: 12, fun: 4 }, line: '커피를 꼭 마시고 가라고 합니다. 좋은 사람들.' },
    ],
  },
  precinct: {
    label: '경찰서', icon: '🚓', color: '#2f5aa3', cat: 'service', hours: [0, 24], interior: 'precinct', weight: 0,
    look: { front: 'classic', brand: '#1f2a44', trim: '#dfe3e8', awning: 'none', extras: ['policeLamps'] },
    names: ['제12 지구대', '제41 지구대'],
    menu: [
      { id: 'lost', name: '분실물 신고', icon: '📋', price: 0, minutes: 15, needs: { social: 2 }, line: '접수 경찰이 메모합니다. 지난주에 당신 것과 꼭 닮은 지갑이 들어왔답니다.' },
      { id: 'meeting', name: '지역 안전 회의 참석', icon: '🤝', price: 0, minutes: 60, needs: { social: 12, fun: 2 }, line: '이웃, 경찰, 그리고 주차에 대한 수많은 의견.' },
      { id: 'ridealong', name: '동승 체험 프로그램 문의', icon: '🚓', price: 0, minutes: 10, needs: { fun: 5 }, line: '신청서와 공짜 스티커를 받았습니다.' },
    ],
  },
  autoshow: {
    label: '자동차 전시장', icon: '🚘', color: '#d84a4a', cat: 'shop', hours: [9, 20], interior: 'showroom', weight: 0.9,
    look: { front: 'showroom', brand: '#1d1f24', trim: '#f2f4f6', awning: 'none', extras: ['pennants', 'displayCar'] },
    names: ['반타 모터스', '케스트렐 오토 갤러리', '노르드빅 카즈', '소라 모터스', '브라이트라인 EV', '리지백 트럭', '모나크 럭셔리 모터스', '벨로 일렉트릭', '할든 모터'],
    menu: [
      { id: 'testdrive', name: '시승하기', icon: '🏎️', price: 0, minutes: 30, needs: { fun: 16 }, line: '코너를 돌자 영업사원이 손잡이를 꽉 잡습니다.' },
      { id: 'sitin', name: '신형 모델에 앉아 보기', icon: '💺', price: 0, minutes: 20, needs: { fun: 6 }, line: '새 차 냄새. 주인처럼 미러를 조정합니다.' },
      { id: 'buycar', name: '차 구매 상담하기', icon: '🔑', price: 0, minutes: 0, needs: {}, line: '', special: 'dealer' },
      { id: 'scooter', name: '스쿠터 사기 (G키로 탑승)', icon: '🛵', price: 2400, minutes: 20, needs: { fun: 14 }, line: '빠릿하고 경제적이고 주차도 쉽습니다. 밖에서 G를 눌러 타세요.', special: 'bike', bike: 'scooter' },
      { id: 'motorbike', name: '스포츠 바이크 사기 (G키로 탑승)', icon: '🏍️', price: 9800, minutes: 20, needs: { fun: 22 }, line: '으르렁거립니다. 당신은 미소 짓습니다. 밖에서 G를 눌러 타세요.', special: 'bike', bike: 'motorbike' },
    ],
  },
  library: {
    label: '공공도서관', icon: '🏛️', color: '#8a6a3a', cat: 'fun', hours: [9, 20], interior: 'library', weight: 0.4,
    look: { front: 'classic', brand: '#3a2f24', trim: '#e9e2d0', awning: 'none', extras: ['planters'] },
    names: ['리버사이드 공공도서관', '느티나무 거리 도서관', '그랜드홀 도서관', '하버 하이츠 도서관', '웨스트게이트 분관', '노스사이드 열람실'],
    menu: [
      { id: 'read', name: '조용한 열람실에서 독서', icon: '📖', price: 0, minutes: 60, needs: { fun: 10, energy: 2 }, line: '완전한 정적, 커다란 참나무 테이블, 좋은 책. 행복.' },
      { id: 'studycode', name: '프로그래밍 책 공부', icon: '💻', price: 0, minutes: 90, needs: { fun: -2, energy: -5 }, xp: { coding: 0.25 }, line: '알고리즘 두 챕터. 마침내 무언가 연결됐습니다.' },
      { id: 'studyfin', name: '돈과 투자 공부', icon: '📊', price: 0, minutes: 90, needs: { energy: -5 }, xp: { finance: 0.25 }, line: '복리가 마법처럼 보이기 시작합니다.' },
      { id: 'studybiz', name: '기업가 전기와 전략', icon: '💼', price: 0, minutes: 90, needs: { energy: -5, fun: 2 }, xp: { business: 0.25 }, line: '창업자의 사고방식 노트가 세 페이지.' },
      { id: 'card', name: '도서관 카드 만들기', icon: '🪪', price: 0, minutes: 5, needs: { fun: 2 }, line: '무료. 아마 이 도시 최고의 혜택.' },
    ],
  },
  artmuseum: {
    label: '미술관', icon: '🖼️', color: '#b5343c', cat: 'fun', hours: [10, 18], interior: 'gallery', weight: 0.45,
    look: { front: 'classic', brand: '#7a1f2b', trim: '#f2ece0', awning: 'none', extras: ['planters'] },
    names: ['메리디안 미술관', '할시온 갤러리', '모던 라이트 미술관', '캔버스 앤 스톤 미술관', '아우렐리아 컬렉션'],
    menu: [
      { id: 'visit', name: '입장: 갤러리 산책', icon: '🖼️', price: 25, minutes: 90, needs: { fun: 22 }, xp: { creativity: 0.15 }, line: '한 그림 앞에서 10분을 섰습니다. 오래 남을 겁니다.' },
      { id: 'tour', name: '큐레이터 가이드 투어', icon: '🎧', price: 35, minutes: 120, needs: { fun: 26, social: 8 }, xp: { creativity: 0.2 }, line: '액자마다 숨은 이야기. 미술을 보는 눈이 달라집니다.' },
      { id: 'print', name: '기념품점: 아트 프린트', icon: '🎁', price: 30, minutes: 10, needs: { fun: 4 }, special: 'gift', line: '통에 말아 담았습니다. 누군가에게 선물하세요.' },
    ],
  },
  historymuseum: {
    label: '자연사 박물관', icon: '🦕', color: '#4f7a3a', cat: 'fun', hours: [10, 18], interior: 'history', weight: 0.45,
    look: { front: 'classic', brand: '#2e4a3f', trim: '#ece4d2', awning: 'none', extras: ['planters'] },
    names: ['자연의 경이 박물관', '세월의 전당 박물관', '화석과 별 박물관', '땅과 하늘 박물관'],
    menu: [
      { id: 'visit', name: '입장: 공룡, 보석, 우주', icon: '🦕', price: 23, minutes: 120, needs: { fun: 24 }, line: '거대한 골격이 위협합니다. 아이들이 숨을 삼킵니다. 당신도.' },
      { id: 'planetarium', name: '플라네타리움 상영', icon: '🔭', price: 15, minutes: 45, needs: { fun: 16, energy: 3 }, line: '기대어 앉아 토성의 고리 사이를 날아갑니다.' },
      { id: 'plush', name: '기념품점: 공룡 인형', icon: '🧸', price: 18, minutes: 10, needs: { fun: 5 }, special: 'gift', line: '부드럽고 초록색이고 아주 껴안기 좋습니다.' },
    ],
  },
  arcade: {
    label: '오락실', icon: '🕹️', color: '#5a4fd0', cat: 'fun', hours: [12, 25], interior: 'arcade', weight: 1.1,
    look: { front: 'shopfront', brand: '#1a1240', trim: '#4fe0ff', awning: 'none', extras: ['neonStrip', 'screens'] },
    names: ['픽셀 팰리스', '코인옵 오락실', '레벨 업', '게임 오버 바', '조이스틱 정션'],
    menu: [
      { id: 'play', name: '토큰 한 바가지', icon: '🕹️', price: 10, minutes: 45, needs: { fun: 26, social: 4 }, line: '신기록. 당신의 이니셜이 점수판에 올랐습니다.' },
      { id: 'tournament', name: '금요일 토너먼트 참가', icon: '🏆', price: 20, minutes: 90, needs: { fun: 34, social: 14 }, line: '준결승에서 탈락했지만 친구를 사귀었습니다.' },
    ],
  },
  pho: {
    label: '베트남 식당', icon: '🍜', color: '#d9a35a', cat: 'food', hours: [10, 22], interior: 'eat_pho', weight: 1.3,
    look: { front: 'shopfront', brand: '#b3261e', trim: '#ffd84a', awning: 'slant', extras: ['bladeLogo', 'planters'] },
    names: ['사이공 쌀국수집', '리틀 하노이', '로터스 포', '포 99', '반미 코너', '메콩 키친'],
    menu: [
      { id: 'pho', name: '퍼 보 — 소고기 쌀국수', icon: '🍜', price: 13, minutes: 35, needs: { hunger: 50, energy: 6 }, line: '김 나는 육수, 허브, 라임, 스리라차 한 번. 완벽합니다.' },
      { id: 'banhmi', name: '반미 샌드위치', icon: '🥖', price: 8, minutes: 15, needs: { hunger: 32 }, line: '바삭한 바게트, 당근 피클, 칠리의 한 방.' },
      { id: 'cafe', name: '베트남 아이스 커피', icon: '☕', price: 5, minutes: 10, needs: { energy: 20 }, line: '진하고 달고 아주 차갑습니다.' },
      { id: 'rolls', name: '생춘권', icon: '🥢', price: 7, minutes: 15, needs: { hunger: 18, fun: 3 }, line: '라이스페이퍼, 새우, 땅콩 소스.' },
    ],
  },
  kbbq: {
    label: '한국식 바비큐', icon: '🥩', color: '#c53a3a', cat: 'food', hours: [11, 24], interior: 'eat_kbbq', weight: 1.2,
    look: { front: 'shopfront', brand: '#1d1f24', trim: '#e9c04c', awning: 'none', extras: ['neonSign', 'planters'] },
    names: ['서울 가든 BBQ', '강남 그릴', '한옥 집', 'K타운 숯불', '불고기 형제', '김치 앤 숯'],
    menu: [
      { id: 'bbq', name: '테이블 BBQ 세트, 눈앞에서 구워 줍니다', icon: '🥩', price: 48, minutes: 90, needs: { hunger: 65, social: 16, fun: 14 }, line: '지글지글 불고기, 가득한 밑반찬, 누군가 한 판 더 시킵니다.' },
      { id: 'bibim', name: '돌솥 비빔밥', icon: '🍚', price: 16, minutes: 30, needs: { hunger: 45 }, line: '바닥의 누룽지가 최고의 부분.' },
      { id: 'chicken', name: '한국식 치킨과 소주', icon: '🍗', price: 26, minutes: 60, needs: { hunger: 35, fun: 14, social: 10 }, line: '두 번 튀겨 끈적하고 맵습니다.' },
      { id: 'stew', name: '김치찌개', icon: '🍲', price: 14, minutes: 25, needs: { hunger: 40, health: 3 }, line: '부글부글, 새콤하고 몸이 녹습니다.' },
    ],
  },
  ramen: {
    label: '라멘 바', icon: '🍥', color: '#e07b39', cat: 'food', hours: [11, 26], interior: 'eat_ramen', weight: 1.1,
    look: { front: 'shopfront', brand: '#2a1e1a', trim: '#f2e2b0', awning: 'flat', extras: ['bladeLogo', 'chalkboard'] },
    names: ['이치방 라멘', '돈코츠 골목', '미드나이트 누들', '라멘 카제', '쇼유 거리'],
    menu: [
      { id: 'tonkotsu', name: '돈코츠 라멘', icon: '🍜', price: 16, minutes: 30, needs: { hunger: 55, energy: 5 }, line: '크리미한 돼지 육수, 반숙 계란. 후루룩 소리 내는 게 예의입니다.' },
      { id: 'gyoza', name: '군만두', icon: '🥟', price: 8, minutes: 15, needs: { hunger: 20 }, line: '바닥은 바삭, 속은 촉촉.' },
      { id: 'matcha', name: '아이스 말차 라테', icon: '🍵', price: 5, minutes: 10, needs: { energy: 10, fun: 3 }, line: '풀 향, 크리미, 아주 초록.' },
    ],
  },
  sushi: {
    label: '스시 바', icon: '🍣', color: '#e86a6a', cat: 'food', hours: [12, 23], interior: 'eat_sushi', weight: 1,
    look: { front: 'shopfront', brand: '#f2ece0', trim: '#1d1f24', awning: 'none', extras: ['planters'] },
    names: ['사쿠라 스시', '코이 스시 바', '오마카세 카이', '우미 스시', '토라 핸드롤'],
    menu: [
      { id: 'platter', name: '스시 플래터', icon: '🍣', price: 24, minutes: 35, needs: { hunger: 45, fun: 6 }, line: '연어, 참치, 방어, 스파이시 롤.' },
      { id: 'omakase', name: '카운터에서 셰프 오마카세', icon: '🎌', price: 95, minutes: 90, needs: { hunger: 55, fun: 25, social: 8 }, line: '14피스, 한 점마다 더 낫습니다. 셰프가 당신에게 고갯짓합니다.' },
      { id: 'miso', name: '미소된장국과 에다마메', icon: '🥢', price: 6, minutes: 10, needs: { hunger: 12, health: 2 }, line: '따뜻하고 짭짤.' },
    ],
  },
  dumplings: {
    label: '만두 전문점', icon: '🥟', color: '#b3261e', cat: 'food', hours: [10, 22], interior: 'eat_dumplings', weight: 1.2,
    look: { front: 'shopfront', brand: '#9a1b1b', trim: '#f2c230', awning: 'slant', extras: ['bladeLogo'] },
    names: ['골든 덤플링', '옥 정원', '럭키 드래곤 딤섬', '상하이 수프 만두', '홍등 누들', '대나무 찜기'],
    menu: [
      { id: 'xlb', name: '샤오롱바오', icon: '🥟', price: 11, minutes: 25, needs: { hunger: 35, fun: 4 }, line: '베어 물고, 국물 마시고, 혀 데이고, 반복.' },
      { id: 'dimsum', name: '트롤리 딤섬 브런치', icon: '🫖', price: 28, minutes: 70, needs: { hunger: 55, social: 12, fun: 8 }, line: '차슈바오, 새우 딤섬, 끝없는 차.' },
      { id: 'duck', name: '테이블용 베이징 덕', icon: '🦆', price: 38, minutes: 60, needs: { hunger: 60, social: 10 }, line: '바삭한 껍질, 얇은 전병, 해선장.' },
      { id: 'soup', name: '호산탕', icon: '🍲', price: 7, minutes: 15, needs: { hunger: 20 }, line: '후추 향 가득, 위로가 됩니다.' },
    ],
  },
  taqueria: {
    label: '타코 가게', icon: '🌮', color: '#f2a03c', cat: 'food', hours: [10, 25], interior: 'eat_taqueria', weight: 1.4,
    look: { front: 'shopfront', brand: '#2f8f6a', trim: '#f2c230', awning: 'slant', extras: ['chalkboard', 'stringLights'] },
    names: ['타케리아 엘 솔', '타코스 라 에스키나', '카사 아술', '알 파스토르 킹', '라 루피타', '부리토 반'],
    menu: [
      { id: 'tacos', name: '알 파스토르 타코 세 개', icon: '🌮', price: 10, minutes: 15, needs: { hunger: 38, fun: 5 }, line: '파인애플, 고수, 양파, 라임 한 번.' },
      { id: 'burrito', name: '점보 부리토', icon: '🌯', price: 12, minutes: 20, needs: { hunger: 55 }, line: '저녁은 필요 없을 겁니다.' },
      { id: 'horchata', name: '오르차타', icon: '🥛', price: 4, minutes: 5, needs: { fun: 3, energy: 4 }, line: '시나몬 쌀 음료, 달고 차갑습니다.' },
      { id: 'marg', name: '온더락 마가리타', icon: '🍹', price: 12, minutes: 30, needs: { fun: 12, social: 6 }, line: '소금 테두리, 라임, 잔 속의 햇살.' },
    ],
  },
  thai: {
    label: '태국 식당', icon: '🍛', color: '#e9a33a', cat: 'food', hours: [11, 22], interior: 'eat_thai', weight: 1.1,
    look: { front: 'shopfront', brand: '#5a2a7a', trim: '#f2c230', awning: 'flat', extras: ['planters'] },
    names: ['방콕 스트리트', '타이 오키드', '레몬그래스 키친', '시암 스파이스', '바질 앤 라임'],
    menu: [
      { id: 'padthai', name: '팟타이', icon: '🍜', price: 14, minutes: 25, needs: { hunger: 48 }, line: '타마린드, 땅콩, 라임 한 조각.' },
      { id: 'curry', name: '그린 커리와 재스민 라이스', icon: '🍛', price: 15, minutes: 25, needs: { hunger: 50, health: 2 }, line: '코코넛 향 가득, 제대로 맵습니다.' },
      { id: 'tea', name: '타이 아이스티', icon: '🧋', price: 5, minutes: 5, needs: { energy: 10, fun: 3 }, line: '선명한 주황, 아주 달콤.' },
    ],
  },
  indian: {
    label: '인도 식당', icon: '🥘', color: '#c45a2a', cat: 'food', hours: [11, 23], interior: 'eat_indian', weight: 1.1,
    look: { front: 'shopfront', brand: '#7a1f3a', trim: '#f2c230', awning: 'slant', extras: ['bladeLogo', 'planters'] },
    names: ['타지 스파이스', '커리 리프', '봄베이 익스프레스', '마살라 하우스', '사프란 테이블'],
    menu: [
      { id: 'butter', name: '버터 치킨과 갈릭 난', icon: '🍛', price: 17, minutes: 35, needs: { hunger: 55, fun: 4 }, line: '진하고 크리미하고, 난은 아직 오븐 자국이 선명합니다.' },
      { id: 'samosa', name: '사모사와 처트니', icon: '🥟', price: 7, minutes: 10, needs: { hunger: 22 }, line: '바삭한 페이스트리, 향신료 감자.' },
      { id: 'lassi', name: '망고 라시', icon: '🥭', price: 5, minutes: 5, needs: { energy: 6, fun: 4 }, line: '걸쭉하고 차갑고 열대의 맛.' },
    ],
  },
  halal: {
    label: '할랄·팔라펠', icon: '🥙', color: '#3f8f4a', cat: 'food', hours: [9, 27], interior: 'eat_halal', weight: 1.2,
    look: { front: 'shopfront', brand: '#1f5f36', trim: '#f4f1ea', awning: 'flat', extras: ['chalkboard'] },
    names: ['팔라펠 팰리스', '할랄 브로스', '지중해 그릴', '샤와르마 스팟', '시더 앤 올리브'],
    menu: [
      { id: 'platter', name: '치킨 오버 라이스 + 화이트 소스', icon: '🍚', price: 10, minutes: 15, needs: { hunger: 50 }, line: '심야의 클래식. 화이트 소스 듬뿍, 핫소스 살짝.' },
      { id: 'falafel', name: '팔라펠 랩', icon: '🥙', price: 8, minutes: 10, needs: { hunger: 35, health: 2 }, line: '바삭하고 허브 가득, 타히니가 손목으로 흐릅니다.' },
      { id: 'tea', name: '생민트 차', icon: '🍵', price: 3, minutes: 5, needs: { energy: 4, fun: 2 }, line: '달콤하고 향긋.' },
    ],
  },
  boba: {
    label: '버블티', icon: '🧋', color: '#c98b6a', cat: 'food', hours: [11, 23], interior: 'eat_boba', weight: 1.3,
    look: { front: 'shopfront', brand: '#f2c4d6', trim: '#5a3a2a', awning: 'none', extras: ['planters', 'screens'] },
    names: ['보바 블리스', '타피오카 타임', '펄 티 하우스', '문 티', '십 앤 팝'],
    menu: [
      { id: 'brown', name: '흑설탕 밀크티 + 버블', icon: '🧋', price: 6.5, minutes: 10, needs: { energy: 8, fun: 6 }, line: '시럽 호랑이 줄무늬, 쫄깃한 펄.' },
      { id: 'taro', name: '타로 스무디', icon: '🥤', price: 7, minutes: 10, needs: { fun: 6, hunger: 8 }, line: '보라색, 크리미, 고소.' },
      { id: 'fruit', name: '패션후르츠 녹차', icon: '🍹', price: 6, minutes: 10, needs: { energy: 6, fun: 4 }, line: '새콤, 신선, 톡톡 터지는 보바 토핑.' },
    ],
  },
  icecream: {
    label: '아이스크림', icon: '🍦', color: '#f2a6c4', cat: 'food', hours: [11, 23], interior: 'eat_icecream', weight: 1,
    look: { front: 'shopfront', brand: '#f6d6e4', trim: '#c53a6a', awning: 'slant', extras: ['patio'] },
    names: ['스쿱스', '스위트 스월', '폴라 팔러', '젤라토 벨라', '스프링클스 앤 코'],
    menu: [
      { id: 'cone', name: '와플콘 두 스쿱', icon: '🍦', price: 6, minutes: 10, needs: { fun: 10, hunger: 8 }, line: '피스타치오와 솔티드 카라멜.' },
      { id: 'sundae', name: '핫 퍼지 선데', icon: '🍨', price: 9, minutes: 15, needs: { fun: 14, hunger: 12 }, line: '휘핑크림, 체리 토핑.' },
    ],
  },
  winebar: {
    label: '와인 바', icon: '🍷', color: '#7a1f3a', cat: 'night', hours: [17, 25], interior: 'eat_wine', weight: 0.9,
    look: { front: 'shopfront', brand: '#3a1420', trim: '#d8b25a', awning: 'flat', extras: ['planters', 'stringLights'] },
    names: ['비노 비노', '코르크 룸', '배럴 앤 바인', '르 쁘띠 베르', '디캔터'],
    menu: [
      { id: 'glass', name: '레드 한 잔', icon: '🍷', price: 14, minutes: 40, needs: { fun: 10, social: 6 }, line: '돌리고, 맡고, "가죽 향"이 뭔지 아는 척합니다.' },
      { id: 'board', name: '치즈·샤퀴테리 보드', icon: '🧀', price: 24, minutes: 45, needs: { hunger: 30, social: 8, fun: 6 }, line: '무화과 잼, 치즈 세 종, 바삭한 바게트.' },
    ],
  },
  bikeshop: {
    label: '자전거 가게', icon: '🚲', color: '#18a999', cat: 'shop', hours: [9, 20], interior: 'bikeshop', weight: 1.1,
    look: { front: 'shopfront', brand: '#14615a', trim: '#f2f2ee', awning: 'flat', extras: ['bikeRack', 'planters'] },
    names: ['스포크 앤 체인', '두 바퀴 사이클', '프리휠 바이크', '페달 푸셔', '크랭크 사이클', '어반 기어 바이크'],
    menu: [
      { id: 'cruiser', name: '시티 크루저 (소유 가능, G키로 탑승)', icon: '🚲', price: 320, minutes: 15, needs: { fun: 10 }, line: '편한 안장, 바구니와 벨. 밖에서 G를 눌러 타세요.', special: 'bike', bike: 'cruiser' },
      { id: 'road', name: '로드 바이크 (더 빠름)', icon: '🚴', price: 780, minutes: 15, needs: { fun: 12 }, line: '가볍고 빠르고 내리막은 조금 무섭습니다. 밖에서 G를 눌러 타세요.', special: 'bike', bike: 'road' },
      { id: 'ebike', name: '전기자전거 (가장 빠름, 땀 안 남)', icon: '⚡', price: 1900, minutes: 15, needs: { fun: 14 }, line: '페달을 밟을 때마다 조용한 추진. 밖에서 G를 눌러 타세요.', special: 'bike', bike: 'ebike' },
      { id: 'skateboard', name: '스케이트보드 (G 탑승, Space 올리)', icon: '🛹', price: 120, minutes: 10, needs: { fun: 10 }, line: '새 그립 테이프, 매끄러운 베어링. 밖에서 G를 눌러 타세요.', special: 'bike', bike: 'skateboard' },
      { id: 'tuneup', name: '정비 + 기다리는 동안 커피', icon: '🔧', price: 35, minutes: 30, needs: { fun: 5 }, line: '기어가 새 것처럼 돌아갑니다.' },
    ],
  },
  bakery: {
    label: '베이커리', icon: '🥐', color: '#d9a35a', cat: 'food', hours: [6, 19], interior: 'bakery', weight: 1.5,
    look: { front: 'shopfront', brand: '#f1e3c8', trim: '#7a4a2a', awning: 'slant', extras: ['patio', 'chalkboard'] },
    names: ['골든 크러스트 베이커리', '라이즈 앤 샤인', '밀가루 파워', '스위트 크럼', '롤링 핀', '버터 앤 블룸'],
    menu: [
      { id: 'croissant', name: '크루아상과 커피', icon: '🥐', price: 7, minutes: 15, needs: { hunger: 20, energy: 10 }, line: '바삭하고 버터 향 가득, 아직 따뜻합니다.' },
      { id: 'bagel', name: '에브리싱 베이글 + 크림치즈', icon: '🥯', price: 5, minutes: 10, needs: { hunger: 26 }, line: '토스트해서. 물론이죠.' },
      { id: 'cake', name: '케이크 한 판 (선물)', icon: '🎂', price: 36, minutes: 10, needs: { fun: 4 }, line: '리본 달린 상자. 누군가가 분명 좋아할 겁니다.', special: 'gift' },
    ],
  },
};

export const SHOP_IDS = Object.keys(SHOP_TYPES);

export const SHOP_CATS = [
  ['key', '⭐ 주요 장소'],
  ['food', '🍽️ 음식'],
  ['night', '🌙 밤놀이'],
  ['shop', '🛍️ 쇼핑'],
  ['service', '💈 서비스'],
  ['fun', '🎬 놀거리'],
];

/** Is a business open at this hour (0..24, fractional)? */
export function shopOpen(type, hour) {
  const t = SHOP_TYPES[type];
  if (!t) return true;
  const [o, c] = t.hours;
  if (c - o >= 24) return true;
  return c > 24 ? hour >= o || hour < c - 24 : hour >= o && hour < c;
}

/** "opens 9 AM" style text. */
export function opensAt(type) {
  const o = SHOP_TYPES[type].hours[0] % 24;
  return o === 0 ? '자정' : o < 12 ? `오전 ${o}시` : o === 12 ? '정오' : `오후 ${o - 12}시`;
}

/** Which kinds of business suit a district style (weights multiply). */
export const STYLE_MIX = {
  skyscraper: { deli: 1.6, pharmacy: 1.4, pub: 1, club: 0.8, diner: 1.2, artmuseum: 2.2, historymuseum: 2, autoshow: 0.7 },
  midrise: { autoshow: 1.6, library: 1.3, pizza: 1.3, pub: 1.2, laundromat: 1.2, dumplings: 1.4, kbbq: 1.4, taqueria: 1.3, halal: 1.3 },
  brownstone: { library: 1.6, artmuseum: 1.3, bakery: 1.6, bookstore: 1.6, florist: 1.5, pub: 1.2, pizza: 1.2, pho: 1.4, ramen: 1.3, winebar: 1.5 },
  warehouse: { autoshow: 2.2, club: 2.5, pub: 1.6, arcade: 1.8, pizza: 1 },
  beach: { pub: 1.6, club: 1.4, salon: 1.4, diner: 1.2 },
  campus: { library: 2.2, historymuseum: 1.2, pizza: 1.6, bookstore: 1.8, arcade: 1.3, cinema: 1.4 },
  houses: { library: 1.2, autoshow: 1.2, deli: 1.2, laundromat: 1.4, barber: 1.4, bikeshop: 1.5 },
};
