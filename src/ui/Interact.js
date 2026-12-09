// What happens when the player presses E on furniture: sleep, eat, shower,
// relax, computer, wardrobe, work stations... plus the shift flow.
import { h, btn } from './dom.js';
import { dialog } from './Menus.js';
import { ACTIVITIES, doActivity, sleep, hoursUntil, homeComfort } from '../sim/Activities.js';
import { BALANCE } from '../data/balance.js';
import { OUTFITS, OUTFIT_BY_ID, hasComputer, wearOutfit } from '../data/items.js';
import { CAREER_BY_ID } from '../data/careers.js';
import { fmtClock, fmtHour } from '../core/Clock.js';
import { fmtMoney, clamp } from '../core/utils.js';
import { openService } from './Shops.js';
import { HUSTLES } from '../sim/Hustles.js';

const NEED_ICON = { energy: '⚡', hunger: '🍔', hygiene: '🚿', fun: '🎮', social: '💬', health: '❤️' };

/** Run a timed activity behind a quick fade and report what changed. */
export async function runActivity(game, id, opts = {}) {
  const st = game.state;
  const a = ACTIVITIES[id];
  const before = { ...st.needs };
  let res;
  await game.fade(() => {
    res = doActivity(game.sim, id, opts);
  });
  if (!res.ok) {
    game.events.emit('toast', { icon: '🚫', title: a.label, text: res.reason, kind: 'bad' });
    return res;
  }
  const parts = [];
  for (const k in a.needs) {
    const d = Math.round(st.needs[k] - before[k]);
    if (Math.abs(d) >= 3) parts.push(`${NEED_ICON[k]} ${d > 0 ? '+' : ''}${d}`);
  }
  game.events.emit('toast', { icon: a.icon, title: a.label, text: `${parts.join('  ')}${res.cost ? `  ·  ${fmtMoney(-res.cost)}` : ''}  ·  ${a.minutes}분`, kind: 'info' });
  game.audio?.play(res.cost ? 'cash' : 'click');
  game.events.emit('activityDone', { id });
  opts.then?.();
  return res;
}

/** Seat height of things you can sit on (sofas, chairs, stools, benches). */
/** The ticket machine: a single ride, or a 7-day unlimited pass. */
function openTickets(game) {
  const sim = game.sim;
  const cfg = game.city.cfg;
  const st = game.state;
  const fare = cfg.transit?.fare || 2.5;
  const weekly = Math.round(fare * 11.7);
  const has = (st.transitPass || 0) > sim.day;
  const el = dialog(game, {
    title: '🎫 Ticket machine',
    body: h(
      'div.menu-col',
      h('div.muted', has ? `무제한 승차권이 ${st.transitPass - sim.day}일 남았습니다. 찍고 타기만 하세요.` : `1회 이용료는 ${fmtMoney(fare)}입니다. 자주 탄다면? 7일 무제한 승차권은 약 12번만 타도 본전입니다.`),
      btn(`🎟️  7-day unlimited · ${fmtMoney(weekly)}`, () => {
        if (!sim.finance.spend(weekly, 'transit', `${cfg.transit?.name || '대중교통'} 7일 승차권`)) return;
        st.transitPass = Math.max(st.transitPass || 0, sim.day) + 7;
        game.audio?.play('cash');
        game.closeOverlay(el);
        game.events.emit('toast', { icon: '🎟️', title: '무제한 승차권', text: '7일 동안 모든 탑승이 무료입니다.', kind: 'good' });
      }),
      btn('취소', () => game.closeOverlay(el)),
    ),
  });
}

export const SEAT_H = { sofa: 0.44, armchair: 0.44, loveseat: 0.44, sectional: 0.44, designer_sofa: 0.44, beanbag: 0.3, dining_chair: 0.47, chair_basic: 0.47, office_chair: 0.5, bar_stool: 0.76, subway_seat: 0.46, platform_bench: 0.46 };

