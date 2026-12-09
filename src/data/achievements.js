// Achievements. Each has a check(sim) that is evaluated daily and after key
// events; once true it unlocks for good (state.achievements[id] = day).
import { relLevel } from '../sim/Relationships.js';
import { CAREER_BY_ID } from '../data/careers.js';

const friends = (st, lvl) => Object.values(st.relationships).filter((r) => relLevel(r.score) >= lvl).length;
const nw = (sim) => sim.finance.netWorth();

export const ACHIEVEMENTS = [
  { id: 'first_paycheck', name: '첫 월급', icon: '💸', desc: '첫 월급을 받으세요.', check: (sim) => (sim.state.stats.paychecks || 0) >= 1 },
  { id: 'first_friend', name: '첫 친구', icon: '😊', desc: '아는 사람을 친구로 만드세요.', check: (sim) => friends(sim.state, 2) >= 1 },
  { id: 'promoted', name: '승승장구', icon: '📈', desc: '첫 승진을 하세요.', check: (sim) => sim.state.stats.promotions >= 1 },
  { id: 'ten_k', name: '첫 $10K', icon: '🪙', desc: '순자산 $10,000을 달성하세요.', check: (sim) => nw(sim) >= 10000 },
  { id: 'emergency_fund', name: '비상금', icon: '🛟', desc: '3개월 치 고정비를 저축하세요.', check: (sim) => sim.state.money.savings >= 3 * sim.finance.monthlyBills().reduce((s, b) => s + b.amount, 0) },
  { id: 'debt_free', name: '무(無)빚', icon: '🕊️', desc: '빚진 적이 있다가 모든 대출과 카드값을 갚으세요.', check: (sim) => sim.state.flags.hadDebt && sim.finance.breakdown().debt < 1 },
  { id: 'investor', name: '투자자', icon: '📊', desc: '시장에 $10,000을 투자하세요.', check: (sim) => (sim.state.stats.invested || 0) >= 10000 },
  { id: 'diversified', name: '분산 투자', icon: '🧺', desc: '5가지 투자를 동시에 보유하세요.', check: (sim) => Object.keys(sim.state.portfolio.holdings).length >= 5 },
  { id: 'hundred_k', name: '첫 $100K', icon: '💰', desc: '순자산 $100,000을 달성하세요.', check: (sim) => nw(sim) >= 100000 },
  { id: 'credit_800', name: '최고의 신용', icon: '💳', desc: '신용 점수 800점을 달성하세요.', check: (sim) => sim.state.credit.score >= 800 },
  { id: 'graduate', name: '졸업생', icon: '🎓', desc: '학위나 자격증을 완료하세요.', check: (sim) => sim.state.education.degrees.length + sim.state.education.certs.length > (sim.state.flags.startQuals || 0) },
  { id: 'homeowner', name: '집주인', icon: '🔑', desc: '첫 부동산을 구입하세요.', check: (sim) => sim.state.properties.length >= 1 },
  { id: 'landlord', name: '임대주', icon: '🏘️', desc: '세입자에게 월세를 받으세요.', check: (sim) => sim.state.properties.some((p) => p.rented && !p.vacant) },
  { id: 'entrepreneur', name: '기업가', icon: '🏪', desc: '사업을 시작하세요.', check: (sim) => sim.state.businesses.length >= 1 },
  { id: 'tycoon', name: '거물', icon: '🏭', desc: '사업을 레벨 5로 키우세요.', check: (sim) => sim.state.businesses.some((b) => b.active && b.level >= 5) },
  { id: 'executive', name: '임원 승진', icon: '👔', desc: '임원 직급에 오르세요.', check: (sim) => !!(sim.state.job && CAREER_BY_ID[sim.state.job.career].levels[sim.state.job.level].exec) },
  { id: 'best_friends_5', name: '절친 ×5', icon: '💛', desc: '절친 5명을 두세요.', check: (sim) => friends(sim.state, 3) >= 5 },
  { id: 'viral', name: '바이럴', icon: '🔥', desc: '게시물이 화제가 되게 하세요.', check: (sim) => sim.state.social.posts.some((p) => p.viral) },
  { id: 'influencer', name: '인플루언서', icon: '📸', desc: '팔로워 10,000명을 달성하세요.', check: (sim) => sim.state.social.followers >= 10000 },
  { id: 'host', name: '최고의 호스트', icon: '🎉', desc: '홈 파티를 5번 여세요.', check: (sim) => sim.state.social.parties >= 5 },
  { id: 'style_icon', name: '스타일 아이콘', icon: '✨', desc: '집 스타일 점수 60을 달성하세요.', check: (sim) => (sim.state.home.styleScore || 0) >= 60 },
  { id: 'best_friend', name: '단짝', icon: '🐕', desc: '유기견 보호소에서 개를 입양하세요.', check: (sim) => (sim.state.stats.petsAdopted || 0) >= 1 },
  { id: 'kind_heart', name: '따뜻한 마음', icon: '💛', desc: '거리의 사람들을 10번 도우세요.', check: (sim) => (sim.state.stats.kindness || 0) >= 10 },
  { id: 'zoo_day', name: '동물원 나들이', icon: '🦒', desc: '시내 동물원에서 동물들을 구경하세요.', check: (sim) => (sim.state.stats.zooAnimals || 0) >= 1 },
  { id: 'community_hero', name: '지역 영웅', icon: '🏫', desc: '학교 봉사활동을 3번 하세요.', check: (sim) => (sim.state.stats.volunteered || 0) >= 3 },
  { id: 'frequent_flyer', name: '하늘길 단골', icon: '✈️', desc: '비행기를 두 번 타세요.', check: (sim) => (sim.state.stats.flights || 0) >= 2 },
  { id: 'globetrotter', name: '세계 여행가', icon: '🌎', desc: '5개 도시를 모두 방문하세요.', check: (sim) => Object.keys(sim.state.stats.citiesVisited || {}).length >= 5 },
  { id: 'bridge_view', name: '강 전망', icon: '🌉', desc: '다리 위로 걸어 나가 풍경을 감상하세요.', check: (sim) => (sim.state.stats.bridgeViews || 0) >= 1 },
  { id: 'patron', name: '예술 후원자', icon: '🎸', desc: '거리 뮤지션에게 5번 팁을 주세요.', check: (sim) => (sim.state.stats.buskerTips || 0) >= 5 },
  { id: 'summit', name: '트레일의 정상', icon: '🏔️', desc: '언덕 정상까지 하이킹하세요.', check: (sim) => (sim.state.stats.summits || 0) >= 1 },
  { id: 'peak_bagger', name: '정상 수집가', icon: '🥾', desc: '3개 도시에서 정상에 오르세요.', check: (sim) => (sim.state.flags.summitCities || []).length >= 3 },
  { id: 'clean_streets', name: '깨끗한 거리', icon: '🧹', desc: '쓰레기 50개를 주워 버리세요.', check: (sim) => (sim.state.flags.litterTotal || 0) >= 50 },
  { id: 'fresh_start', name: '새 출발', icon: '🚚', desc: '다른 도시로 이주하세요.', check: (sim) => (sim.state.stats.relocations || 0) >= 1 },
  { id: 'bus_regular', name: '버스 단골', icon: '🚌', desc: '시내버스를 10번 타세요.', check: (sim) => (sim.state.stats.busRides || 0) >= 10 },
  { id: 'long_distance', name: '먼 거리', icon: '📞', desc: '다른 도시의 친구에게 5번 전화하세요.', check: (sim) => (sim.state.stats.calls || 0) >= 5 },
  { id: 'happily_ever_after', name: '오래오래 행복하게', icon: '💒', desc: '결혼하세요.', check: (sim) => !!sim.state.stats.wedding },
  { id: 'on_the_books', name: '성실 신고', icon: '🧾', desc: '기한 내에 세금 신고를 하세요.', check: (sim) => (sim.state.stats.taxOnTime || 0) >= 1 },
  { id: 'on_a_roll', name: '상승세', icon: '🔥', desc: '5일 연속으로 일일 도전 3개를 모두 완료하세요.', check: (sim) => (sim.state.daily?.best || 0) >= 5 },
  { id: 'worth_the_trip', name: '갈 값어치', icon: '🤗', desc: '초대한 옛 친구를 만나러 비행기를 타고 가세요.', check: (sim) => (sim.state.stats.friendVisits || 0) >= 1 },
  { id: 'workhorse', name: '일벌레', icon: '⏱️', desc: '100번 근무하세요.', check: (sim) => sim.state.stats.shifts >= 100 },
  { id: 'master', name: '달인', icon: '🧠', desc: '아무 스킬이나 레벨 10을 달성하세요.', check: (sim) => Object.values(sim.state.skills).some((v) => v >= 9.999) },
  { id: 'top_city', name: '도시의 정상', icon: '🏆', desc: '순자산 기준 도시 1위가 되세요.', check: (sim) => sim.rankings?.rank('netWorth', 'city').rank === 1 },
  { id: 'millionaire', name: '백만장자', icon: '🤑', desc: '순자산 $1,000,000을 달성하세요.', check: (sim) => nw(sim) >= 1000000 },
  { id: 'penthouse', name: '펜트하우스', icon: '🌇', desc: '럭셔리 펜트하우스를 소유하고 사세요.', check: (sim) => sim.state.home.owned && sim.state.home.type === 'penthouse' },
];
export const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
