// Life goals (chosen at the start of a life). progress(sim) returns
// [current, target]; byAge is an optional deadline.
import { relLevel } from '../sim/Relationships.js';
import { CAREER_BY_ID } from '../data/careers.js';

const friends = (st, lvl) => Object.values(st.relationships).filter((r) => relLevel(r.score) >= lvl).length;
const topRole = (sim, flag) => {
  const j = sim.state.job;
  return j && CAREER_BY_ID[j.career]?.levels[j.level]?.[flag] ? 1 : 0;
};

export const GOALS = [
  { id: 'millionaire', name: '30세에 백만장자', icon: '💰', byAge: 30, desc: '30번째 생일 전에 순자산 $1,000,000 달성.', progress: (sim) => [sim.finance.netWorth(), 1000000], money: true },
  { id: 'properties3', name: '부동산 3채 보유', icon: '🏘️', desc: '세 채의 집으로 부동산 포트폴리오를 만드세요.', progress: (sim) => [sim.state.properties.length, 3] },
  { id: 'ceo', name: 'CEO 되기', icon: '👔', desc: '커리어 사다리의 정상에 오르거나, 내 사업을 레벨 4로 키우세요.', progress: (sim) => [Math.max(topRole(sim, 'ceo'), sim.state.businesses.some((b) => b.active && b.level >= 4) ? 1 : 0), 1] },
  { id: 'followers1m', name: '팔로워 100만', icon: '📸', desc: 'Pulse에서 누구나 아는 이름이 되세요.', progress: (sim) => [sim.state.social.followers, 1000000] },
  { id: 'debtfree', name: '빚 없이 $50K 저축', icon: '🕊️', desc: '빚 없이 현금과 투자로 $50,000 보유.', progress: (sim) => { const b = sim.finance.breakdown(); return [b.debt > 0 ? Math.min(49999, b.cash + b.investments) : b.cash + b.investments, 50000]; }, money: true },
  { id: 'penthouse', name: '페니 투 펜트하우스', icon: '🌇', desc: '소유한 럭셔리 펜트하우스에 사세요.', progress: (sim) => [sim.state.home.owned && sim.state.home.type === 'penthouse' ? 1 : 0, 1] },
  { id: 'bestfriends', name: '절친 다섯 명', icon: '💛', desc: '당신을 위해 무엇이든 해 줄 사람 다섯 명.', progress: (sim) => [friends(sim.state, 3), 5] },
  { id: 'master3', name: '세 스킬의 달인', icon: '🧠', desc: '세 가지 스킬을 레벨 10까지 올리세요.', progress: (sim) => [Object.values(sim.state.skills).filter((v) => v >= 9.999).length, 3] },
  { id: 'executive', name: '코너 오피스', icon: '🪜', desc: '임원 자리로 승진하세요.', progress: (sim) => [topRole(sim, 'exec'), 1] },
  { id: 'mogul', name: '사업 거물', icon: '🏪', desc: '내 사업으로 누적 이익 $250,000 달성.', progress: (sim) => [sim.state.businesses.reduce((s, b) => s + Math.max(0, b.total), 0), 250000], money: true },
];
export const GOAL_BY_ID = Object.fromEntries(GOALS.map((g) => [g.id, g]));
export const MAX_GOALS = 3;
