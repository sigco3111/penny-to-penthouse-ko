// Rankings (city + national boards, Hall of Fame), Goals (life goals +
// achievements) and Calendar apps.
import { h, btn } from '../dom.js';
import { RANK_CATEGORIES, hallOfFame } from '../../sim/Rankings.js';
import { ACHIEVEMENTS } from '../../data/achievements.js';
import { ARCHETYPE_BY_ID } from '../../data/archetypes.js';
import { CITY_BY_ID } from '../../data/cities/index.js';
import { PROGRAM_BY_ID } from '../../data/courses.js';
import { isPayday, isBillDay, isMidBillDay } from '../../sim/Finance.js';
import { fmtMoney, fmtNum } from '../../core/utils.js';
import { fmtDay, fmtDate, fmtHour, dayOf, DAYS_PER_SEASON } from '../../core/Clock.js';
import { section, row, tabs, empty } from './widgets.js';

const fmtValue = (cat, v) => (cat.money ? fmtMoney(v, { compact: Math.abs(v) >= 1e5 }) : cat.pct ? `${Math.round(v * 100)}%` : fmtNum(v));

export const RankingsApp = {
  id: 'rankings',
  name: '랭킹',
  icon: '🏆',
  color: 'linear-gradient(135deg,#eab308,#ca8a04)',
  scope: 'city',
  cat: 'netWorth',
  render(root, { sim, state, refresh }) {
    const rk = sim.rankings;
    root.append(
      tabs(
        [
          ['city', sim.city.name],
          ['national', '전국'],
          ['hof', '명예의 전당'],
        ],
        this.scope,
        (t) => ((this.scope = t), refresh()),
      ),
    );
    if (this.scope === 'hof') {
      const list = hallOfFame();
      if (!list.length) return root.append(empty('플레이한 모든 인생이 최고 순자산으로 여기 기록됩니다.'));
      root.append(
        h('div.muted.small', '모든 저장 슬롯에서 이 기기에 기록된 최고의 인생들.'),
        h('div.sec', list.map((r, i) => row({ icon: i < 3 ? ['🥇', '🥈', '🥉'][i] : `${i + 1}`, title: `${ARCHETYPE_BY_ID[r.archetype]?.icon || ''} ${r.name}${r.id === state.id ? ' (이번 인생)' : ''}`, sub: `${CITY_BY_ID[r.cityId]?.name || ''} · ${r.title} · ${r.age}세 · ${r.day}일차`, right: fmtMoney(r.netWorth, { compact: true }), cls: r.id === state.id ? 'me' : '' }))),
      );
      return;
    }
    const cat = RANK_CATEGORIES.find((c) => c.id === this.cat);
    const board = rk.board(cat.id, this.scope);
    const mine = board.findIndex((r) => r.me);
    root.append(
      h('div.chips', RANK_CATEGORIES.map((c) => h('button.chip' + (c.id === this.cat ? '.active' : ''), { onclick: () => ((this.cat = c.id), refresh()) }, `${c.icon} ${c.name}`))),
      h('div.card.hero', h('div.muted.small', `${cat.name} · ${this.scope === 'city' ? sim.city.name : '다섯 도시 전체'}`), h('div.big', `${board.length}명 중 ${mine + 1}위`), h('div.muted.small', mine === 0 ? '1위입니다. 지키세요.' : `${board[mine - 1].name}까지 ${fmtValue(cat, board[mine - 1].value - board[mine].value)} 차이`)),
    );
    // top ten, plus the player's neighbourhood when they are further down
    const show = new Set();
    for (let i = 0; i < Math.min(10, board.length); i++) show.add(i);
    for (let i = Math.max(0, mine - 2); i <= Math.min(board.length - 1, mine + 2); i++) show.add(i);
    let last = -1;
    const list = h('div.sec');
    for (const i of [...show].sort((a, b) => a - b)) {
      if (i !== last + 1) list.append(h('div.muted.small', { style: { textAlign: 'center' } }, '· · ·'));
      last = i;
      const r = board[i];
      list.append(row({ icon: i < 3 ? ['🥇', '🥈', '🥉'][i] : `${i + 1}`, title: r.me ? `${r.name} (나)` : r.name, sub: this.scope === 'national' ? `${r.title} · ${rk.cityName(r.cityId)}` : r.title, right: fmtValue(cat, r.value), cls: r.me ? 'me' : '' }));
    }
    root.append(list);
  },
};

