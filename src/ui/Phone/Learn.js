// Learn app: skills overview, college programmes, online courses and books.
import { h, btn } from '../dom.js';
import { PROGRAMS, PROGRAM_BY_ID, ONLINE, BOOKS } from '../../data/courses.js';
import { SKILLS, SKILL_BY_ID } from '../../data/archetypes.js';
import { fmtMoney } from '../../core/utils.js';
import { section, row, tabs, empty } from './widgets.js';

const HOW = {
  coding: '컴퓨터로 연습, 온라인 강의, 테크 근무',
  business: '강의, 사업 운영, 책',
  finance: '강의, 책, 금융 근무',
  charisma: '사람들과 대화, 과외, 스피치 강의',
  fitness: '헬스장, 집에서 러닝머신·웨이트, 배달',
  creativity: '그림, 피아노, 스트리밍, 크리에이티브 근무',
  cooking: '집 레인지로 요리, 외식업 근무',
  handiness: '기술직 근무, DIY 강의, 책',
};

/** Run a study action behind a fade, then refresh the phone. */
async function study(game, fn, refresh) {
  let res;
  await game.fade(() => {
    res = fn();
  });
  if (res?.blocked) game.events.emit('toast', { icon: '📚', title: '오늘은 충분합니다', text: res.blocked, kind: 'info' });
  refresh();
  return res;
}

export const LearnApp = {
  id: 'learn',
  name: '배우기',
  icon: '🎓',
  color: 'linear-gradient(135deg,#7a7fe0,#4b56c0)',
  tab: 'skills',
  badge: (state) => (state.education.enrolled ? 1 : 0),
  render(root, { game, sim, state, refresh, phone }) {
    const edu = sim.edu;
    root.append(
      tabs(
        [
          ['skills', '스킬'],
          ['college', '대학'],
          ['online', '온라인'],
          ['books', '책'],
        ],
        this.tab,
        (t) => ((this.tab = t), refresh()),
      ),
    );
    if (this.tab === 'skills') {
      root.append(
        h(
          'div.sec',
          SKILLS.map((s) => {
            const v = state.skills[s.id];
            return h('div.card', h('div.row.between', h('b', `${s.icon} ${s.name}`), h('b', `${Math.floor(v + 1e-6)} / 10`)), h('div.bar', h('div.bar-fill', { style: { width: v * 10 + '%', background: 'var(--info)' } })), h('div.muted.small', HOW[s.id]));
          }),
        ),
        state.education.degrees.length + state.education.certs.length
          ? section('자격·학위', [...state.education.degrees, ...state.education.certs].map((id) => row({ icon: PROGRAM_BY_ID[id]?.icon || '🎓', title: PROGRAM_BY_ID[id]?.name || id })))
          : null,
      );
    } else if (this.tab === 'college') {
      const en = state.education.enrolled;
      const college = game.city.places.find((p) => p.type === 'college');
      if (en) {
        const p = PROGRAM_BY_ID[en.id];
        root.append(
          h(
            'div.card.hero',
            h('div.muted.small', '재학 중'),
            h('div.big', `${p.icon} ${p.name}`),
            h('div.bar', h('div.bar-fill', { style: { width: (en.done / p.sessions) * 100 + '%', background: 'var(--accent)' } })),
            h('div.muted.small', `${en.done} of ${p.sessions} classes · one per day, 8 AM–8 PM, at ${college?.name || 'the college'}`),
            h('div.row', college ? btn('📍 GPS to campus', () => (game.map.setWaypoint(college), phone.close()), 'small') : null),
          ),
        );
      } else root.append(h('div.tip', '💡 Degrees and licences unlock the upper half of every career ladder. You can pay up front or take a student loan.'));
      for (const p of PROGRAMS) {
        const can = edu.canEnroll(p.id);
        const cost = edu.tuition(p.id);
        const done = edu.has(p.id);
        root.append(
          h(
            'div.card.job',
            h('div.row.between', h('b', `${p.icon} ${p.name}`), done ? h('span.pill.trait', '수료') : h('b', fmtMoney(cost))),
            h('div.muted.small', `${p.kind === 'degree' ? '학위' : '자격증'} · 수업 ${p.sessions}회 × ${p.hours}시간 · ${Object.entries(p.skills).map(([s, v]) => `${SKILL_BY_ID[s].name} +${v}`).join(', ')}`),
            h('div.muted.small', p.desc),
            done
              ? null
              : can.ok
                ? h('div.row', btn(`${fmtMoney(cost)} 납부`, () => (edu.enroll(p.id, 'cash'), refresh()), 'small' + (state.money.checking >= cost ? ' primary' : ' disabled')), btn('학자금 대출', () => (edu.enroll(p.id, 'loan'), refresh()), 'small'))
                : h('div.small.' + (can.reason === 'Enrolled' ? 'good' : 'bad'), can.reason === 'Enrolled' ? '재학 중' : can.reason),
          ),
        );
      }
    } else if (this.tab === 'online') {
      const mine = ONLINE.filter((o) => edu.onlineState(o.id));
      if (mine.length)
        root.append(
          section(
            '내 강의',
            mine.map((o) => {
              const s = edu.onlineState(o.id);
              const fin = s.done >= o.lessons;
              return row({ icon: o.icon, title: o.name, sub: fin ? '완료' : `레슨 ${s.done + 1}/${o.lessons} · ${SKILL_BY_ID[o.skill].name}`, right: fin ? '✅' : btn('1시간 공부', () => study(game, () => edu.lesson(o.id), refresh), 'small primary') });
            }),
          ),
        );
      root.append(
        section(
          '강의 목록',
          ONLINE.filter((o) => !edu.onlineState(o.id)).map((o) => {
            const locked = Math.floor(state.skills[o.skill] + 1e-6) < o.min;
            return row({ icon: o.icon, title: o.name, sub: `레슨 ${o.lessons}개 · ${SKILL_BY_ID[o.skill].name}${o.min ? ` · 레벨 ${o.min} 필요` : ''}`, right: btn(fmtMoney(o.price), () => (edu.buyOnline(o.id), refresh()), 'small' + (locked ? ' disabled' : ' primary')) });
          }),
        ),
        h('div.tip', '💡 Study anywhere from your phone — up to two lessons per course a day.'),
      );
    } else {
      const inv = state.inventory.books;
      const mine = BOOKS.filter((b) => inv[b.id] != null);
      if (mine.length)
        root.append(
          section(
            '내 책장',
            mine.map((b) => {
              const fin = inv[b.id] >= b.sittings;
              return row({ icon: '📖', title: b.name, sub: fin ? '다 읽음' : `${b.sittings}회 중 ${inv[b.id]}회 읽음 · ${SKILL_BY_ID[b.skill].name}`, right: fin ? '✅' : btn('1시간 독서', () => study(game, () => edu.readBook(b.id), refresh), 'small primary') });
            }),
          ),
        );
      else root.append(empty('아직 책이 없습니다. 좋은 책은 가장 저렴한 교육입니다.'));
      root.append(
        section(
          '서점',
          BOOKS.filter((b) => inv[b.id] == null).map((b) => row({ icon: '📚', title: b.name, sub: `${SKILL_BY_ID[b.skill].name} · ${b.sittings}회분`, right: btn(fmtMoney(b.price), () => (edu.buyBook(b.id), refresh()), 'small primary') })),
        ),
      );
    }
  },
};