/** Entry point: player used a furniture interaction point inside an interior. */
export function useFurniture(game, point) {
  const { use, def, item } = point;
  const q = item.q ?? def.q ?? 1;
  const atHome = game.inside?.home;
  const simple = { shower: 'shower', bath: 'bath', cook: 'cook', tv: 'tv', game: 'game', relax: 'relax', music: 'music', piano: 'piano', paint: 'paint', read: 'read' };
  // sit down properly on the seat (and stay seated until you move)
  if (use === 'sit' || (use === 'relax' && SEAT_H[item.id] != null)) {
    game.sitOnItem(point, SEAT_H[item.id] ?? 0.46);
    if (use === 'sit') return;
  }
  if (use === 'sleep') return openSleep(game, q);
  if (use === 'eat') return openFridge(game, q);
  if (use === 'computer') return openComputer(game, q);
  if (use === 'wardrobe') return openWardrobe(game);
  if (use === 'service') return openService(game, game.inside.place, item.svc);
  if (use === 'work') return openShift(game, game.inside.place);
  if (use === 'board') return game.subway.board();
  if (use === 'unpack') return game.unpackBox(item);
  if (use === 'tickets') return openTickets(game);
  if (use === 'snack') return game.streetLife.openCart({ cart: 'newsstand' });
  if (use === 'workout') return useGym(game, q);
  if (simple[use]) {
    if (use === 'cook' && game.state.inventory.meals < 1) return game.events.emit('toast', { icon: '🧊', title: '요리할 재료가 없습니다', text: '먼저 장을 보세요. 지도에서 🛒를 찾으세요.', kind: 'bad' });
    return runActivity(game, simple[use], { q, atHome });
  }
}

function useGym(game, q) {
  const st = game.state;
  const day = game.sim.day;
  if (!game.inside?.home && st.flags.gymPassUntil < day) {
    const price = Math.round(BALANCE.prices.gymDay * (game.sim.city.priceIndex || 1));
    if (!game.sim.finance.spend(price, 'health', '헬스장 일일 이용권')) return;
    st.flags.gymPassUntil = day;
    game.events.emit('toast', { icon: '🎟️', title: '일일 이용권 구매', text: `${fmtMoney(price)} — 오늘은 마음껏 운동하세요. 자주 오신다면 회원권이 더 저렴합니다.`, kind: 'info' });
  }
  return runActivity(game, 'workout', { q });
}

export function openSleep(game, q) {
  const st = game.state;
  const rate = BALANCE.sleep.energyPerHour * q * homeComfort(st);
  const opt = (label, hours) => {
    hours = clamp(hours, BALANCE.sleep.minHours, BALANCE.sleep.maxHours);
    const gain = Math.min(100 - st.needs.energy, rate * hours);
    return btn(`${label}  ·  ${hours.toFixed(1)} h  ·  ⚡ +${Math.round(gain)}`, async () => {
      game.closeOverlay(el);
      let slept = hours;
      await game.fade(() => {
        slept = sleep(game.sim, hours, q);
      });
      const saved = game.saveNow(true);
      const hungry = slept < hours - 0.01;
      game.events.emit('toast', { icon: hungry ? '🍽️' : '🌅', title: `${fmtClock(st.time.total)}입니다`, text: hungry ? `${slept.toFixed(1)}시간 자다가 배고픔에 깼습니다. 뭔가 드세요!${saved ? ' 게임이 저장됐습니다.' : ''}` : `${hours.toFixed(1)}시간 잤습니다.${saved ? ' 게임이 저장됐습니다.' : ''}`, kind: hungry ? 'info' : 'good' });
      game.events.emit('slept', { hours: slept });
    });
  };
  const wake = [6, 7, 8, 9].map((hr) => [hr, hoursUntil(st, hr)]).filter(([, hrs]) => hrs >= 2 && hrs <= 12);
  const el = dialog(game, {
    title: '🛏️ Sleep',
    body: h(
      'div.menu-col',
      h('div.muted', `에너지 ${Math.round(st.needs.energy)}/100. 이 침대는 시간당 약 ${rate.toFixed(0)}의 에너지를 회복합니다${q > 1.1 ? '. 좋은 침대는 확실히 다릅니다' : ''}.`),
      wake.map(([hr, hrs]) => opt(`${fmtHour(hr)}까지 자기`, hrs)),
      opt('눈 붙이기', 1),
      opt('길게 낮잠', 3),
    ),
  });
}