export const GoalsApp = {
  id: 'goals',
  name: '목표',
  icon: '🎯',
  color: 'linear-gradient(135deg,#f43f5e,#be123c)',
  tab: 'today',
  ach: null,
  render(root, { sim, state, refresh }) {
    const done = Object.keys(state.achievements).length;
    root.append(
      tabs(
        [
          ['today', `오늘${sim.challenges.today().every((t) => t.done) ? ' ✓' : ''}`],
          ['goals', '인생 목표'],
          ['ach', `업적 ${done}/${ACHIEVEMENTS.length}`],
        ],
        this.tab,
        (t) => ((this.tab = t), refresh()),
      ),
    );
    if (this.tab === 'today') {
      sim.challenges.check();
      const D = sim.challenges.D;
      const list = sim.challenges.today();
      const left = list.filter((t) => !t.done).length;
      root.append(
        h('div.card.hero', h('div.muted.small', '오늘의 도전'), h('div.big', left ? `${list.length}개 중 ${list.length - left}개 완료` : '모두 완료! 🎉'), h('div.muted.small', `🔥 연속 ${D.streak}일 · 최고 ${D.best} · 자정에 새로 부여`)),
        h(
          'div.sec',
          list.map((t) =>
            h(
              'div.card.job' + (t.done ? '.done' : ''),
              h('div.row.between', h('b', `${t.def.icon} ${t.def.name}`), t.done ? h('span.pill.trait', '✓ 완료') : h('span.muted.small', `+${fmtMoney(sim.challenges.reward())}`)),
              h('div.bar', h('div.bar-fill', { style: { width: t.pct * 100 + '%', background: t.done ? 'var(--good)' : 'var(--accent)' } })),
              h('div.muted.small', t.def.money ? `${fmtMoney(Math.min(t.cur, t.def.target))} / ${fmtMoney(t.def.target)}` : `${+Math.min(t.cur, t.def.target).toFixed(1)} / ${t.def.target}`),
            ),
          ),
        ),
        h('div.tip', '💡 Finish all three for a bonus and keep your streak alive — five days in a row unlocks an achievement.'),
      );
    } else if (this.tab === 'goals') {
      const list = sim.goals.list();
      if (!list.length) root.append(empty('이번 인생에 선택한 인생 목표가 없습니다.'));
      for (const g of list) {
        root.append(
          h(
            'div.card.job',
            h('div.row.between', h('b', `${g.def.icon} ${g.def.name}`), g.done ? h('span.pill.trait', '✓ 달성') : g.failed ? h('span.pill.warn', '놓침') : h('b', `${Math.round(g.pct * 100)}%`)),
            h('div.muted.small', g.def.desc),
            h('div.bar', h('div.bar-fill', { style: { width: (g.done ? 1 : g.pct) * 100 + '%', background: g.done ? 'var(--good)' : g.failed ? 'var(--bad)' : 'var(--accent)' } })),
            h('div.muted.small', `${g.def.money ? fmtMoney(g.cur, { compact: true }) : fmtNum(Math.floor(g.cur))} / ${g.def.money ? fmtMoney(g.target, { compact: true }) : fmtNum(g.target)}${g.def.byAge ? ` · before age ${g.def.byAge} (you are ${state.profile.age})` : ''}`),
          ),
        );
      }
      root.append(
        section(
          '지금까지의 인생',
          h('div.card', [
            ['Age', state.profile.age],
            ['도시에서 보낸 날', dayOf(state.time.total) + 1],
            ['순자산', fmtMoney(sim.finance.netWorth())],
            ['총 수입', fmtMoney(state.stats.totalEarned)],
            ['납부한 세금', fmtMoney(state.stats.taxesPaid)],
            ['근무 횟수', state.stats.shifts],
            ['승진 횟수', state.stats.promotions],
            ['사귄 친구', state.stats.friendsMade],
          ].map(([k, v]) => h('div.kv', h('span.muted', k), h('span', String(v))))),
        ),
      );
    } else {
      // gallery: unlocked badges in the order you earned them, then the locked ones
      const pick = ACHIEVEMENTS.find((a) => a.id === this.ach);
      const sorted = [...ACHIEVEMENTS].sort((a, b) => (state.achievements[a.id] ?? 1e9) - (state.achievements[b.id] ?? 1e9));
      root.append(
        h('div.bar', h('div.bar-fill', { style: { width: (done / ACHIEVEMENTS.length) * 100 + '%', background: 'linear-gradient(90deg,#ffd24a,#ff8a4a)' } })),
        pick
          ? h('div.card.ach-detail', h('div.ach-big', state.achievements[pick.id] != null ? pick.icon : '🔒'), h('div', h('b', pick.name), h('div.muted.small', pick.desc), h('div.small' + (state.achievements[pick.id] != null ? '.good' : '.muted'), state.achievements[pick.id] != null ? `해금: ${fmtDay(state.achievements[pick.id])}` : '잠김')))
          : h('div.muted.small', '배지를 눌러 자세히 보세요.'),
        h(
          'div.ach-grid',
          sorted.map((a) => {
            const got = state.achievements[a.id] != null;
            return h('button.ach-tile' + (got ? '' : '.locked') + (this.ach === a.id ? '.sel' : ''), { type: 'button', title: a.name, onclick: () => ((this.ach = a.id), refresh()) }, h('span.ach-icon', got ? a.icon : '🔒'), h('span.ach-name', a.name));
          }),
        ),
      );
    }
  },
};

