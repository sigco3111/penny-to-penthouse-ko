// Healthcare mini-game: patients arrive with a complaint — pick the right
// treatment before the waiting room fills up.
import { h } from '../ui/dom.js';

const CASES = [
  ['🤕', '베이고 타박상', '🩹'],
  ['🤒', '고열', '💊'],
  ['🦴', '팔 골절', '🦾'],
  ['😮‍💨', '호흡 곤란', '🫁'],
  ['🤢', '식중독', '💧'],
  ['💔', '흉통', '⚡'],
];
const TREATMENTS = [
  ['🩹', '붕대'],
  ['💊', '약'],
  ['🦾', '부목'],
  ['🫁', '산소'],
  ['💧', '수액'],
  ['⚡', '심장팀'],
];

export const Triage = {
  id: 'triage',
  title: '환자 분류',
  icon: '🩺',
  how: '증상을 읽고 맞는 처치를 고르세요. 속도도 중요하지만 실수는 더 큰 손해입니다.',
  seconds: 34,
  setup(ctx) {
    const card = h('div.triage-card');
    const pad = h('div.triage-pad', TREATMENTS.map(([icon, label]) => h('button.or-btn.triage-btn', { onclick: () => treat(icon) }, h('div', icon), h('small', label))));
    ctx.area.append(h('div.or-wrap', card, pad));
    let cur = null;
    let ok = 0;
    let bad = 0;
    const target = 13 + ctx.level;
    const next = () => {
      cur = CASES[Math.floor(ctx.rng() * CASES.length)];
      card.replaceChildren(h('div.triage-face', cur[0]), h('div', h('div.muted.small', `환자 #${ok + bad + 1}`), h('div.big', cur[1])));
      ctx.setInfo(`처치 ${ok} · 실수 ${bad}`);
    };
    function treat(icon) {
      if (icon === cur[2]) {
        ok++;
        ctx.sfx('click');
        card.classList.add('flash');
        ctx.after(120, () => card.classList.remove('flash'));
      } else {
        bad++;
        ctx.sfx('error');
        card.classList.add('shake');
        ctx.after(250, () => card.classList.remove('shake'));
      }
      next();
    }
    next();
    return { score: () => (ok - bad * 1.2) / target };
  },
};
