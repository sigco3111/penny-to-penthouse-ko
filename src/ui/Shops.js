// Counter services: café, restaurant, grocery, clothing, electronics, gym,
// hospital, bar... Later phases plug extra services in through SERVICES.
import { h, btn, tolerant } from './dom.js';
import { dialog } from './Menus.js';
import { ACTIVITIES, priceOf, GROCERY_PACKS, buyGroceries, foodBank, foodBankBlock } from '../sim/Activities.js';
import { BALANCE } from '../data/balance.js';
import { OUTFITS, ELECTRONICS, wearOutfit } from '../data/items.js';
import { PLACE_TYPES } from '../data/placeTypes.js';
import { CAREER_BY_ID } from '../data/careers.js';
import { mod } from '../sim/Player.js';
import { VIP_POPULARITY } from '../sim/Popularity.js';
import { PROGRAM_BY_ID } from '../data/courses.js';
import { LearnApp } from './Phone/Learn.js';
import { HomesApp } from './Phone/Homes.js';
import { FURNITURE, FURNITURE_CATS } from '../data/furniture.js';
import { furnitureBlurb, furniturePrice } from '../build/BuildMode.js';
import { VEHICLES, VEHICLE_BY_ID, CAR } from '../data/vehicles.js';
import { fmtMoney } from '../core/utils.js';
import { runActivity, openShift } from './Interact.js';
import { shelterService } from './Pets.js';
import { minorService, schoolService } from './SmallBusiness.js';
import { flightsService, hotelService } from './Travel.js';

/** A purchasable row. */
function item(icon, title, sub, price, onBuy, opts = {}) {
  return h(
    'div.slot',
    h('div.lrow-icon', icon),
    h('div.grow', h('div.slot-name', title), sub ? h('div.muted.small', sub) : null),
    opts.owned ? h('span.pill.trait', opts.owned) : btn(price ? fmtMoney(price) : opts.label || 'Free', onBuy, 'small primary'),
  );
}

/** Friends-and-family discount earned through a friend who works at this kind of shop. */
const disc = (game, place) => game.state.flags.discounts?.[place.type] || 1;
const discNote = (game, place) => (disc(game, place) < 1 ? h('div.good.small', '⭐ Friends-and-family discount applied: 15% off.') : null);

