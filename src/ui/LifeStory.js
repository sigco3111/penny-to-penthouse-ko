// Life Story screen (pause menu): your timeline, rankings and Legacy Score.
// Once you can retire it offers Retire → pick one perk for a New Life.
import { h, btn } from './dom.js';
import { dialog, confirmBox } from './Menus.js';
import { lifeStory, canRetire, PERKS, saveLegacy } from '../sim/LifeStory.js';
import { fmtDay } from '../core/Clock.js';
import { fmtMoney } from '../core/utils.js';

const PART_LABELS = { wealth: '💰 자산', career: '💼 커리어', people: '🤝 사람들', achievements: '🏅 업적', fame: '⭐ 명성' };

export function openLifeStory(game) {
  const sim = game.sim;
  const s = lifeStory(sim);
  const rt = canRetire(sim);
  const L = s.legacy;
  const stat = (k, v) => h('div.ls-stat', h('div.ls-stat-v', v), h('div.muted.small', k));
  const body = h(
    'div.life-story',
    h('div.ls-head', h('div.ls-name', s.name), h('div.muted', `나이 ${s.age} · ${s.city} · ${s.years}년 (${s.days}일)`)),
    h('div.ls-score', h('div.ls-score-icon', L.icon), h('div', h('div.ls-score-n', String(L.score)), h('div.ls-grade', `레거시 점수 · ${L.grade}`))),
    h(
      'div.ls-parts',
      Object.entries(L.parts).map(([k, v]) => h('div.ls-part', h('span', PART_LABELS[k]), h('b', String(v)))),
    ),
    h('div.ls-stats', stat('순자산', fmtMoney(s.stats.netWorth, { compact: true })), stat('최고', fmtMoney(s.stats.peak, { compact: true })), stat('총 수입', fmtMoney(s.stats.earned, { compact: true })), stat('친구', s.stats.friends), stat('업적', s.stats.achievements), stat('도시', s.stats.cities)),
    h('div.sec-title', '랭킹'),
    h(
      'div.ls-ranks',
      s.ranks.map((r) => h('div.ls-rank', h('span', `${r.icon} ${r.name}`), h('b', r.rank ? `${r.of}명 중 #${r.rank}` : '—'))),
    ),
    h('div.sec-title', '타임라인'),
    h(
      'div.ls-timeline',
      s.timeline.map((e) => h('div.ls-event' + (e.minor ? '.minor' : ''), h('span.ls-day', fmtDay(e.day)), h('span.ls-icon', e.icon), h('span', e.text))),
    ),
    rt.ok ? h('div.tip', rt.early ? '🏖️ 경제적 자립에 도달했습니다. 조기 은퇴할 수 있습니다.' : '🏖️ 은퇴 연령에 도달했습니다.') : h('div.muted.small', `🏖️ ${rt.reason}`),
  );
  const el = dialog(game, {
    title: '📖 인생 이야기',
    wide: true,
    cls: 'life-story-dlg',
    body,
    buttons: [
      btn('닫기', () => game.closeOverlay(el)),
      btn(
        '🏖️ 은퇴하고 새 인생 시작',
        async () => {
          if (!canRetire(sim).ok) return;
          if (!(await confirmBox(game, { title: '은퇴할까요?', text: `${s.name}의 이야기는 레거시 점수 ${L.score}로 여기서 끝납니다. 저장은 슬롯에 남습니다. 다음 인생이 물려받을 것 하나를 고르세요.`, yes: '은퇴' }))) return;
          game.closeOverlay(el);
          pickPerk(game);
        },
        rt.ok ? 'primary' : 'disabled',
      ),
    ],
  });
  return el;
}

/** Choose the perk the next life inherits, then head to the character creator. */
function pickPerk(game) {
  const sim = game.sim;
  const st = sim.state;
  const el = dialog(game, {
    title: '🎁 다음 인생은 무엇을 물려받을까요?',
    closable: false,
    body: h(
      'div.menu-col',
      PERKS.map((p) =>
        btn(`${p.icon}  ${p.name} — ${p.desc(st)}`, () => {
          saveLegacy(sim, p.id);
          st.flags.retired = sim.day;
          st.stats.retired = { day: sim.day, perk: p.id };
          game.saveNow(true);
          game.closeOverlay(el);
          game.toTitle();
          game.newLife();
        }),
      ),
    ),
  });
  return el;
}
