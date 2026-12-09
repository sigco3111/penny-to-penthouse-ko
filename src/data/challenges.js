// Daily challenges (sim/Challenges.js): three a day, picked from this pool.
// metric(st, sim) is a running number; progress = metric now − metric at the
// start of the day. when(sim) limits a challenge to lives where it makes sense.
const sum = (o) => Object.values(o || {}).reduce((s, v) => s + (v || 0), 0);
const hangouts = (st) => Object.values(st.relationships).reduce((s, r) => s + (r.hangouts || 0), 0);

export const CHALLENGES = [
  { id: 'shift', icon: '💼', name: '근무 1회 하기', target: 1, metric: (st) => st.stats.shifts || 0, when: (sim) => !!sim.state.job && !sim.jobs.career()?.selfEmployed },
  { id: 'gigs', icon: '🛵', name: '부업 2회 하기', target: 2, metric: (st) => st.stats.hustles || 0 },
  { id: 'save', icon: '🐖', name: '저축에 $100 넣기', target: 100, money: true, metric: (st) => st.money.savings, when: (sim) => sim.state.money.checking > 300 },
  { id: 'earn', icon: '💵', name: '$250 벌기', target: 250, money: true, metric: (st) => st.stats.totalEarned || 0 },
  { id: 'ride', icon: '🚌', name: '버스 타거나 자전거 타기', target: 1, metric: (st) => (st.stats.busRides || 0) + (st.stats.bikeRides || 0) },
  { id: 'ducks', icon: '🦆', name: '오리에게 먹이 주기', target: 1, metric: (st) => st.stats.ducksFed || 0 },
  { id: 'litter', icon: '🧹', name: '쓰레기 5개 줍기', target: 5, metric: (st) => st.flags.litterTotal || 0 },
  { id: 'hangout', icon: '🤝', name: '누군가와 어울리기', target: 1, metric: hangouts, when: (sim) => sim.rel.known(1).length > 0 },
  { id: 'call', icon: '📞', name: '다른 도시의 친구에게 전화하기', target: 1, metric: (st) => st.stats.calls || 0, when: (sim) => sim.rel.away().length > 0 },
  { id: 'post', icon: '📸', name: 'SNS에 글 올리기', target: 1, metric: (st, sim) => st.social.posts.filter((p) => p.day === sim.day).length },
  { id: 'kind', icon: '💛', name: '거리에서 좋은 일 하기', target: 1, metric: (st) => st.stats.kindness || 0 },
  { id: 'study', icon: '📚', name: '무언가 배우기 (스킬 +0.3)', target: 0.3, metric: (st) => sum(st.skills) },
];
export const CHALLENGE_BY_ID = Object.fromEntries(CHALLENGES.map((c) => [c.id, c]));