function openFridge(game, q) {
  const st = game.state;
  const el = dialog(game, {
    title: '🧊 Fridge',
    body: h(
      'div.menu-col',
      h('div.muted', st.inventory.meals > 0 ? `음식 ${st.inventory.meals}인분이 있습니다.` : '비어 있습니다. 장을 보세요(지도의 🛒). 집밥이 외식보다 훨씬 쌉니다.'),
      btn('🥪  Quick meal  ·  15 min', () => (game.closeOverlay(el), runActivity(game, 'eat_home', { q, atHome: game.inside?.home })), st.inventory.meals > 0 ? '' : 'disabled'),
      h('div.muted.small', '레인지로 제대로 된 요리를 하세요. 더 든든하고 요리 스킬도 오릅니다.'),
    ),
  });
}

function openComputer(game, q) {
  const st = game.state;
  if (game.inside?.home && !hasComputer(st)) {
    dialog(game, { title: '🖥️ 책상', body: h('div', h('p', '책상은 있지만 컴퓨터가 없습니다.'), h('p.muted', '전자제품 매장(지도의 💻)에서 노트북을 사면 코딩 연습, 온라인 강의, 재택 프리랜스를 할 수 있습니다.')), buttons: [btn('확인', () => game.closeTop(), 'primary')] });
    return;
  }
  const act = (id) => btn(`${ACTIVITIES[id].icon}  ${ACTIVITIES[id].label}  ·  ${ACTIVITIES[id].minutes}분`, () => (game.closeOverlay(el), runActivity(game, id, { q, atHome: true })));
  // side hustles that need a computer
  const gig = (id) => {
    const why = game.sim.hustles.blocked(id);
    const [lo, hi] = game.sim.hustles.payRange(id);
    return btn(`${HUSTLES[id].icon}  ${HUSTLES[id].name}  ·  ${HUSTLES[id].minutes / 60} h  ·  ${fmtMoney(lo)}–${fmtMoney(hi)}`, async () => {
      game.closeOverlay(el);
      let res;
      await game.fade(() => {
        res = game.sim.hustles.run(id);
      });
      if (res) game.events.emit('toast', { icon: HUSTLES[id].icon, title: `${HUSTLES[id].name} done`, text: `+${fmtMoney(res.net)} after tax${res.followers ? ` · +${res.followers} followers` : ''}`, kind: 'good' });
    }, why ? 'disabled' : '');
  };
  const el = dialog(game, {
    title: '🖥️ Computer',
    body: h('div.menu-col', act('code_practice'), gig('freelance'), gig('stream'), act('browse'), btn('🎓  Online courses (Learn app)', () => (game.closeAllOverlays(), game.phone.open('learn')))),
  });
}

export function openWardrobe(game) {
  const st = game.state;
  const body = h('div.menu-col');
  const el = dialog(game, { title: '👚 Wardrobe', body, wide: true });
  const render = () => {
    const owned = ['starter', ...st.inventory.outfits];
    body.replaceChildren(
      h('div.muted', '옷차림은 면접 결과와 게시물 인기에 영향을 줍니다.'),
      ...owned.map((id) => {
        const o = OUTFIT_BY_ID[id];
        const on = (st.profile.outfit || 'starter') === id;
        return h(
          'div.slot',
          h('div.lrow-icon', o.icon),
          h('div.grow', h('div.slot-name', o.name), h('div.muted.small', `스타일 ${o.style} · ${o.desc}`)),
          on
            ? h('span.pill.trait', '착용 중')
            : btn('입기', () => {
                wearOutfit(st, id);
                game.setPlayerLook(st.profile.appearance);
                render();
              }, 'small primary'),
        );
      }),
      owned.length < 2 ? h('div.muted.small', `Buy more outfits at the clothing store (👕 on the map). ${OUTFITS.length - 1} to collect.`) : null,
    );
  };
  render();
  void el;
}

// ------------------------------------------------------------------ shifts
/** Company name for a career in the current city. */
export function employerName(game, careerId) {
  const type = CAREER_BY_ID[careerId].place;
  return game.city.places.find((p) => p.type === type)?.name || CAREER_BY_ID[careerId].name;
}

