// Contacts & Messages: everyone you have met, where they are right now, and
// your inbox (party invites, referrals, check-ins).
import { h, btn } from '../dom.js';
import { REL_ICONS, REL_LEVELS, relLevel, HANGOUTS } from '../../sim/Relationships.js';
import { PERSONALITY } from '../../data/npcs/index.js';
import { SKILL_BY_ID } from '../../data/archetypes.js';
import { priceOf } from '../../sim/Activities.js';
import { addNeed } from '../../sim/Needs.js';
import { hourOf, fmtDay } from '../../core/Clock.js';
import { fmtMoney } from '../../core/utils.js';
import { section, row, tabs, empty } from './widgets.js';
import { relBar } from '../Talk.js';

export const ContactsApp = {
  id: 'contacts',
  name: '연락처',
  icon: '💬',
  color: 'linear-gradient(135deg,#34c759,#1f9d6b)',
  tab: 'people',
  open: null,
  badge: (state) => state.messages.filter((m) => !m.read).length,
  render(root, { game, sim, state, refresh }) {
    const rel = sim.rel;
    root.append(
      tabs(
        [
          ['people', '사람들'],
          ['inbox', `메시지${state.messages.some((m) => !m.read) ? ' •' : ''}`],
        ],
        this.tab,
        (t) => ((this.tab = t), (this.open = null), refresh()),
      ),
    );
    if (this.tab === 'inbox') return this.inbox(root, game, sim, state, refresh);
    if (this.open) return this.person(root, game, sim, state, refresh);

    const known = rel.known(0);
    if (!known.length) {
      root.append(empty('아직 연락처가 없습니다. 동네에서 이름표가 뜬 사람에게 다가가 E를 눌러 인사하세요.'));
      return;
    }
    root.append(h('div.muted.small', `${rel.friendCount(2)} friends · ${rel.friendCount(3)} best friends · ${known.length} people met`));
    root.append(
      h(
        'div.sec',
        known.map((n) => {
          const s = rel.score(n.id);
          return row({ icon: REL_ICONS[relLevel(s)], title: n.name, sub: `${n.job} · ${n.away ? (rel.inTown(n) ? `📍 오늘 ${state.trip?.cityId === n.away ? n.awayName : '이 도시'}에 와 있습니다` : `📍 ${n.awayName} · 장거리`) : game.npcs.whereText(n)}`, right: Math.round(s), onclick: () => ((this.open = n.id), refresh()) });
        }),
      ),
    );
  },

  person(root, game, sim, state, refresh) {
    const rel = sim.rel;
    const n = rel.npc(this.open);
    const r = rel.rel(n.id);
    const lvl = relLevel(r.score);
    const texted = r.textDay === sim.day;
    const ho = rel.hangoutOptions(n.id);
    root.append(
      btn('‹ All contacts', () => ((this.open = null), refresh()), 'small'),
      h('div.card.hero', h('div.big', n.name), h('div.muted.small', `${n.job} · ${PERSONALITY[n.personality].label} · ${n.age}세`), h('div.muted.small', `관심사: ${n.interests.map((i) => SKILL_BY_ID[i]?.name || i).join(', ')}`), relBar(r.score), rel.stageOf(n.id) ? h('div.small', `${rel.stageOf(n.id).icon} ${rel.stageOf(n.id).label}${rel.nextStep(n.id) ? ` · 다음: ${rel.nextStep(n.id).stage.action}${rel.nextStep(n.id).ok ? ' (직접 만나서 물어보세요)' : ` — ${rel.nextStep(n.id).reason}`}` : ''}`) : null),
      n.away ? row({ icon: '📍', title: `${n.awayName}에 거주`, sub: rel.inTown(n) ? `오늘 같은 도시에 있습니다. 의미 있는 시간을 보내세요.` : '이제 장거리입니다. 문자와 전화가 우정을 지킵니다. 멀어진 우정은 더 빨리 흐려집니다.' }) : row({ icon: '📍', title: game.npcs.whereText(n), sub: '직접 찾아가야 제대로 대화할 수 있습니다.' }),
      section(
        '연락 유지하기',
        n.away
          ? btn(r.callDay === sim.day ? '✓ 오늘 통화함' : `📞  ${n.first}에게 전화 · 20분`, () => {
              if (!rel.call(n.id)) return;
              game.events.emit('toast', { icon: '📞', title: `${n.first}와(과) 긴 통화`, text: `${n.awayName}의 근황을 모두 나눴습니다. 시간 가는 줄 몰랐습니다.`, kind: 'good' });
              refresh();
            }, r.callDay === sim.day ? 'disabled' : '')
          : null,
        btn(texted ? '✓ 오늘 문자함' : '✉️  안부 문자 보내기', () => {
          r.textDay = sim.day;
          rel.add(n.id, 1.5);
          addNeed(sim, 'social', 4);
          refresh();
        }, texted ? 'disabled' : ''),
        ho.reason ? h('div.muted.small', ho.reason) : null,
        (ho.options || []).map((k) => {
          const [label, icon, minutes, priceKey] = HANGOUTS[k];
          const cost = priceKey ? priceOf(sim, priceKey) * 2 : 0;
          return btn(`${icon}  ${label}  ·  ${minutes}분${cost ? `  ·  ${fmtMoney(cost)}` : ''}`, async () => {
            game.phone.close();
            let res;
            await game.fade(() => {
              res = rel.hangout(n.id, k);
            });
            if (res.ok) game.events.emit('toast', { icon, title: `${n.first}와(과) ${label}`, text: `우정 +${res.delta.toFixed(1)}`, kind: 'good' });
          });
        }),
      ),
      lvl >= 2 ? h('div.tip', `💡 직접 만나 ${n.first}에게 일 얘기를 물어보세요. 친구는 추천, 할인, 팁을 줍니다.`) : h('div.tip', `💡 ${REL_LEVELS[2]} (50)에 도달하면 ${n.first}의 혜택이 열립니다.`),
    );
  },

  inbox(root, game, sim, state, refresh) {
    const rel = sim.rel;
    if (!state.messages.length) return root.append(empty('아직 메시지가 없습니다. 친구들이 문자를 보낼 것입니다.'));
    const hour = hourOf(state.time.total);
    for (const m of state.messages) {
      m.read = true;
      const n = rel.npc(m.from);
      const canParty = m.kind === 'party' && !m.used && m.day === sim.day;
      root.append(
        h(
          'div.card.msg',
          h('div.row.between', h('b', n ? n.name : '알 수 없음'), h('span.muted.small', fmtDay(m.day))),
          h('div', m.text),
          m.kind === 'party'
            ? m.used
              ? h('div.good.small', '다녀왔습니다. 좋은 밤이었습니다.')
              : canParty
                ? hour >= 17
                  ? btn('🎉 Go to the party (3 h)', async () => {
                      game.phone.close();
                      let res;
                      await game.fade(() => {
                        res = rel.attendParty(m);
                      });
                      if (res.ok) game.events.emit('toast', { icon: '🎉', title: '멋진 파티', text: `${res.met.length ? `${res.met.join(', ')}(을)를 만났습니다. ` : ''}팔로워 +${res.followers}.`, kind: 'good', long: true });
                    }, 'small primary')
                  : h('div.muted.small', '오늘 저녁 시작 — 오후 5시 이후에 오세요.')
                : h('div.muted.small', '초대가 만료됐습니다.')
            : m.kind === 'invite'
              ? m.used
                ? h('div.good.small', '다녀왔습니다. 먼 길 가치가 있었습니다.')
                : m.until >= sim.day
                  ? state.trip?.cityId === m.city
                    ? h('div.muted.small', '이미 여기 있습니다. 초대를 받으려면 집에 갔다가 다시 오세요.')
                    : btn(`🛫 여행 계획 · 공항까지 GPS (${m.until - sim.day}일 남음)`, () => {
                        if (game.city.placeById.airport) game.map.setWaypoint(game.city.placeById.airport);
                        game.phone.close();
                        game.events.emit('toast', { icon: '🛫', title: '목적지 설정됨', text: `공항에서 ${n.awayName}(으)로 가세요. 첫 호텔 숙박은 ${n.first}가 부담합니다.`, kind: 'info' });
                      }, 'small primary')
                  : h('div.muted.small', '초대가 만료됐습니다.')
              : m.kind === 'visitor'
                ? m.day === sim.day && n
                  ? btn(`👋 ${n.first} 만나기`, () => ((this.tab = 'people'), (this.open = n.id), refresh()), 'small primary')
                  : h('div.muted.small', `${n ? n.first : '그 사람'}(은)는 돌아갔습니다.`)
                : null,
        ),
      );
    }
  },
};
