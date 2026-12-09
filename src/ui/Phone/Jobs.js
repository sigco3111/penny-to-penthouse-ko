// Jobs app: your current job (schedule, performance, next promotion) and
// openings with a three-question interview.
import { h, btn } from '../dom.js';
import { dialog, confirmBox } from '../Menus.js';
import { fmtMoney, clamp } from '../../core/utils.js';
import { fmtHour, fmtDay, dayOf } from '../../core/Clock.js';
import { BALANCE } from '../../data/balance.js';
import { CAREER_BY_ID } from '../../data/careers.js';
import { SKILL_BY_ID } from '../../data/archetypes.js';
import { PROGRAM_BY_ID } from '../../data/courses.js';
import { isPayday, nextDayMatching } from '../../sim/Finance.js';
import { section, row, tabs, kv, empty } from './widgets.js';
import { employerName } from '../Interact.js';

const J = BALANCE.jobs;

export const JobsApp = {
  id: 'jobs',
  name: '구직',
  icon: '💼',
  color: 'linear-gradient(135deg,#3b82f6,#6d4fd8)',
  tab: null,
  badge: (state) => (state.job ? 0 : 1),
  render(root, { game, sim, state, refresh, phone }) {
    const tab = this.tab || (state.job ? 'mine' : 'open');
    root.append(
      tabs(
        [
          ['mine', '내 직장'],
          ['open', '채용 공고'],
        ],
        tab,
        (t) => ((this.tab = t), refresh()),
      ),
    );
    if (tab === 'mine') this.mine(root, game, sim, state, refresh, phone);
    else this.openings(root, game, sim, state, refresh, phone);
  },

  mine(root, game, sim, state, refresh, phone) {
    const j = state.job;
    if (!j) {
      root.append(empty('무직입니다. 채용 공고 탭을 확인하세요. 초급 직무는 경력이 필요 없습니다.'));
      if (state.jobLog.history.length) root.append(section('이력', state.jobLog.history.slice(-5).reverse().map((x) => row({ icon: CAREER_BY_ID[x.career].icon, title: CAREER_BY_ID[x.career].levels[x.level].title, sub: `${fmtDay(x.from)} → ${fmtDay(x.to)} · ${x.reason}` }))));
      return;
    }
    const c = CAREER_BY_ID[j.career];
    const def = c.levels[j.level];
    const next = c.levels[j.level + 1];
    const perf = clamp(j.perf, 0, J.promoPerf);
    const place = game.city.places.find((p) => p.type === c.place);
    const day = dayOf(state.time.total);
    root.append(
      h(
        'div.card.hero',
        h('div.muted.small', `${c.icon} ${employerName(game, c.id)}`),
        h('div.big', def.title),
        h('div', h('b.good', `${fmtMoney(sim.jobs.annualSalary())}`), h('span.muted', ` / year · weekdays ${fmtHour(def.hours[0])}–${fmtHour(def.hours[1])}`)),
        def.tips ? h('div.muted.small', '+ 매 근무 후 팁은 현금 지급') : null,
      ),
      row({ icon: '🕘', title: sim.jobs.nextShiftText(), sub: '시작 후 20분 안에 도착하세요. 안쪽 업무 공간에서 E를 누르세요.', right: place ? h('button.btn.small', { onclick: () => (game.map.setWaypoint(place), phone.close()) }, '📍 GPS') : null }),
      section(
        '성과',
        h('div.card', h('div.row.between', h('span', '다음 평가'), h('b', `${Math.round(perf)} / ${J.promoPerf}`)), h('div.bar', h('div.bar-fill', { style: { width: (perf / J.promoPerf) * 100 + '%', background: j.perf < 0 ? 'var(--bad)' : 'var(--accent)' } })), h('div.muted.small', j.perf < J.warnBelow ? '해고 위험이 있습니다. 제시간에 출근하고 근무를 잘 소화하세요.' : '근무를 잘할 때마다 성과가 오릅니다. 100이 되면 승진, 요건이 부족하면 연봉 인상.')),
      ),
      next
        ? section(
            `다음: ${next.title} · ${fmtMoney(sim.jobs.salaryFor(c.id, j.level + 1, j.raise))}`,
            this.reqRows(sim, next.req),
          )
        : section('사다리의 정상', h('div.card.good', '이 커리어의 최고 직급에 도달했습니다.')),
      section('급여', kv('이번 기간 적립', fmtMoney(j.accrued)), kv('다음 월급 (세후)', fmtMoney(sim.jobs.netPreview())), kv('월급날', fmtDay(nextDayMatching(day - 1, isPayday))), kv('근무 횟수', String(j.shifts))),
      btn('퇴사', async () => {
        if (await confirmBox(game, { title: '퇴사할까요?', text: '마지막 월급은 지금 받습니다. 월세는 계속 나갑니다.', yes: '퇴사', danger: true })) {
          sim.jobs.leave('quit');
          refresh();
        }
      }, 'danger small'),
    );
  },

  reqRows(sim, req = {}) {
    const state = sim.state;
    const rows = [];
    for (const s in req.skills || {}) {
      const have = Math.floor(state.skills[s] + 1e-6);
      rows.push(kv(`${have >= req.skills[s] ? '✅' : '⬜'} ${SKILL_BY_ID[s]?.name || s} ${req.skills[s]}`, `현재: ${have}`, have >= req.skills[s] ? 'good' : 'bad'));
    }
    const names = (ids) => ids.map((d) => PROGRAM_BY_ID[d]?.name || d).join(' / ');
    const hasD = req.degree?.some((d) => state.education.degrees.includes(d) || state.education.certs.includes(d));
    const hasC = req.cert?.some((d) => state.education.certs.includes(d));
    if (req.either && req.degree && req.cert) {
      const ok = hasD || hasC;
      rows.push(kv(`${ok ? '✅' : '⬜'} ${names(req.degree.concat(req.cert))}`, ok ? 'yes' : 'any one', ok ? 'good' : 'bad'));
    } else {
      if (req.degree) rows.push(kv(`${hasD ? '✅' : '⬜'} ${names(req.degree)}`, hasD ? '보유' : '배우기 앱', hasD ? 'good' : 'bad'));
      if (req.cert) rows.push(kv(`${hasC ? '✅' : '⬜'} ${names(req.cert)}`, hasC ? '보유' : '배우기 앱', hasC ? 'good' : 'bad'));
    }
    if (req.popularity) rows.push(kv(`${state.social.popularity >= req.popularity ? '✅' : '⬜'} 인기도 ${req.popularity}`, `현재: ${Math.round(state.social.popularity)}`));
    if (!rows.length) rows.push(h('div.muted.small', '특별한 요건이 없습니다.'));
    return h('div.card', rows);
  },

  openings(root, game, sim, state, refresh, phone) {
    root.append(h('div.tip', `💡 ${game.city.cfg.name}에서는 다음 분야가 추가 수당: ${game.city.cfg.topIndustries.join(', ')}.`));
    for (const o of sim.jobs.openings()) {
      const c = o.career;
      const boost = game.city.cfg.industries?.[c.id];
      const canApply = o.qualified && !o.wait && !(o.current && state.job.level >= o.level);
      root.append(
        h(
          'div.card.job',
          h('div.row.between', h('b', `${c.icon} ${o.def.title}`), h('b.good', fmtMoney(o.salary))),
          h('div.muted.small', `${employerName(game, c.id)} · ${c.name}${boost > 1 ? ` · 🔥 +${Math.round((boost - 1) * 100)}% in this city` : ''}`),
          h('div.muted.small', `평일 ${fmtHour(o.def.hours[0])}–${fmtHour(o.def.hours[1])}${o.def.tips ? ' · 팁 있음' : ''} · ${c.blurb}`),
          o.missing.length ? h('div.bad.small', `필요: ${o.missing.join(', ')}`) : null,
          o.referral ? h('div.good.small', '⭐ 친구의 추천이 있습니다. 합격 확률이 올라갑니다.') : null,
          h(
            'div.row.between',
            h('span.muted.small', o.current ? '현재 직장' : o.wait ? `${o.wait}일 후 재지원 가능` : o.qualified ? `좋은 답변 시 합격률 ≈ ${Math.round(clamp(sim.jobs.baseChance(c.id, o.level) + 0.2, 0.05, 0.97) * 100)}%` : ''),
            btn(o.current ? '재직 중' : '지원', () => openInterview(game, c.id, o.level, () => refresh()), 'small primary' + (canApply && !o.current ? '' : ' disabled')),
          ),
        ),
      );
    }
    void phone;
  },
};

