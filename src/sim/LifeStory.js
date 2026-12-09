// Life Story: the recap of a whole life — a timeline of its big moments, how it
// ranks, and a Legacy Score — plus retirement and the one perk a New Life
// inherits from the last one (kept in localStorage until the next life starts).
import { BALANCE } from '../data/balance.js';
import { ACHIEVEMENT_BY_ID } from '../data/achievements.js';
import { CAREER_BY_ID } from '../data/careers.js';
import { ARCHETYPE_BY_ID, SKILLS, SKILL_BY_ID } from '../data/archetypes.js';
import { CITY_BY_ID } from '../data/cities/index.js';
import { RANK_CATEGORIES } from './Rankings.js';
import { clamp, fmtMoney } from '../core/utils.js';

const L = BALANCE.life;
const LEGACY_KEY = 'p2p.legacy.v1';

export const GRADES = [
  [900, '전설', '🏆'],
  [700, '거물', '💎'],
  [500, '성공 스토리', '🌟'],
  [300, '안정적', '🙂'],
  [0, '그럭저럭', '🌱'],
];

/** Can you retire now? Age, or financial independence. */
export function canRetire(sim) {
  const st = sim.state;
  if (st.profile.age >= L.retireAge) return { ok: true, early: false };
  if (sim.finance.netWorth() >= L.earlyRetireNetWorth) return { ok: true, early: true };
  return { ok: false, reason: `${L.retireAge}세에 은퇴 가능 (현재 ${st.profile.age}세). 순자산이 ${fmtMoney(L.earlyRetireNetWorth, { compact: true })}에 도달하면 조기 은퇴도 가능합니다.` };
}

const jobTitle = (career, level) => CAREER_BY_ID[career]?.levels[level]?.title || CAREER_BY_ID[career]?.name || career;

/** The life's big moments, oldest first: [{ day, icon, text }]. */
export function timeline(sim) {
  const st = sim.state;
  const out = [{ day: 0, icon: '🌱', text: `새 인생이 시작됩니다 — ${ARCHETYPE_BY_ID[st.profile.archetype]?.name || '새 출발'}, ${BALANCE.time.startAge}세` }];
  for (const j of st.jobLog.history) out.push({ day: j.from, icon: '💼', text: `${jobTitle(j.career, j.start ?? j.level)}(으)로 입사` });
  if (st.job) out.push({ day: st.job.hiredDay ?? 0, icon: '💼', text: `${jobTitle(st.job.career, st.job.startLevel ?? st.job.level)}(으)로 입사` });
  for (const p of st.stats.promoLog || []) out.push({ day: p.day, icon: '🚀', text: `${jobTitle(p.career, p.level)}(으)로 승진` });
  for (const p of st.properties) if (p.bought != null) out.push({ day: p.bought, icon: '🏠', text: `${p.address} 매입` });
  const partner = st.flags.partner && sim.rel.npc(st.flags.partner);
  const ROM = { dating: ['💘', '연애 시작:'], partner: ['💞', '파트너가 됨:'], together: ['🏡', '동거 시작:'], engaged: ['💍', '약혼:'], married: ['💒', '결혼:'] };
  for (const [k, day] of Object.entries(st.stats.romance || {})) if (ROM[k]) out.push({ day, icon: ROM[k][0], text: `${ROM[k][1]} ${partner?.first || '그 사람'}` });
  for (const [id, day] of Object.entries(st.achievements)) {
    const a = ACHIEVEMENT_BY_ID[id];
    if (a) out.push({ day, icon: a.icon, text: a.name, minor: true });
  }
  out.sort((a, b) => a.day - b.day);
  // keep every major moment; drop the earliest achievements if the list runs long
  let extra = out.length - 28;
  return extra > 0 ? out.filter((e) => !(e.minor && extra-- > 0)) : out;
}

/** Legacy Score: wealth, career, people, achievements and fame. */
export function legacyScore(sim) {
  const st = sim.state;
  const peak = Math.max(st.stats.maxNetWorth || 0, sim.finance.netWorth());
  const topLevel = Math.max(st.job ? st.job.level + 1 : 0, ...st.jobLog.history.map((j) => j.level + 1), 0);
  const friends = sim.rel.friendCount(2);
  const best = sim.rel.friendCount(3);
  const married = !!st.stats.wedding;
  const parts = {
    wealth: Math.round(clamp((Math.log10(Math.max(1, peak)) - 3) * 100, 0, 400)),
    career: Math.min(175, topLevel * 25),
    people: Math.min(200, friends * 8 + best * 12 + (married ? 60 : st.flags.partner ? 25 : 0)),
    achievements: Math.min(250, Object.keys(st.achievements).length * 6),
    fame: Math.round(clamp(Math.log10(Math.max(1, st.social.followers)) * 25, 0, 125)),
  };
  const score = Object.values(parts).reduce((s, v) => s + v, 0);
  const [, grade, icon] = GRADES.find(([min]) => score >= min);
  return { score, grade, icon, parts, peak };
}