export const CalendarApp = {
  id: 'calendar',
  name: '달력',
  icon: '📅',
  color: 'linear-gradient(135deg,#f8fafc,#cbd5e1)',
  render(root, { game, sim, state }) {
    const today = dayOf(state.time.total);
    const job = state.job ? sim.jobs.levelDef() : null;
    const en = state.education.enrolled;
    root.append(h('div.card.hero', h('div.muted.small', '오늘'), h('div.big', fmtDate(state.time.total, true)), h('div.muted.small', `${game.weather.info.icon} ${game.weather.info.label} · ${state.profile.age}세`)));
    const days = h('div.sec');
    for (let d = today; d < today + 14; d++) {
      const items = [];
      const weekday = d % 7 < 5;
      if (job && weekday) items.push(`💼 ${fmtHour(job.hours[0])}–${fmtHour(job.hours[1])}`);
      if (en) items.push(`🎓 ${PROGRAM_BY_ID[en.id].name.split(' ').slice(0, 2).join(' ')}`);
      if (isPayday(d) && job) items.push('💸 월급날');
      if (isBillDay(d)) items.push('🏠 월세·공과금 납부일');
      if (isMidBillDay(d)) items.push('📱 월 청구서');
      if (d % DAYS_PER_SEASON === 0 && d > 0) items.push('🗓️ 새 계절 · 재산세, 배당');
      if (d % 112 === 0 && d > 0) items.push('🎂 생일');
      for (const m of state.messages) if (m.kind === 'party' && m.day === d && !m.used) items.push('🎉 파티 초대 (메시지)');
      for (const e of game.cityEvents.onDay(d)) items.push(`${e.def.icon} ${e.def.name} ${fmtHour(e.def.hours[0])}–${fmtHour(e.def.hours[1])}`);
      days.append(row({ icon: d === today ? '👉' : weekday ? '▫️' : '🌴', title: fmtDay(d), sub: items.join(' · ') || (weekday ? '일정 없음' : '주말') }));
    }
    root.append(section('다음 2주', days), h('div.tip', '💡 월급은 격주 금요일에 들어옵니다. 월세는 1일, 나머지 청구서는 15일입니다.'));
    void btn;
  },
};