export function openShift(game, place) {
  const sim = game.sim;
  const j = game.state.job;
  const career = j ? CAREER_BY_ID[j.career] : null;
  if (!j || career.place !== place.type) {
    dialog(game, {
      title: `${place.icon} ${place.name}`,
      body: h('div', h('p', j ? '여기서 일하지 않습니다.' : '아직 여기 직원이 아닙니다.'), h('p.muted', '폰의 구직 앱에서 채용 중인 곳을 확인하세요.')),
      buttons: [btn('닫기', () => game.closeTop()), btn('구직 앱 열기', () => (game.closeAllOverlays(), game.phone.open('jobs')), 'primary')],
    });
    return;
  }
  const info = sim.jobs.shiftInfo();
  const range = `${fmtHour(info.start)}–${fmtHour(info.end)}`;
  const can = info.status === 'ready' || info.status === 'late';
  const text = {
    off: '주말입니다. 푹 쉬세요.',
    done: '오늘 근무는 끝났습니다. 내일 봬요.',
    early: `근무 시간은 ${range}입니다. 시작 1시간 전부터 올 수 있습니다.`,
    missed: `근무 시간이었습니다 (${range}). 지금은 너무 늦었습니다.`,
    ready: `근무 시간은 ${range}입니다. 준비됐나요?`,
    late: `You are ${Math.round(info.lateBy * 60)} minutes late (shift ${range}). You will be paid less and your manager noticed.`,
  }[info.status];
  const go = async (play) => {
    game.closeOverlay(el);
    const score = play ? await import('../minigames/index.js').then((m) => m.runMiniGame(game, career.minigame, j.level)) : null;
    let res;
    await game.fade(() => {
      res = sim.jobs.workShift(score);
    });
    if (res) shiftSummary(game, res);
  };
  const el = dialog(game, {
    title: `💼 ${sim.jobs.title()}`,
    body: h('div', h('p' + (info.status === 'late' ? '.bad' : ''), text), can ? h('p.muted', 'Play the mini-game for a better review (and bigger tips), or skip straight to the end of the shift.') : null),
    buttons: can ? [btn('건너뛰기', () => go(false)), btn('▶ 근무 시작', () => go(true), 'primary')] : [btn('확인', () => game.closeTop(), 'primary')],
  });
}

function shiftSummary(game, r) {
  const j = game.state.job;
  const perf = j ? clamp(j.perf, 0, 100) : 0;
  dialog(game, {
    title: r.fired ? '📦 Shift over' : r.promoted ? '🚀 Promoted!' : '✅ Shift complete',
    body: h(
      'div.col',
      h('div.kv', h('span.muted', '근무 시간'), h('span', r.hours.toFixed(1))),
      h('div.kv', h('span.muted', '다음 월급에 반영'), h('span.good', '+' + fmtMoney(r.gross))),
      r.tips ? h('div.kv', h('span.muted', 'Tips (cash today)'), h('span.good', '+' + fmtMoney(r.tips))) : null,
      h('div.kv', h('span.muted', '성과'), h('span.' + (r.perf >= 0 ? 'good' : 'bad'), (r.perf >= 0 ? '+' : '') + r.perf.toFixed(0))),
      j ? h('div', h('div.muted.small', `다음 평가까지 — ${Math.round(perf)}/100`), h('div.bar', h('div.bar-fill', { style: { width: perf + '%', background: 'var(--accent)' } }))) : null,
      r.late ? h('div.bad.small', '지각했습니다. 시작 후 20분 안에 도착하면 패널티가 없습니다.') : null,
      r.promoted ? h('div.good', `You are now ${r.promoted}.`) : null,
      r.raise ? h('div.good.small', r.blocked ? `연봉이 올랐습니다. 승진에는 아직 필요: ${r.blocked.join(', ')}.` : '연봉이 올랐습니다.') : null,
      r.fired ? h('div.bad', '성과가 너무 낮아 해고됐습니다.') : null,
    ),
    buttons: [btn('Continue', () => game.closeTop(), 'primary')],
  });
}
