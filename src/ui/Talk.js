// Conversation panel shown when the player talks to a named NPC.
import { h, btn, tolerant } from './dom.js';
import { TALK_ACTIONS, HANGOUTS, REL_LEVELS, REL_ICONS, relLevel } from '../sim/Relationships.js';
import { PERSONALITY } from '../data/npcs/index.js';
import { GIFTS } from '../data/items.js';
import { SKILL_BY_ID } from '../data/archetypes.js';
import { BALANCE } from '../data/balance.js';
import { priceOf } from '../sim/Activities.js';
import { fmtMoney } from '../core/utils.js';
import { WEDDINGS } from '../data/romance.js';

const S = BALANCE.social;

/** Friendship bar with the level thresholds marked. */
export function relBar(score) {
  const lvl = relLevel(score);
  return h(
    'div.rel',
    h('div.row.between', h('span', `${REL_ICONS[lvl]} ${REL_LEVELS[lvl]}`), h('span.muted.small', lvl < 3 ? `${Math.round(score)} / ${S.levels[lvl + 1]}` : 'max')),
    h('div.bar', h('div.bar-fill', { style: { width: score + '%', background: lvl >= 3 ? '#ffd24a' : lvl >= 2 ? 'var(--good)' : 'var(--info)' } })),
  );
}

/**
 * @param actor optional world actor { rig, talking } so both characters face each other
 */
