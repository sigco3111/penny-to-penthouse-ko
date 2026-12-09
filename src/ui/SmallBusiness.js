// Counter service for the neighbourhood businesses (data/shops.js): one menu
// renderer for bars, clubs, delis, pizzerias, pharmacies, barbers, cinemas...
import { h, btn } from './dom.js';
import { dialog } from './Menus.js';
import { SHOP_TYPES } from '../data/shops.js';
import { HAIR_STYLES, HAIR_COLORS, FACIAL_HAIR, label } from '../characters/Customization.js';
import { addNeed } from '../sim/Needs.js';
import { mod, addSkill } from '../sim/Player.js';
import { openService } from './Shops.js';
import { LearnApp } from './Phone/Learn.js';
import { fmtMoney } from '../core/utils.js';

const NEED_ICON = { hunger: '🍔', energy: '⚡', hygiene: '🚿', fun: '🎮', social: '💬', health: '❤️' };
const fx = (needs) =>
  Object.entries(needs)
    .map(([k, v]) => `${NEED_ICON[k] || k} ${v > 0 ? '+' : ''}${v}`)
    .join('  ');

const GREETING = {
  food: '맛있는 냄새가 나네요. 뭘로 드릴까요?',
  night: '음악은 크고 조명은 어둡습니다.',
  shop: '천천히 둘러보세요.',
  service: '어서 오세요! 다음 손님?',
  fun: '표를 뽑고 즐기세요.',
};

export function minorService(game, place, body, refresh) {
  const t = SHOP_TYPES[place.type];
  const sim = game.sim;
  const pm = (sim.city.priceIndex || 1) * mod(game.state, 'priceMul');
  body.append(h('div.muted', GREETING[t.cat] || ''));
  for (const it of t.menu) {
    const price = Math.round(it.price * pm * 100) / 100;
    body.append(
      h(
        'div.slot',
        h('div.lrow-icon', it.icon),
        h('div.grow', h('div.slot-name', it.name), h('div.muted.small', [it.minutes ? `${it.minutes}분` : '', fx(it.needs)].filter(Boolean).join('  ·  '))),
        btn(price ? fmtMoney(price) : '무료', () => buy(game, place, it, price), 'small primary'),
      ),
    );
  }
  void refresh;
}

function buy(game, place, it, price) {
  const sim = game.sim;
  const st = game.state;
  if (it.special === 'books') {
    game.closeTop();
    LearnApp.tab = 'books';
    game.phone.open('learn');
    return;
  }
  if (it.special === 'haircut') return chooseHair(game, place, it, price);
  if (it.special === 'dealer') {
    game.closeTop();
    return openService(game, place, 'dealer');
  }
  if (price && !sim.finance.spend(price, it.needs.hunger ? 'food' : 'fun', `${it.name} · ${place.name}`)) return;
  game.closeTop();
  let line = it.line;
  if (it.special === 'gift') st.inventory.gifts = (st.inventory.gifts || 0) + 1;
  if (it.xp) for (const k in it.xp) addSkill(sim, k, it.xp[k]);
  if (it.special === 'bike') st.bike = { model: it.bike };
  if (it.special === 'lottery') {
    const r = sim.rng();
    const win = r < 0.002 ? 1000 : r < 0.02 ? 100 : r < 0.12 ? 10 : r < 0.3 ? 2 : 0;
    if (win) sim.finance.earn(win, 'gift', '즉석 복권 당첨');
    line = win >= 100 ? `🎉 당첨! ${fmtMoney(win)}! 직원이 종을 울립니다.` : win ? `${fmtMoney(win)} 당첨. 은퇴는 아직 멀었습니다.` : '꽝. 마지막 칸이 아쉬웠습니다.';
  }
  if (it.special === 'popularity') {
    st.social.followers += 250 + Math.round(sim.rng() * 500);
    st.social.parties = (st.social.parties || 0) + 1;
    sim.social.recompute();
  }
  const run = () => {
    if (it.minutes) sim.advance(it.minutes, { noCollapse: true });
    for (const k in it.needs) addNeed(sim, k, it.needs[k]);
    game.audio?.play(price ? 'cash' : 'success');
    game.events.emit('toast', { icon: it.icon, title: it.name, text: line, kind: 'good' });
    game.events.emit('activityDone', { id: it.id, place: place.type });
  };
  if (it.minutes >= 20) game.fade(run);
  else run();
}