/** Three questions, then a verdict. */
export function openInterview(game, careerId, level, onDone) {
  const sim = game.sim;
  const c = CAREER_BY_ID[careerId];
  const def = c.levels[level];
  const qs = sim.jobs.interviewQuestions();
  const scores = [];
  const body = h('div.col');
  const el = dialog(game, { title: `🎤 면접 — ${def.title}`, body, closable: false, wide: true });
  const ask = (i) => {
    if (i >= qs.length) return verdict();
    const q = qs[i];
    body.replaceChildren(
      h('div.muted.small', `${employerName(game, careerId)} · question ${i + 1} of ${qs.length}`),
      h('div.interview-q', `“${q.q}”`),
      ...q.a.map((a) =>
        h(
          'button.btn.answer',
          {
            onclick: () => {
              scores.push(a.s);
              game.audio?.play('click');
              ask(i + 1);
            },
          },
          a.t,
        ),
      ),
    );
  };
  const verdict = () => {
    const res = sim.jobs.resolveInterview(careerId, level, scores);
    const great = scores.filter((s) => s === 2).length;
    body.replaceChildren(
      h('div.interview-result', res.hired ? '🎉' : '😕'),
      h('div.big', res.hired ? '합격했습니다!' : '이번에는 아쉽게 됐습니다.'),
      h('div.muted', res.hired ? `${def.title}(으)로 출근하게 됐습니다. 첫 근무는 다음 평일 ${fmtHour(def.hours[0])}입니다.` : `다른 지원자를 뽑았습니다. ${great < 2 ? '더 좋은 답변이 도움이 됩니다. ' : ''}스킬, 화술, 단정한 옷차림이 합격률을 올립니다. ${J.reapplyDays}일 후 재지원할 수 있습니다.`),
      h('div.muted.small', `좋은 답변: ${great}/3 · 합격 확률이었던 값 ${Math.round(res.chance * 100)}%`),
      btn('계속', () => {
        game.closeOverlay(el);
        onDone?.(res);
      }, 'primary'),
    );
    game.audio?.play(res.hired ? 'success' : 'error');
  };
  ask(0);
}
