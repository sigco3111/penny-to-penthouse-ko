// Random life events. Roughly one fires every 2–3 in-game days.
//   when(sim)        optional condition
//   setup(sim)       optional: roll the numbers for this occurrence -> ctx
//   text(sim, ctx)   what happened
//   choices[]        { label, run(sim, ctx) -> result text }
//   weight, cooldown (days before it can repeat)
import { fmtMoney, lerp } from '../core/utils.js';
import { BALANCE } from './balance.js';
import { skillLevel, addSkill } from '../sim/Player.js';
import { addNeed } from '../sim/Needs.js';
import { adjustScore } from '../sim/Credit.js';
import { relLevel } from '../sim/Relationships.js';
import { FURNITURE_BY_ID } from './furniture.js';
import { BREED_BY_ID, DOG_NAMES } from './pets.js';

const furnitureName = (id) => FURNITURE_BY_ID[id]?.name.toLowerCase() || id;
const furniturePriceOf = (id) => FURNITURE_BY_ID[id]?.price || 200;

const round = (n, to = 10) => Math.round(n / to) * to;
const aFriend = (sim) => {
  const ids = Object.keys(sim.state.relationships).filter((id) => relLevel(sim.state.relationships[id].score) >= 1);
  return ids.length ? sim.rel.npc(ids[Math.floor(sim.rng() * ids.length)]) : null;
};