/** Everything the Life Story screen shows. */
export function lifeStory(sim) {
  const st = sim.state;
  const legacy = legacyScore(sim);
  const ranks = RANK_CATEGORIES.filter((c) => ['netWorth', 'totalEarned', 'level', 'friends', 'popularity'].includes(c.id)).map((c) => ({ ...c, ...sim.rankings.rank(c.id, 'city') }));
  return {
    name: st.profile.name,
    age: st.profile.age,
    years: Math.floor(sim.day / 112),
    days: sim.day,
    city: CITY_BY_ID[st.cityId]?.name || st.cityId,
    timeline: timeline(sim),
    ranks,
    legacy,
    stats: {
      netWorth: Math.round(sim.finance.netWorth()),
      peak: Math.round(legacy.peak),
      earned: Math.round(st.stats.totalEarned || 0),
      taxes: Math.round(st.stats.taxesPaid || 0),
      friends: sim.rel.friendCount(2),
      achievements: Object.keys(st.achievements).length,
      cities: Object.keys(st.stats.citiesVisited || { [st.cityId]: 1 }).length,
    },
  };
}

// ---- New Life perks -------------------------------------------------------------
export const PERKS = [
  { id: 'inheritance', icon: '💰', name: '상속', desc: (s) => `${fmtMoney(inheritance(s))} 추가 지급으로 시작 (최고 순자산의 5%).` },
  { id: 'mentor', icon: '🎓', name: '멘토', desc: (s) => `${SKILL_BY_ID[bestSkill(s)]?.name || '가장 뛰어난 스킬'} 레벨 1을 올린 채로 시작.` },
  { id: 'name', icon: '⭐', name: '가문의 이름', desc: () => '동네에 알려진 채로 시작: 인기도 +12, 팔로워 300명.' },
  { id: 'network', icon: '🤝', name: '옛 인맥', desc: () => '새 도시에 친구 두 명이 있는 채로 시작.' },
];
const inheritance = (st) => clamp(Math.round((st.stats.maxNetWorth || 0) * 0.05), 1000, L.maxInheritance);
const bestSkill = (st) => SKILLS.map((s) => s.id).sort((a, b) => (st.skills[b] || 0) - (st.skills[a] || 0))[0];

/** Remember the chosen perk for the next life. */
export function saveLegacy(sim, perkId) {
  const st = sim.state;
  const ls = legacyScore(sim);
  const legacy = { perk: perkId, cash: inheritance(st), skill: bestSkill(st), from: st.profile.name, score: ls.score, grade: ls.grade };
  try {
    localStorage.setItem(LEGACY_KEY, JSON.stringify(legacy));
  } catch {
    /* storage unavailable: the perk is lost */
  }
  return legacy;
}
export function peekLegacy() {
  try {
    return JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
  } catch {
    return null;
  }
}
/** Apply (and use up) a waiting perk to a brand-new life. Returns a line for a toast, or null. */
export function applyLegacy(sim) {
  const lg = peekLegacy();
  if (!lg) return null;
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    /* ignore */
  }
  const st = sim.state;
  st.flags.legacy = lg;
  if (lg.perk === 'inheritance') {
    sim.finance.earn(lg.cash, 'gift', `Inheritance from ${lg.from}`);
    return `${fmtMoney(lg.cash)} from ${lg.from}'s estate is in your checking account.`;
  }
  if (lg.perk === 'mentor' && lg.skill) {
    st.skills[lg.skill] = (st.skills[lg.skill] || 0) + 1;
    return `${lg.from}'s lessons stuck: ${SKILL_BY_ID[lg.skill]?.name || lg.skill} +1.`;
  }
  if (lg.perk === 'name') {
    st.social.popularity = Math.min(100, (st.social.popularity || 0) + 12);
    st.social.followers += 300;
    return `${lg.from.split(' ').slice(-1)[0]} 가문의 이름이 문을 엽니다: 인기도 +12, 팔로워 +300.`;
  }
  if (lg.perk === 'network') {
    const pool = [...sim.rel.all].sort(() => sim.rng() - 0.5).slice(0, 2);
    for (const n of pool) {
      sim.rel.rel(n.id, true).score = 55;
    }
    return `옛 인맥: ${pool.map((n) => n.first).join(', ')}이(가) 이미 당신을 압니다.`;
  }
  return null;
}