/** Barber: pick a new hairstyle (and beard) before the cut. */
function chooseHair(game, place, it, price) {
  const sim = game.sim;
  const look = { ...game.state.profile.appearance };
  const body = h('div.menu-col');
  const el = dialog(game, { title: `✂️ ${place.name}`, body, wide: true });
  const render = () => {
    body.replaceChildren(
      h('div.muted', '"What are we doing today?"'),
      h('div.sec-title', '스타일'),
      h('div.chips', HAIR_STYLES.map((s) => h('button.chip' + (look.hair === s ? '.active' : ''), { onclick: () => ((look.hair = s), render()) }, label(s)))),
      h('div.sec-title', '색상'),
      h('div.swatches', HAIR_COLORS.map((c) => h('button.swatch' + (look.hairColor === c ? '.active' : ''), { style: { background: c }, onclick: () => ((look.hairColor = c), render()) }))),
      h('div.sec-title', '수염'),
      h('div.chips', FACIAL_HAIR.map((s) => h('button.chip' + (look.facial === s ? '.active' : ''), { onclick: () => ((look.facial = s), render()) }, label(s)))),
      btn(`Get the cut · ${fmtMoney(price)}`, () => {
        if (!sim.finance.spend(price, 'shopping', `헤어컷 · ${place.name}`)) return;
        game.closeOverlay(el);
        game.closeTop();
        game.fade(() => {
          sim.advance(it.minutes, { noCollapse: true });
          for (const k in it.needs) addNeed(sim, k, it.needs[k]);
          game.state.profile.appearance = look;
          game.setPlayerLook(look);
          game.events.emit('toast', { icon: '💈', title: '새 머리', text: it.line, kind: 'good' });
        });
      }, 'primary'),
    );
  };
  render();
}

/** The school office: volunteer, talk at career day, buy at the bake sale. */
export function schoolService(game, place, body) {
  const sim = game.sim;
  const st = game.state;
  const day = sim.day;
  const done = (key) => st.flags[key] === day;
  const act = (key, minutes, needs, line, after) => {
    game.closeTop();
    game.fade(() => {
      sim.advance(minutes, { noCollapse: true });
      for (const k in needs) addNeed(sim, k, needs[k]);
      st.flags[key] = day;
      after?.();
      game.events.emit('toast', { icon: '🏫', title: place.name, text: line, kind: 'good', long: true });
    });
  };
  body.append(h('div.muted', '학교 사무실은 커피와 크레용 냄새가 납니다. 문 옆에 자원봉사 신청서가 붙어 있습니다.'));
  body.append(
    btn(done('volunteerDay') ? '📚  Reading buddy (done today)' : '📚  Volunteer as a reading buddy  ·  2 h', () => {
      if (done('volunteerDay')) return;
      act('volunteerDay', 120, { social: 14, fun: 8 }, '수줍은 2학년 아이가 용 이야기 한 챕터를 통째로 읽어줍니다. 둘 다 내내 웃었습니다.', () => (st.stats.volunteered = (st.stats.volunteered || 0) + 1));
    }),
  );
  if (st.job) {
    body.append(
      btn(done('careerDay') ? '🎤  Career day talk (done today)' : '🎤  Give a career day talk  ·  1 h', () => {
        if (done('careerDay')) return;
        act('careerDay', 60, { social: 10, fun: 6 }, '스무 개의 손이 질문하느라 번쩍 올라갑니다. 한 아이는 크면 당신 같은 일을 하고 싶답니다.', () => {
          st.social.followers += 40;
          st.stats.volunteered = (st.stats.volunteered || 0) + 1;
        });
      }),
    );
  }
  body.append(
    btn(`🍪  Buy cookies at the bake sale  ·  ${fmtMoney(Math.round(4 * (sim.city.priceIndex || 1)))}`, () => {
      if (!sim.finance.spend(Math.round(4 * (sim.city.priceIndex || 1)), 'food', '학교 바자회')) return;
      addNeed(sim, 'hunger', 8);
      addNeed(sim, 'fun', 5);
      game.events.emit('toast', { icon: '🍪', title: '바자회', text: '초코칩 쿠키, 살짝 탔지만 완벽합니다. 수익금은 학교 도서관에 갑니다.', kind: 'good' });
    }),
  );
}