export const LIFE_EVENTS = [
  {
    id: 'rival_offer', title: '경쟁사의 전화', icon: '📞', weight: 1.5, cooldown: 50,
    needs: (sim) => !!sim.state.job,
    when: (sim) => sim.state.job && sim.state.job.shifts >= 10 && sim.state.job.raise < BALANCE.jobs.maxRaise - 0.02,
    setup: (sim) => ({ bump: 0.06 + sim.rng() * 0.08 }),
    text: (sim, c) => `경쟁사가 당신을 스카우트하려 합니다: 같은 직무에 연봉 ${Math.round(c.bump * 100)}% 인상. 당신의 관리자는 별로 반기지 않을 겁니다.`,
    choices: [
      { label: '제안 받아들이기', run: (sim, c) => { const j = sim.state.job; j.raise = Math.min(BALANCE.jobs.maxRaise, j.raise * (1 + c.bump)); j.perf = 20; j.hiredDay = sim.day; sim.state.flags.careerNews = true; return `새 책상, 같은 일, 연봉 ${fmtMoney(sim.jobs.annualSalary())}. 실력 증명은 처음부터 다시 시작입니다.`; } },
      { label: '이걸로 연봉 협상하기', run: (sim, c) => { const ok = sim.rng() < 0.35 + skillLevel(sim.state, 'charisma') * 0.07; const j = sim.state.job; if (ok) { j.raise = Math.min(BALANCE.jobs.maxRaise, j.raise * (1 + c.bump * 0.6)); return `통했습니다. 회사가 거의 맞춰 줬습니다: 연봉 ${fmtMoney(sim.jobs.annualSalary())}.`; } j.perf -= 12; return '관리자가 허세를 간파했습니다. 분위기가 좀 쌀쌀해졌습니다.'; } },
      { label: '의리 지키기', run: (sim) => { sim.state.job.perf += 10; return '거절했습니다. 소문이 퍼졌고, 상사가 알아챘습니다.'; } },
    ],
  },
  {
    // a reaction to a real sell-off (the index 15%+ under its 90-day high), not its cause:
    // the event used to knock 14% off every price and force a recession each time it fired,
    // which made patient index investors poorer than people who kept cash
    id: 'market_crash', title: '시장 폭락', icon: '📉', weight: 3, cooldown: 112,
    when: (sim) => sim.market.portfolioValue() > 500 && drawdown(sim) >= 0.15,
    text: (sim) => `주가가 곤두박질치고 헤드라인이 비명을 지릅니다. 당신의 포트폴리오(${fmtMoney(sim.market.portfolioValue())})가 두들겨 맞고 있습니다.`,
    choices: [
      { label: '버틴다. 장기 투자니까.', run: (sim) => { panic(sim); return '앱을 닫고 산책을 나갔습니다. 역사적으로 그게 이기는 수입니다.'; } },
      { label: '전부 매도하기', run: (sim) => { panic(sim); let got = 0; for (const s of Object.keys(sim.state.portfolio.holdings)) got += sim.market.sell(s, 1)?.proceeds || 0; return `바닥 부근에서 ${fmtMoney(got)}에 팔았습니다. 그래도 불안은 멈췄습니다.`; } },
      { label: '$1,000로 저가 매수', run: (sim) => { panic(sim); return sim.market.buy('CITY500', Math.min(1000, Math.max(0, sim.state.money.checking))) ? '모두가 패닉에 빠졌을 때 인덱스를 샀습니다.' : '사고 싶었지만 여유 현금이 없었습니다.'; } },
    ],
  },
  {
    id: 'friend_loan', title: '친구의 부탁', icon: '🤝', weight: 2, cooldown: 14,
    needs: (sim) => !!aFriend(sim),
    when: (sim) => !!aFriend(sim),
    setup: (sim) => ({ npc: aFriend(sim).id, amount: round(lerp(150, 1200, sim.rng() * sim.rng()), 50) }),
    text: (sim, c) => `${sim.rel.npc(c.npc).first}(이)가 월세가 모자라다며 ${fmtMoney(c.amount)}을(를) 빌려 달랍니다.`,
    choices: [
      { label: '빌려주기', run: (sim, c) => { const n = sim.rel.npc(c.npc); if (!sim.finance.spend(c.amount, 'other', `${n.first}에게 대여`, { credit: false, silent: true })) return '돕고 싶었지만 당신도 돈이 없습니다.'; sim.rel.add(c.npc, 9); if (sim.rng() < 0.7) (sim.state.flags.owed ||= []).push({ npc: c.npc, amount: c.amount, day: sim.day + 6 + Math.floor(sim.rng() * 10) }); return `${n.first}(이)가 당신을 껴안습니다. "꼭 갚을게, 약속해."`; } },
      { label: '그냥 선물하기', run: (sim, c) => { const n = sim.rel.npc(c.npc); if (!sim.finance.spend(c.amount, 'fun', `${n.first}에게 선물`, { credit: false, silent: true })) return '돕고 싶었지만 당신도 돈이 없습니다.'; sim.rel.add(c.npc, 16); return `${n.first}(은)는 말을 잇지 못합니다. 평생 친구가 생겼습니다.`; } },
      { label: '정중히 거절하기', run: (sim, c) => { sim.rel.add(c.npc, -6); return '어색했지만, 당신도 내야 할 월세가 있습니다.'; } },
    ],
  },
  {
    id: 'car_breakdown', title: '차량 고장', icon: '🚗', weight: 2, cooldown: 25,
    needs: (sim) => sim.state.vehicles.length > 0,
    when: (sim) => sim.state.vehicles.length > 0,
    setup: (sim) => ({ cost: round(lerp(350, 1400, sim.rng())) }),
    text: (sim, c) => `차에서 비싸 보이는 소리가 납니다. 정비사는 ${fmtMoney(c.cost)}을(를) 부릅니다.`,
    choices: [
      { label: '제대로 수리하기', run: (sim, c) => { sim.finance.charge(c.cost, 'transit', '차량 수리'); return '새 것 같습니다. 정비는 고장보다 쌉니다.'; } },
      { label: '무시하기', run: (sim) => { const v = sim.state.vehicles[0]; v.value = Math.round(v.value * 0.85); v.condition = Math.max(0.2, (v.condition ?? 1) - 0.3); return '아직은... 굴러갑니다. 차 값이 떨어지고 힘도 없어졌습니다.'; } },
    ],
  },
  {
    id: 'viral_moment', title: '실시간 인기', icon: '🔥', weight: 1.2, cooldown: 30,
    when: (sim) => sim.state.social.posts.length >= 2,
    setup: (sim) => ({ gain: Math.round(400 + sim.state.social.followers * (0.3 + sim.rng() * 0.6)) }),
    text: (sim, c) => `유명인이 당신의 글을 리포스트했습니다. 폰이 멈추지 않고 울립니다: 약 ${c.gain.toLocaleString()}명의 새 팔로워가 몰려오는 중입니다.`,
    choices: [
      { label: '진정성 있게 즐기기', run: (sim, c) => { sim.state.social.followers += Math.round(c.gain * 1.3); sim.social.recompute(); return '평소답게 계속 올렸습니다. 새 팔로워들이 자리를 잡습니다.'; } },
      { label: '빠른 광고로 수익화', run: (sim, c) => { sim.state.social.followers += Math.round(c.gain * 0.6); const pay = sim.finance.earnTaxed(Math.round(150 + c.gain * 0.25), 'hustle', '바이럴 브랜드 광고'); sim.social.recompute(); return `브랜드가 ${fmtMoney(pay)}을(를) 지불했습니다. 일부 새 팔로워는 눈을 굴리며 떠났습니다.`; } },
    ],
  },
  {
    id: 'rent_hike', title: '월세 인상 통보', icon: '🏠', weight: 2, cooldown: 40,
    when: (sim) => !sim.state.home.owned && sim.state.home.type !== 'couch' && sim.day > 20,
    setup: (sim) => ({ pct: 0.05 + sim.rng() * 0.06 }),
    text: (sim, c) => `집주인이 월세를 ${Math.round(c.pct * 100)}% 올립니다: ${fmtMoney(sim.state.home.rent)}에서 ${fmtMoney(round(sim.state.home.rent * (1 + c.pct)))}(으)로.`,
    choices: [
      { label: '수용하기', run: (sim, c) => { sim.state.home.rent = round(sim.state.home.rent * (1 + c.pct)); return '서명했습니다. 생활비는 언제나 한 방향으로만 가는 것 같습니다.'; } },
      { label: '협상하기', run: (sim, c) => { const ok = sim.rng() < 0.3 + skillLevel(sim.state, 'charisma') * 0.08 + (sim.state.bills.missedRent ? -0.3 : 0.1); sim.state.home.rent = round(sim.state.home.rent * (1 + (ok ? c.pct * 0.3 : c.pct))); return ok ? '항상 제때 낸다고 지적했습니다. 집주인이 소폭 인상에 그쳤습니다.' : '집주인이 꿈쩍도 하지 않았습니다.'; } },
    ],
  },
  {
    id: 'scholarship', title: '장학금 제안', icon: '🎓', weight: 1.5, cooldown: 50,
    when: (sim) => !sim.state.education.enrolled && !sim.state.flags.scholarship && sim.day > 3,
    setup: (sim) => ({ pct: 0.3 + Math.round(sim.rng() * 3) * 0.1 }),
    text: (sim, c) => `지역 재단이 다음에 등록하는 프로그램의 학비 ${Math.round(c.pct * 100)}%를 지원하겠다고 합니다.`,
    choices: [
      { label: '감사히 받기', run: (sim, c) => { sim.state.flags.scholarship = c.pct; return '당신 것입니다. 준비되면 배우기 앱을 여세요. 할인은 다음 등록에 적용됩니다.'; } },
      { label: '사양 — 학교는 나랑 안 맞아', run: () => '거절했습니다. 다른 누군가가 잘 쓸 겁니다.' },
    ],
  },
  {
    id: 'health_scare', title: '몸이 이상하다', icon: '🤒', weight: 2, cooldown: 18,
    setup: (sim) => ({ cost: round(lerp(180, 700, sim.rng()) * (sim.state.job && sim.state.job.level >= 2 ? 0.4 : 1)) }),
    text: (sim, c) => `열과 멈추지 않는 기침으로 깼습니다. 병원 진료비는 ${fmtMoney(c.cost)}${sim.state.job && sim.state.job.level >= 2 ? ' (직장 보험 적용)' : ''}입니다.`,
    choices: [
      { label: '병원 가기', run: (sim, c) => { sim.finance.charge(c.cost, 'health', '병원 진료'); addNeed(sim, 'health', 25); return '항생제와 휴식. 일찍 발견했습니다.'; } },
      { label: '버티기', run: (sim) => { addNeed(sim, 'health', -22); addNeed(sim, 'energy', -20); return sim.rng() < 0.5 ? '힘든 며칠 끝에 지나갔습니다.' : '낫기 전에 더 심해졌습니다. 몸이 완전히 망가졌습니다.'; } },
    ],
  },
  {
    id: 'inheritance', title: '뜻밖의 유산', icon: '💌', weight: 0.8, cooldown: 120,
    when: (sim) => sim.day > 10,
    setup: (sim) => ({ amount: round(lerp(2000, 14000, sim.rng() * sim.rng()), 100) }),
    text: (sim, c) => `두 번 만난 적 있는 고모할머니가 ${fmtMoney(c.amount)}을(를) 남겼습니다. 어떻게 쓰길 바라셨을까요?`,
    choices: [
      { label: '저축하기', run: (sim, c) => { sim.finance.earn(c.amount, 'gift', '유산 상속'); sim.finance.transfer('checking', 'savings', c.amount); return '안전하게 이자를 받는 중. 비상금은 마음의 평화를 삽니다.'; } },
      { label: '인덱스 펀드에 투자', run: (sim, c) => { sim.finance.earn(c.amount, 'gift', '유산 상속'); sim.market.buy('CITY500', c.amount); return '투자 완료. 10년 뒤 이 결정은 아주 현명해 보일 겁니다.'; } },
      { label: '나에게 쏘기', run: (sim, c) => { sim.finance.earn(c.amount * 0.5, 'gift', '유산 상속'); addNeed(sim, 'fun', 60); addNeed(sim, 'social', 25); return '절반은 잊지 못할 한 달이 됐습니다. 후회는 없습니다. 대체로.'; } },
    ],
  },
  {
    id: 'buyout', title: '인수 제안', icon: '🏢', weight: 1.5, cooldown: 60,
    needs: (sim) => sim.biz.list.length > 0,
    when: (sim) => sim.biz.list.some((b) => b.avgProfit > 50 && sim.day - b.opened > 28),
    setup: (sim) => { const b = sim.biz.list.filter((x) => x.avgProfit > 50).sort((a, c) => c.avgProfit - a.avgProfit)[0]; return { id: b.id, price: round(sim.biz.valueOf(b) * (1.2 + sim.rng() * 0.3), 100) }; },
    text: (sim, c) => { const b = sim.biz.list.find((x) => x.id === c.id); return `더 큰 회사가 ${b?.name || '당신의 사업'}을(를) ${fmtMoney(c.price)}에 통째로 사겠다고 합니다.`; },
    choices: [
      { label: '팔기', run: (sim, c) => { const got = sim.biz.sell(c.id, c.price); return `거래 성사. 세전 ${fmtMoney(got)}, 그리고 저녁 시간을 되찾았습니다.`; } },
      { label: '계속 키우기', run: (sim, c) => { const b = sim.biz.list.find((x) => x.id === c.id); if (b) b.reputation = Math.min(100, b.reputation + 6); return '거절했습니다. 제안 자체가 지역 뉴스에 실렸습니다. 사업에는 호재.'; } },
    ],
  },
  {
    id: 'lost_wallet', title: '보도 위의 지갑', icon: '👛', weight: 1.5, cooldown: 40,
    setup: (sim) => ({ cash: round(40 + sim.rng() * 260) }),
    text: (sim, c) => `현금 ${fmtMoney(c.cash)}과 신분증이 든 지갑을 주웠습니다.`,
    choices: [
      { label: '주인에게 돌려주기', run: (sim, c) => { sim.state.social.followers += 25; addNeed(sim, 'fun', 12); adjustScore(sim, 0); const tip = sim.rng() < 0.5 ? round(c.cash * 0.3, 5) : 0; if (tip) sim.finance.earn(tip, 'gift', '지갑 반환 사례금'); return tip ? `주인이 ${fmtMoney(tip)}의 사례금을 고집하며 당신 이야기를 올렸습니다.` : '주인이 울 뻔했습니다. 오늘은 어깨가 조금 더 펴집니다.'; } },
      { label: '현금 챙기기', run: (sim, c) => { sim.finance.earn(c.cash, 'other_in', '주운 돈'); addNeed(sim, 'fun', -8); return '주운 사람이 임자. 생각만큼 기분이 좋지는 않습니다.'; } },
    ],
  },
  {
    id: 'mentor', title: '멘토와의 커피', icon: '🧭', weight: 1.5, cooldown: 30,
    needs: (sim) => !!sim.state.job,
    when: (sim) => !!sim.state.job,
    text: () => '선배가 커피를 사며, 당신 나이 때 알았더라면 좋았을 것들을 들려주겠다고 합니다.',
    choices: [
      { label: '일의 기술 묻기', run: (sim) => { const c = sim.jobs.career(); addSkill(sim, c.skill, 0.6); return `뼈까지 배인 노하우 한 시간. ${c.skill} 실력이 껑충 뛰었습니다.`; } },
      { label: '돈 이야기 묻기', run: (sim) => { addSkill(sim, 'finance', 0.6); return '"먼저 자신에게 저축하라. 인덱스 펀드. 카드 잔액은 절대 굴리지 마라." 메모했습니다.'; } },
      { label: '승진 비결 묻기', run: (sim) => { sim.state.job.perf += 14; addSkill(sim, 'charisma', 0.25); return '관리자가 진짜로 신경 쓰는 것을 알았습니다.'; } },
    ],
  },
  {
    id: 'phone_broke', title: '깨진 화면', icon: '📱', weight: 1.5, cooldown: 45,
    setup: (sim) => ({ cost: round(90 + sim.rng() * 160) }),
    text: (sim, c) => `폰이 손에서 미끄러졌습니다. 수리점은 ${fmtMoney(c.cost)}을(를) 부릅니다.`,
    choices: [
      { label: '수리하기', run: (sim, c) => { sim.finance.charge(c.cost, 'phone', '폰 수리'); return '한 시간 만에 수리 완료. 비상금은 재난을 심부름으로 바꿉니다.'; } },
      { label: '금 간 채로 쓰기', run: (sim) => { addNeed(sim, 'fun', -10); return '화면 대부분은 아직 읽을 수 있습니다. 대부분은요.'; } },
    ],
  },
  {
    id: 'bonus', title: '깜짝 보너스', icon: '🎁', weight: 1.2, cooldown: 35,
    needs: (sim) => !!sim.state.job,
    when: (sim) => sim.state.job && sim.state.job.perf > 50,
    setup: (sim) => ({ amount: round(sim.jobs.annualSalary() * (0.01 + sim.rng() * 0.02)) }),
    text: (sim, c) => `팀이 목표를 달성했고 당신의 공이 컸습니다. ${fmtMoney(c.amount)} 보너스가 계좌에 들어왔습니다.`,
    choices: [
      { label: '저축하기', run: (sim, c) => { sim.finance.earn(c.amount, 'tips', '성과 보너스'); sim.finance.transfer('checking', 'savings', c.amount); return '생활 수준 인플레가 찾아오기 전에 저축으로 직행.'; } },
      { label: '팀과 축하하기', run: (sim, c) => { sim.finance.earn(c.amount * 0.6, 'tips', '성과 보너스'); addNeed(sim, 'social', 30); addNeed(sim, 'fun', 25); return '술값은 당신이 냈습니다. 팀이 기억할 겁니다.'; } },
    ],
  },
  // ---- more everyday life ----------------------------------------------------------
  {
    id: 'jury_duty', title: '배심원 의무', icon: '⚖️', weight: 1, cooldown: 90,
    when: (sim) => sim.day > 14,
    text: () => '소환장이 도착했습니다: 이번 주 배심원으로 선정됐습니다.',
    choices: [
      { label: '참여 — 시민의 의무니까', run: (sim) => { sim.advance(6 * 60, { noCollapse: true }); sim.finance.earn(40, 'other_in', '배심원 수당'); addSkill(sim, 'charisma', 0.25); addNeed(sim, 'social', 12); if (sim.state.job) sim.state.job.perf += 3; return '여섯 시간의 심의 끝에 납득할 수 있는 평결. 상사도 갔다 온 걸 좋게 봤습니다.'; } },
      { label: '연기 요청하기', run: () => '법원이 연기를 허락했습니다. 어디선가 직원이 한숨을 쉽니다.' },
    ],
  },
  {
    id: 'parking_ticket', title: '주차 위반 딱지', icon: '🅿️', weight: 1.5, cooldown: 30,
    needs: (sim) => sim.state.vehicles.length > 0,
    when: (sim) => sim.state.vehicles.length > 0,
    setup: (sim) => ({ fine: round(45 + sim.rng() * 50, 5) }),
    text: (sim, c) => `와이퍼 아래에 ${fmtMoney(c.fine)} 딱지가 꽂혀 있습니다. 표지판이... 엄밀히 말하면 있긴 했습니다.`,
    choices: [
      { label: '그냥 내기', run: (sim, c) => { sim.finance.charge(c.fine, 'transit', '주차 위반 벌금'); return '온라인으로 2분 만에 납부. 교훈을 얻었습니다.'; } },
      { label: '이의 제기하기', run: (sim, c) => { if (sim.rng() < 0.35 + skillLevel(sim.state, 'charisma') * 0.04) return '이겼습니다! 표지판이 정말 나무에 가려져 있었습니다. 딱지는 기각됐습니다.'; sim.finance.charge(round(c.fine * 1.5, 5), 'transit', '주차 위반 벌금 + 가산금'); return '판사를 설득하지 못했습니다. 벌금에 가산금까지 냅니다.'; } },
    ],
  },
  {
    id: 'wedding', title: '결혼식 초대', icon: '💒', weight: 1.2, cooldown: 60,
    needs: (sim) => Object.keys(sim.state.relationships).length > 0,
    when: (sim) => Object.values(sim.state.relationships).some((r) => relLevel(r.score) >= 2),
    setup: (sim) => {
      const ids = Object.keys(sim.state.relationships).filter((id) => relLevel(sim.state.relationships[id].score) >= 2);
      return { npc: ids[Math.floor(sim.rng() * ids.length)], gift: round(60 + sim.rng() * 90) };
    },
    text: (sim, c) => `${sim.rel.npc(c.npc).first}(이)가 결혼하며 당신을 초대합니다! 좋은 선물은 약 ${fmtMoney(c.gift)}입니다.`,
    choices: [
      { label: '정성스러운 선물과 함께 참석', run: (sim, c) => { sim.finance.charge(c.gift, 'fun', '결혼 선물'); sim.rel.add(c.npc, 14); addNeed(sim, 'social', 35); addNeed(sim, 'fun', 25); sim.state.social.followers += 15; return '서약에서 울고 밴드가 철수할 때까지 춤췄습니다.'; } },
      { label: '카드만 보내기', run: (sim, c) => { sim.rel.add(c.npc, -4); return '이해해 줬습니다. 대체로.'; } },
    ],
  },
  {
    id: 'side_gig', title: '떨어진 사이드 프로젝트', icon: '🧩', weight: 1.2, cooldown: 25,
    when: (sim) => Math.max(...Object.values(sim.state.skills)) >= 4,
    setup: (sim) => {
      const top = Object.entries(sim.state.skills).sort((a, b) => b[1] - a[1])[0];
      return { skill: top[0], pay: round(200 + top[1] * 70 + sim.rng() * 250) };
    },
    text: (sim, c) => `누군가 당신의 ${c.skill} 실력을 보고 주말 프로젝트에 ${fmtMoney(c.pay)}을(를) 제시합니다.`,
    choices: [
      { label: '받기 — 주말은 일하는 날', run: (sim, c) => { sim.advance(8 * 60, { noCollapse: true }); addNeed(sim, 'energy', -18); addNeed(sim, 'fun', -10); const net = sim.finance.earnTaxed(c.pay, 'hustle', '주말 프로젝트'); addSkill(sim, c.skill, 0.3); return `완료 후 납품. 세후 ${fmtMoney(net)}에 호평까지 받았습니다.`; } },
      { label: '주말 지키기', run: (sim) => { addNeed(sim, 'fun', 8); return '거절하고 늦잠을 잤습니다. 휴식도 생산적입니다.'; } },
    ],
  },
  {
    id: 'flash_sale', title: '가구점 플래시 세일', icon: '🏷️', weight: 1.2, cooldown: 35,
    setup: (sim) => {
      const ids = ['sofa', 'bed_double', 'desk_wood', 'tv_big', 'plant_tree', 'rug_large', 'lamp_arc', 'bookshelf'];
      const id = ids[Math.floor(sim.rng() * ids.length)];
      return { id };
    },
    text: (sim, c) => `오늘 하루만: ${furnitureName(c.id)} 50% 할인 (${fmtMoney(furniturePriceOf(c.id) / 2)}).`,
    choices: [
      { label: '사기', run: (sim, c) => { if (!sim.finance.spend(furniturePriceOf(c.id) / 2, 'shopping', `세일: ${furnitureName(c.id)}`, { silent: true })) return '카드가 거절됐습니다. 어쩌면 신호일지도.'; const inv = (sim.state.inventory.furniture ||= {}); inv[c.id] = (inv[c.id] || 0) + 1; return '창고로 배송됐습니다. 빌드 모드(B)에서 집에 배치하세요.'; } },
      { label: '건너뛰기 — 필요 없어', run: (sim) => { addSkill(sim, 'finance', 0.1); return '최고의 소비는 하지 않은 소비입니다.'; } },
    ],
  },
  {
    id: 'scam', title: '"보장된" 10배 수익', icon: '🪤', weight: 1, cooldown: 70,
    when: (sim) => sim.state.money.checking > 600,
    text: () => '카페의 능글맞은 낯선 사람이 "오를 일만 있는" 코인을 권합니다. 오늘 $500이 필요하답니다.',
    choices: [
      { label: '$500 건네기', run: (sim) => { sim.finance.charge(500, 'other', '투자 "기회"'); return '다음 날 그의 번호는 없는 번호가 됐습니다. 사기였습니다. 진짜 투자는 느리고 지루합니다. 그래서 됩니다.'; } },
      { label: '돌아서기', run: (sim) => { addSkill(sim, 'finance', 0.25); return '너무 좋게 들리면 사실이 아닙니다. 벌써 똑똑해진 기분입니다.'; } },
    ],
  },
  {
    id: 'noisy_neighbors', title: '시끄러운 이웃', icon: '🔊', weight: 1.2, cooldown: 30,
    when: (sim) => !sim.state.home.owned && sim.state.home.type !== 'couch',
    text: () => '이웃이 근무 전날 밤에 파티를 열었습니다. 베이스가 벽을 뚫고 들어옵니다.',
    choices: [
      { label: '노크하고 파티에 합류', run: (sim) => { sim.advance(150, { noCollapse: true }); addNeed(sim, 'fun', 25); addNeed(sim, 'social', 22); addNeed(sim, 'energy', -15); return '알고 보니 재밌는 사람들이었습니다. 새벽 2시에 잠들었습니다.'; } },
      { label: '귀마개 사서 자기', run: (sim) => { sim.finance.charge(8, 'health', '귀마개'); return '정적. 행복.'; } },
      { label: '집주인에게 항의', run: (sim) => { addNeed(sim, 'fun', -4); return '집주인은 "한마디 하겠다"고 약속했습니다. 파티는 계속됩니다.'; } },
    ],
  },
  {
    id: 'old_friend', title: '옛 친구의 방문', icon: '🧳', weight: 1.2, cooldown: 40,
    text: () => '고향 절친이 하루 놀러 와서 도시 풀코스 투어를 원합니다.',
    choices: [
      { label: '전부 보여주기', run: (sim) => { const cost = round(60 * (sim.city.priceIndex || 1)); sim.finance.charge(cost, 'fun', '친구에게 도시 구경'); sim.advance(5 * 60, { noCollapse: true }); addNeed(sim, 'social', 40); addNeed(sim, 'fun', 30); return '명소, 길거리 음식, 노을 지는 옥상. 친구의 눈으로 본 도시가 다시 사랑스러워졌습니다.'; } },
      { label: '커피만 마시기', run: (sim) => { sim.finance.charge(10, 'food', '옛 친구와 커피'); addNeed(sim, 'social', 18); return '한 시간의 회포. 세월이 무색했습니다.'; } },
    ],
  },
  {
    id: 'raise_request', title: '평가 시즌', icon: '📈', weight: 1.2, cooldown: 45,
    needs: (sim) => !!sim.state.job,
    when: (sim) => sim.state.job && sim.state.job.perf > 55 && sim.state.job.raise < BALANCE.jobs.maxRaise - 0.03,
    text: () => '관리자가 올 한 해가 어땠는지 묻습니다. 연봉 인상을 요청할 기회일지도.',
    choices: [
      { label: '8% 인상 요구하기', run: (sim) => { const j = sim.state.job; const ok = sim.rng() < 0.35 + skillLevel(sim.state, 'charisma') * 0.06 + j.perf / 400; if (ok) { j.raise = Math.min(BALANCE.jobs.maxRaise, j.raise * 1.08); return `승인! 새 연봉: ${fmtMoney(sim.jobs.annualSalary())}.`; } j.perf -= 5; return '"다음 분기에 다시 이야기하자." 거절은 아니지만, 승낙도 아닙니다.'; } },
      { label: '대신 더 큰 책임 요구하기', run: (sim) => { sim.state.job.perf += 12; return '새 프로젝트를 이끌며 나왔습니다. 승진이 가까워졌습니다.'; } },
    ],
  },
  {
    id: 'snow_day', title: '눈 오는 날!', icon: '⛄', weight: 2, cooldown: 20,
    when: (sim) => Math.floor((sim.day % 112) / 28) === 3 && (sim.city.weather?.snowInWinter || 0) > 0.2,
    text: () => '밤사이 한 뼘의 눈이 내렸습니다. 도시는 조용하고 하얗고, 아이들은 벌써 썰매를 들고 나왔습니다.',
    choices: [
      { label: '공원에서 눈사람 만들기', run: (sim) => { addNeed(sim, 'fun', 30); addNeed(sim, 'energy', -8); sim.state.social.followers += 30; return '당근 코에 당신의 헌 스카프까지. 좋아요 200개를 받았습니다.'; } },
      { label: '집에서 핫초코', run: (sim) => { addNeed(sim, 'fun', 16); addNeed(sim, 'energy', 10); return '담요, 머그, 창문. 완벽합니다.'; } },
    ],
  },
  {
    id: 'heat_wave', title: '폭염', icon: '🥵', weight: 2, cooldown: 20,
    when: (sim) => Math.floor((sim.day % 112) / 28) === 1 && (sim.city.weather?.haze || 0) > 0.1,
    setup: (sim) => ({ ac: round(260 * (sim.city.priceIndex || 1)) }),
    text: (sim, c) => `섭씨 39도, 당신의 아파트는 오븐입니다. 창문형 에어컨 가격은 ${fmtMoney(c.ac)}.`,
    choices: [
      { label: '에어컨 사기', run: (sim, c) => { sim.finance.charge(c.ac, 'housing', '창문형 에어컨'); addNeed(sim, 'energy', 15); return '달콤하고 차가운 안도. 아기처럼 잤습니다.'; } },
      { label: '쇼핑몰에서 오후 보내기', run: (sim) => { sim.advance(180, { noCollapse: true }); addNeed(sim, 'fun', 12); return '공짜 에어컨에 사람 구경. 나쁘지 않습니다.'; } },
      { label: '버티기', run: (sim) => { addNeed(sim, 'energy', -20); addNeed(sim, 'health', -8); return '전혀 잠들지 못했습니다. 하나도.'; } },
    ],
  },
  {
    id: 'charity', title: '동네 식품 기부', icon: '🥫', weight: 1.2, cooldown: 40,
    text: () => '자원봉사자들이 연휴 전 푸드뱅크 기부를 모으고 있습니다.',
    choices: [
      { label: '$50 기부하기', run: (sim) => { sim.finance.charge(50, 'gift', '푸드뱅크 기부'); sim.state.flags.moodBoost = Math.min(12, (sim.state.flags.moodBoost || 0) + 1); sim.state.social.followers += 10; return '스티커를 받았습니다. 하루 종일 달고 다녔습니다.'; } },
      { label: '자원봉사 한 타임', run: (sim) => { sim.advance(180, { noCollapse: true }); addNeed(sim, 'social', 28); addSkill(sim, 'charisma', 0.2); sim.state.social.followers += 20; return '세 시간 동안 모르는 사람들과 상자를 쌌고, 이제는 친구입니다.'; } },
      { label: '이번엔 패스', run: () => '내년에 하죠.' },
    ],
  },
  {
    id: 'promo_party', title: '사무실 파티', icon: '🥳', weight: 1.2, cooldown: 35,
    needs: (sim) => !!sim.state.job,
    when: (sim) => !!sim.state.job,
    text: () => '팀이 큰 성과를 축하하며 금요일 퇴근 후 술자리를 갖습니다.',
    choices: [
      { label: '가서 어울리기', run: (sim) => { sim.finance.charge(round(25 * (sim.city.priceIndex || 1)), 'fun', '사무실 파티'); sim.advance(150, { noCollapse: true }); addNeed(sim, 'social', 30); addNeed(sim, 'fun', 20); sim.state.job.perf += 6; return '드디어 부사장과 이야기했습니다. 월요일에 당신 이름을 기억하고 있었습니다.'; } },
      { label: '일찍 귀가하기', run: (sim) => { addNeed(sim, 'energy', 10); return '이른 귀가. 침대가 고마워합니다.'; } },
    ],
  },
  {
    id: 'stray_dog', title: '꼬리를 흔드는 그림자', icon: '🐕', weight: 1, cooldown: 45,
    needs: (sim) => !sim.state.pet,
    when: (sim) => !sim.state.pet && sim.day > 5,
    setup: (sim) => ({ name: DOG_NAMES[Math.floor(sim.rng() * DOG_NAMES.length)] }),
    text: (sim, c) => `털이 헝클어진 순한 믹스견이 세 블록을 따라왔습니다. 목줄도 칩도 없고, 간절한 눈빛뿐. 가게 아이는 이 개를 "${c.name}"(이)라고 부릅니다.`,
    choices: [
      { label: '집에 데려가기', run: (sim, c) => { sim.finance.charge(round(40 * (sim.city.priceIndex || 1)), 'shopping', '강아지 침대와 밥그릇'); sim.pets.adopt({ breed: BREED_BY_ID.mixed, name: c.name, age: 2 }, c.name, true); return `${c.name}(은)는 집 구석구석을 킁킁거리다 당신 발 위에서 잠들었습니다. 이제 강아지가 생겼습니다.`; } },
      { label: '보호소에 데려다주기', run: (sim, c) => { addNeed(sim, 'fun', 4); sim.advance(40, { noCollapse: true }); return `보호소 직원들은 이미 ${c.name}(을)를 압니다. "좋은 사람을 항상 찾아내거든요." 언제든 놀러 올 수 있습니다.`; } },
    ],
  },
  {
    id: 'dog_mischief', title: '누군가 양말을 먹었다', icon: '🧦', weight: 1.4, cooldown: 30,
    needs: (sim) => !!sim.state.pet,
    when: (sim) => !!sim.state.pet,
    setup: (sim) => ({ bill: round(lerp(160, 420, sim.rng()), 10) }),
    text: (sim, c) => `${sim.state.pet.name}(이)가 양말 한 짝을 먹고 몹시 미안해하고 있습니다. 응급 동물병원 견적은 ${fmtMoney(c.bill * (sim.city.priceIndex || 1))}입니다.`,
    choices: [
      { label: '동물병원으로 급히', run: (sim, c) => { sim.finance.charge(round(c.bill * (sim.city.priceIndex || 1)), 'health', '응급 동물병원'); sim.state.pet.happy = Math.min(100, sim.state.pet.happy + 10); return '양말 회수 완료. 수의사는 더한 것도 봤습니다. 훨씬 더한 것도.'; } },
      { label: '지켜보기', run: (sim, c) => { if (sim.rng() < 0.6) return '아침이 되자 양말이... 나왔습니다. 위기 종료, 빨래는 희생됐습니다.'; sim.finance.charge(round(c.bill * 1.6 * (sim.city.priceIndex || 1)), 'health', '응급 동물병원 (야간)'); sim.state.pet.happy = Math.max(0, sim.state.pet.happy - 25); return '밤새 악화됐습니다. 응급 수술 끝에 모두 괜찮지만, 당신의 지갑은 아닙니다.'; } },
    ],
  },
];
export const LIFE_EVENT_BY_ID = Object.fromEntries(LIFE_EVENTS.map((e) => [e.id, e]));

/** How far the index sits under its high of the last 90 days (0..1). */
function drawdown(sim) {
  const h = sim.state.market.hist?.CITY500;
  if (!h?.length) return 0;
  return 1 - h[h.length - 1] / Math.max(...h);
}
function panic(sim) {
  sim.market.news('📉', '트레이딩 플로어의 공포', `인덱스가 고점 대비 ${Math.round(drawdown(sim) * 100)}% 하락하며 공포 매도가 번지고 있습니다.`, 'bad');
}