export function openTalk(game, npc, actor) {
  const sim = game.sim;
  const rel = sim.rel;
  const st = game.state;
  const first = !st.relationships[npc.id];
  rel.rel(npc.id, true);
  if (first) rel.add(npc.id, 2);
  let line = first ? `"안녕 — 우리 처음 뵙는 것 같네요. 저는 ${npc.first}예요."` : relLevel(rel.score(npc.id)) >= 2 ? `"${st.profile.name.split(' ')[0]}! 반가워요."` : '"어, 또 봤네요."';
  let note = null;
  let sub = null; // 'hang' | 'gift' | 'wedding'
  const body = tolerant(h('div.col'));
  if (actor) {
    actor.talking = true;
    game.player.talking = true;
    const p = actor.rig.group.position;
    game.player.heading = Math.atan2(p.x - game.player.pos.x, p.z - game.player.pos.z);
    game.player.sync();
  }
  const el = h('div.overlay.talk-overlay', { onclick: (e) => e.target === el && game.closeOverlay(el) }, h('div.talk', body));
  game.openOverlay(el, {
    onClose: () => {
      if (actor) actor.talking = false;
      game.player.talking = false;
      game.npcs?.refreshTag?.(actor || {});
    },
  });

  const act = (fn) => {
    const r = fn();
    if (r?.text) line = r.text;
    note = r?.perk || (r?.delta ? `${r.delta > 0 ? '+' : ''}${r.delta.toFixed(1)} friendship` : null);
    game.audio?.play(r?.ok === false ? 'error' : 'click');
    sub = null;
    render();
  };

  const render = () => {
    const score = rel.score(npc.id);
    const lvl = relLevel(score);
    const r = rel.rel(npc.id);
    const left = Math.max(0, S.maxPerDayPerNpc - (r.todayDay === sim.day ? r.today : 0));
    const nx = rel.nextStep(npc.id);
    const stage = rel.stageOf(npc.id);
    body.replaceChildren();
    body.append(
      h('div.talk-head', h('div.talk-avatar', npc.first[0]), h('div.grow', h('div.talk-name', npc.name), h('div.muted.small', `${npc.job} · ${PERSONALITY[npc.personality].label} · 관심사: ${npc.interests.slice(0, 2).map((i) => SKILL_BY_ID[i]?.name || i).join(', ')}`))),
      relBar(score),
      h('div.talk-line', line),
      note ? h('div.talk-note', note) : null,
    );
    if (sub === 'hang') {
      const ho = rel.hangoutOptions(npc.id);
      body.append(
        ho.reason ? h('div.muted', ho.reason) : null,
        (ho.options || []).map((k) => {
          const [label, icon, minutes, priceKey] = HANGOUTS[k];
          const cost = priceKey ? priceOf(sim, priceKey) * 2 : 0;
          return btn(`${icon}  ${label}  ·  ${minutes}분${cost ? `  ·  ${fmtMoney(cost)} (네가 내기)` : ''}`, async () => {
            let res;
            await game.fade(() => {
              res = rel.hangout(npc.id, k);
            });
            if (res.ok) {
              line = `함께 시간을 보냈습니다. 즐거운 시간이었습니다.`;
              note = `우정 +${res.delta.toFixed(1)}`;
            }
            sub = null;
            render();
          });
        }),
        btn('← 뒤로', () => ((sub = null), render()), 'small'),
      );
      return;
    }
    if (sub === 'wedding') {
      body.append(
        h('div.muted', `초대한 친구마다 조금씩 더 가까워집니다. ${npc.first}(은)는 어떤 것이든 좋아합니다.`),
        WEDDINGS.map((w) => btn(`${w.icon}  ${w.name}  ·  ${fmtMoney(rel.weddingCost(w))}  ·  하객 ${w.guests}명`, async () => {
          let res;
          await game.fade(() => {
            res = rel.wed(npc.id, w.id);
          });
          line = res.text;
          note = res.ok ? `친구 ${res.guests}명 참석 · 팔로워 +${res.followers}` : null;
          sub = null;
          render();
        })),
        btn('← 뒤로', () => ((sub = null), render()), 'small'),
      );
      return;
    }
    if (sub === 'gift') {
      body.append(
        GIFTS.map((g) => btn(`${g.icon}  ${g.name}  ·  ${fmtMoney(g.price)}`, () => act(() => rel.gift(npc.id, g.id)))),
        btn('← 뒤로', () => ((sub = null), render()), 'small'),
      );
      return;
    }
    body.append(
      h(
        'div.talk-actions',
        Object.entries(TALK_ACTIONS).map(([id, a]) => btn(`${a.icon} ${a.label}`, () => act(() => rel.talk(npc.id, id)), left ? '' : 'disabled')),
        btn('🤝 함께 놀기…', () => ((sub = 'hang'), render())),
        btn('🎁 선물 주기…', () => ((sub = 'gift'), render())),
        lvl >= 2 && !r.dating && !st.flags.partner ? btn('💘 데이트 신청', () => act(() => rel.askDate(npc.id))) : null,
        nx ? btn(`${nx.stage.icon} ${nx.stage.action}${nx.cost ? ` · ${fmtMoney(nx.cost)}` : ''}${nx.stage.wedding ? '…' : ''}`, () => (nx.stage.wedding ? ((sub = 'wedding'), render()) : act(() => rel.nextStage(npc.id))), nx.ok ? 'primary' : 'disabled') : null,
        lvl >= 3 && !st.home.owned && st.home.type !== 'couch' && !st.home.roommate && !rel.livesWith() ? btn('🏠 룸메이트 제안', () => (rel.makeRoommate(npc.id), (line = '"월세 나누자고? 좋아. 언제 이사하면 돼?"'), render())) : null,
      ),
      nx && !nx.ok ? h('div.muted.small', `${nx.stage.icon} 다음: ${nx.reason}`) : null,
      stage ? h('div.muted.small', `${stage.icon} ${stage.label}${r.dates ? ` · 데이트 ${r.dates}회` : ''}`) : null,
      h('div.row.between', h('span.muted.small', left ? `오늘 대화 ${left}번 남음` : `${npc.first}(은)는 가봐야 합니다. 내일 다시 대화하세요.`), btn('잘 가요', () => game.closeOverlay(el), 'small')),
    );
  };
  render();
  game.events.emit('talked', { npc });
  return el;
}