const effects = (id) =>
  Object.entries(ACTIVITIES[id].needs)
    .map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`)
    .join(' · ');

/**
 * Service renderers. Each gets (game, place, body, refresh) and fills `body`.
 * Other modules add entries (college, real estate, dealer, furniture...).
 */
export const SERVICES = {
  cafe(game, place, body) {
    const d = disc(game, place);
    const act = (id) => item(ACTIVITIES[id].icon, ACTIVITIES[id].label, effects(id), priceOf(game.sim, ACTIVITIES[id].price, d), () => (game.closeTop(), runActivity(game, id, { discount: d })));
    body.append(h('div.muted', '갓 내린 커피, 빠르게.'), discNote(game, place), act('coffee'), act('pastry'), act('cafe_meal'));
  },
  restaurant(game, place, body) {
    const act = (id) => item(ACTIVITIES[id].icon, ACTIVITIES[id].label, effects(id), priceOf(game.sim, ACTIVITIES[id].price), () => (game.closeTop(), runActivity(game, id)));
    body.append(h('div.muted', '한 분이세요? 이쪽으로요.'), act('restaurant_meal'), act('fancy_dinner'));
  },
  bar(game, place, body) {
    const act = (id) => item(ACTIVITIES[id].icon, ACTIVITIES[id].label, effects(id), priceOf(game.sim, ACTIVITIES[id].price), () => (game.closeTop(), runActivity(game, id)));
    const st = game.state;
    const vip = st.social.popularity >= VIP_POPULARITY;
    body.append(
      h('div.muted', '밤은 아직 이릅니다.'),
      act('drink'),
      act('mocktail'),
      item('⭐', 'VIP 테이블', vip ? '재미 +38 · 사교 +30 · 주목받기' : `유명인 전용 (인기도 ${VIP_POPULARITY}+). 내 인기도: ${Math.round(st.social.popularity)}`, priceOf(game.sim, 'fancyDinner'), async () => {
        if (!game.sim.finance.spend(priceOf(game.sim, 'fancyDinner'), 'fun', 'VIP 테이블')) return;
        game.closeTop();
        await game.fade(() => game.sim.advance(120, { rates: { fun: 19, social: 15, energy: -3 }, noCollapse: true }));
        const gain = Math.round(30 + st.social.followers * 0.01);
        st.social.followers += gain;
        game.events.emit('toast', { icon: '⭐', title: 'VIP의 밤', text: `사람들이 주목했습니다. 팔로워 +${gain}.`, kind: 'good' });
      }, { owned: vip ? null : '🔒 VIP' }),
    );
  },
  grocery(game, place, body, refresh) {
    const st = game.state;
    const pi = (game.sim.city.priceIndex || 1) * mod(st, 'priceMul') * disc(game, place);
    body.append(
      discNote(game, place),
      h('div.muted', `You have ${st.inventory.meals} portions at home. A home-cooked meal costs a fraction of eating out.`),
      item('🥫', '푸드뱅크 상자', foodBankBlock(game.sim) || '6인분, 무료 — 아무것도 묻지 않습니다', 0, () => {
        if (foodBank(game.sim)) {
          game.events.emit('toast', { icon: '🥫', title: '푸드뱅크 상자', text: '버틸 수 있게 6인분을 드립니다. 힘든 주는 누구에게나 옵니다.', kind: 'good' });
          refresh();
        }
      }, { owned: foodBankBlock(game.sim) ? '—' : null, label: '가져가기' }),
      GROCERY_PACKS.map(([id, label, n, price]) =>
        item('🛍️', label, `${n}인분 · 1끼당 ${fmtMoney((price * pi) / n)}`, Math.round(price * pi), () => {
          if (buyGroceries(game.sim, id, disc(game, place))) {
            game.audio?.play('cash');
            refresh();
          }
        }),
      ),
    );
  },
  clothing(game, place, body, refresh) {
    const st = game.state;
    const pm = mod(st, 'priceMul') * (game.sim.city.priceIndex || 1) * disc(game, place);
    body.append(
      discNote(game, place),
      h('div.muted', '좋은 옷은 면접에 도움이 되고 게시물 인기도 올려줍니다. 옷장에서 언제든 갈아입을 수 있습니다.'),
      OUTFITS.filter((o) => o.price > 0).map((o) => {
        const owned = st.inventory.outfits.includes(o.id);
        return item(o.icon, o.name, `Style ${o.style} · ${o.desc}`, Math.round(o.price * pm), () => {
          if (!game.sim.finance.spend(Math.round(o.price * pm), 'shopping', o.name)) return;
          st.inventory.outfits.push(o.id);
          st.flags.newOutfit = true;
          wearOutfit(st, o.id);
          game.setPlayerLook(st.profile.appearance);
          game.audio?.play('cash');
          game.events.emit('toast', { icon: o.icon, title: `${o.name} 구매`, text: '지금 입고 있습니다.', kind: 'good' });
          game.events.emit('boughtOutfit', { id: o.id });
          refresh();
        }, { owned: owned ? (st.profile.outfit === o.id ? '착용 중' : '보유') : null });
      }),
    );
  },
  electronics(game, place, body, refresh) {
    const st = game.state;
    const pm = mod(st, 'priceMul') * disc(game, place);
    body.append(
      discNote(game, place),
      h('div.muted', '쓰기만 하면 본전 뽑는 도구들.'),
      ELECTRONICS.map((e) =>
        item(e.icon, e.name, e.desc, Math.round(e.price * pm), () => {
          if (!game.sim.finance.spend(Math.round(e.price * pm), 'shopping', e.name)) return;
          st.inventory.items[e.id] = 1;
          game.audio?.play('cash');
          game.events.emit('toast', { icon: e.icon, title: `${e.name} 구매`, text: '집으로 배송됐습니다.', kind: 'good' });
          refresh();
        }, { owned: st.inventory.items[e.id] ? '보유' : null }),
      ),
    );
  },
  hospital(game, place, body) {
    const st = game.state;
    body.append(
      h('div.muted', `건강 ${Math.round(st.needs.health)}/100. ${st.job && st.job.level >= 2 ? '회사 보험이 진료비 일부를 부담합니다.' : ''}`),
      item('🩺', '진료 받기', '건강 +45 · 45분', priceOf(game.sim, 'doctorVisit', st.job && st.job.level >= 2 ? 0.4 : 1), () => (game.closeTop(), runActivity(game, 'doctor', { discount: st.job && st.job.level >= 2 ? 0.4 : 1 }))),
    );
  },
  gym(game, place, body, refresh) {
    const st = game.state;
    const pi = game.sim.city.priceIndex || 1;
    const member = st.bills.subscriptions.some((s) => s.id === 'gym');
    const day = game.sim.day;
    body.append(
      h('div.muted', '아무 기구나 써서 운동 스킬을 기르세요. 샤워는 회원과 일일 이용권 소지자 무료.'),
      item('🎟️', '일일 이용권', '오늘 무제한 운동', Math.round(BALANCE.prices.gymDay * pi), () => {
        if (!game.sim.finance.spend(Math.round(BALANCE.prices.gymDay * pi), 'health', 'Gym day pass')) return;
        st.flags.gymPassUntil = day;
        refresh();
      }, { owned: member ? '회원' : st.flags.gymPassUntil >= day ? '오늘 이용 가능' : null }),
      member
        ? item('💳', '월 회원권', '월 청구서에 포함', 0, () => {
            st.bills.subscriptions = st.bills.subscriptions.filter((s) => s.id !== 'gym');
            st.flags.gymPassUntil = day;
            refresh();
          }, { label: '해지' })
        : item('💳', '월 회원권', '한 달에 4번부터는 이게 더 저렴', Math.round(BALANCE.prices.gymMonth * pi), () => {
            if (!game.sim.finance.spend(Math.round(BALANCE.prices.gymMonth * pi), 'health', 'Gym membership (first month)')) return;
            st.bills.subscriptions.push({ id: 'gym', label: '헬스장 회원권', amount: Math.round(BALANCE.prices.gymMonth * pi), cat: 'health' });
            st.flags.gymPassUntil = 1e9;
            refresh();
          }),
    );
  },
  college(game, place, body) {
    const edu = game.sim.edu;
    const en = game.state.education.enrolled;
    if (en) {
      const p = PROGRAM_BY_ID[en.id];
      const block = edu.classBlock();
      body.append(
        h('div.card', h('b', `${p.icon} ${p.name}`), h('div.bar', h('div.bar-fill', { style: { width: (en.done / p.sessions) * 100 + '%', background: 'var(--accent)' } })), h('div.muted.small', `${en.done} of ${p.sessions} classes attended`)),
        btn(`📖  오늘 수업 참석  ·  ${p.hours}시간`, async () => {
          game.closeTop();
          let r;
          await game.fade(() => {
            r = edu.attendClass();
          });
          if (r && !r.finished) game.events.emit('toast', { icon: p.icon, title: '수업 참석 완료', text: `${r.total} 중 ${r.done} 완료. 내일 봬요.`, kind: 'good' });
        }, 'primary' + (block ? ' disabled' : '')),
        block ? h('div.muted.small', block) : null,
      );
    } else body.append(h('div.muted', '학위와 자격증은 모든 커리어의 정상을 열어줍니다. 등록할 과정을 고르세요.'));
    body.append(
      btn('🎓  Browse programmes', () => {
        game.closeAllOverlays();
        LearnApp.tab = 'college';
        game.phone.open('learn');
      }),
    );
  },
  furniture(game, place, body, refresh) {
    const st = game.state;
    const d = disc(game, place);
    const stash = (st.inventory.furniture ||= {});
    SERVICES._furnCat ||= 'bed';
    body.append(
      discNote(game, place),
      h('div.muted', 'Bought pieces are delivered to your storage. Place them at home in build mode (press B inside).'),
      h('div.chips', FURNITURE_CATS.map(([id, label, icon]) => h('button.chip' + (SERVICES._furnCat === id ? '.active' : ''), { onclick: () => ((SERVICES._furnCat = id), refresh()) }, `${icon} ${label}`))),
      FURNITURE.filter((f) => f.cat === SERVICES._furnCat && !f.shop).map((f) =>
        item('📦', `${f.name}${stash[f.id] ? ` (창고에 ${stash[f.id]}개)` : ''}`, furnitureBlurb(f), furniturePrice(game, f, d), () => {
          if (!game.sim.finance.spend(furniturePrice(game, f, d), 'shopping', `가구 — ${f.name}`)) return;
          stash[f.id] = (stash[f.id] || 0) + 1;
          game.audio?.play('cash');
          refresh();
        }),
      ),
    );
  },
  dealer(game, place, body, refresh) {
    const st = game.state;
    const garage = game.sim.garage;
    SERVICES._carColor ||= {};
    body.append(
      discNote(game, place),
      h('div.muted', '차가 있으면 도시 전체가 5분 거리이고 라이드셰어 근무도 가능합니다. 월 보험료와 연료비는 기억하세요.'),
      st.vehicles.length
        ? h(
            'div.sec',
            h('div.sec-title', '내 차'),
            st.vehicles.map((v) =>
              item(VEHICLE_BY_ID[v.model].icon, VEHICLE_BY_ID[v.model].name, `가치 ${fmtMoney(v.value)} · 유지비 월 ${fmtMoney(garage.upkeep(v))}`, garage.sellValue(v), () => {
                const got = garage.sell(v.id);
                game.events.emit('toast', { icon: '🏷️', title: '차량 판매', text: `대출 상환 후 ${fmtMoney(got)}.`, kind: 'info' });
                refresh();
              }, { label: `${fmtMoney(garage.sellValue(v))}에 판매` }),
            ),
          )
        : null,
      h('div.sec-title', '전시장'),
      VEHICLES.map((d) => {
        const color = SERVICES._carColor[d.id] || d.colors[0];
        const q = garage.quote(d.id, CAR.minDown);
        const buy = (pay) => {
          const r = garage.buy(d.id, color, pay);
          if (!r.ok) return game.events.emit('toast', { icon: '🚗', title: 'Could not buy', text: r.reason, kind: 'bad', long: true });
          game.audio?.play('cash');
          game.closeTop();
        };
        return h(
          'div.card.job',
          h('div.row.between', h('b', `${d.icon} ${d.name}`), h('b', fmtMoney(q.price))),
          h('div.muted.small', `${d.desc} 최고 속도 ${Math.round(d.top * 2.237)} mph · 유지비 월 ${fmtMoney(Math.round(d.upkeep * (game.sim.city.priceIndex || 1)))} · 스타일 ${d.style}`),
          h('div.row', h('div.swatches.grow', d.colors.map((c) => h('button.swatch' + (c === color ? '.active' : ''), { style: { background: c }, onclick: () => ((SERVICES._carColor[d.id] = c), refresh()) }))), btn(`할부 · 계약금 ${fmtMoney(q.down)} + 월 ${fmtMoney(q.payment)}`, () => buy('loan'), 'small' + (q.approved && st.money.checking >= q.down ? '' : ' disabled')), btn('구매', () => buy('cash'), 'small primary' + (st.money.checking >= q.price ? '' : ' disabled'))),
          q.approved ? null : h('div.bad.small', `할부 심사: ${q.reason}`),
        );
      }),
    );
  },
  realestate(game) {
    game.closeTop();
    HomesApp.tab = 'buy';
    game.phone.open('homes');
  },
  shelter: shelterService,
  minor: minorService,
  school: schoolService,
  flights: flightsService,
  hotel: hotelService,
  mall(game, place, body) {
    body.append(h('div.muted', '3개 층의 쇼핑. 안쪽의 패션 매장, 테크 매장, 푸드코트로 가 보세요.'));
  },
  bank(game) {
    game.closeTop();
    game.phone.open('bank');
  },
};

/** Open the counter dialog for a place. */
export function openService(game, place, svcOverride) {
  const meta = PLACE_TYPES[place.type];
  const service = svcOverride || meta.service;
  // workplaces without a shop: go straight to the shift dialog
  if (service === 'work') return openShift(game, place);
  const body = tolerant(h('div.menu-col'));
  const el = dialog(game, { title: `${place.icon} ${place.name}`, body, wide: true });
  const refresh = () => {
    body.replaceChildren();
    const fn = SERVICES[service];
    if (fn) fn(game, place, body, refresh);
    else body.append(h('div.muted', '지금은 카운터에 아무도 없습니다. 나중에 다시 오세요.'));
    // staff entrance for people who work here
    const j = game.state.job;
    if (meta.career && j && CAREER_BY_ID[j.career].place === place.type) body.append(btn('💼  근무 시작', () => (game.closeOverlay(el), openShift(game, place)), 'primary'));
    else if (meta.career) body.append(h('div.muted.small', `채용 중: 이곳의 ${CAREER_BY_ID[meta.career]?.name || '공개'} 직무는 구직 앱을 확인하세요.`));
  };
  refresh();
  return el;
}
