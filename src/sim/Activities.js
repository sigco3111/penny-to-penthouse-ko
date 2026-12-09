// Everyday activities (eat, shower, sleep, relax, work out, buy a coffee...).
// Pure sim code, used by the game UI and by the headless balance simulation.
import { BALANCE } from '../data/balance.js';
import { HOME_BY_ID } from '../data/homes.js';
import { mod, addSkill } from './Player.js';
import { minuteOfDay } from '../core/Clock.js';

// minutes: time taken · needs: total change · xp: skill gains · price: key in BALANCE.prices
// meals: home-cooked portions used · cat: finance category · home: gets the home comfort bonus
export const ACTIVITIES = {
  shower: { label: '샤워', icon: '🚿', minutes: 20, needs: { hygiene: 78 }, home: true },
  bath: { label: '목욕', icon: '🛁', minutes: 45, needs: { hygiene: 90, fun: 14, energy: 4 }, home: true },
  eat_home: { label: '간단한 식사', icon: '🥪', minutes: 15, needs: { hunger: 40 }, meals: 1, home: true },
  cook: { label: '제대로 요리하기', icon: '🍳', minutes: 45, needs: { hunger: 64, fun: 6 }, meals: 1, xp: { cooking: 0.22 }, home: true },
  tv: { label: 'TV 보기', icon: '📺', minutes: 60, needs: { fun: 24, energy: 2 }, home: true },
  game: { label: '비디오 게임', icon: '🎮', minutes: 60, needs: { fun: 34, energy: -2 }, home: true },
  relax: { label: '휴식', icon: '🛋️', minutes: 45, needs: { fun: 12, energy: 7 }, home: true },
  music: { label: '음악 감상', icon: '🎵', minutes: 30, needs: { fun: 15 }, home: true },
  piano: { label: '피아노 연주', icon: '🎹', minutes: 60, needs: { fun: 20 }, xp: { creativity: 0.3 }, home: true },
  paint: { label: '그림 그리기', icon: '🎨', minutes: 90, needs: { fun: 16, energy: -3 }, xp: { creativity: 0.4 }, home: true },
  read: { label: '독서', icon: '📖', minutes: 60, needs: { fun: 12 }, home: true },
  workout: { label: '운동', icon: '🏋️', minutes: 60, needs: { energy: -16, hygiene: -22, fun: 6, health: 9 }, xp: { fitness: 0.36 } },
  browse: { label: '웹 서핑', icon: '🌐', minutes: 45, needs: { fun: 16 }, home: true },
  code_practice: { label: '코딩 연습', icon: '⌨️', minutes: 90, needs: { fun: -4, energy: -6 }, xp: { coding: 0.3 } },
  // paid things
  coffee: { label: '커피', icon: '☕', minutes: 10, price: 'coffee', needs: { energy: 16, fun: 3 }, cat: 'food' },
  pastry: { label: '페이스트리', icon: '🥐', minutes: 10, price: 'pastry', needs: { hunger: 18, fun: 3 }, cat: 'food' },
  cafe_meal: { label: '샌드위치와 수프', icon: '🥗', minutes: 25, price: 'cafeMeal', needs: { hunger: 52, fun: 4 }, cat: 'food' },
  restaurant_meal: { label: '저녁 식사', icon: '🍝', minutes: 50, price: 'restaurantMeal', needs: { hunger: 78, fun: 12, social: 4 }, cat: 'food' },
  fancy_dinner: { label: '테이스팅 메뉴', icon: '🥂', minutes: 80, price: 'fancyDinner', needs: { hunger: 95, fun: 26, social: 6 }, cat: 'food' },
  drink: { label: '칵테일', icon: '🍸', minutes: 30, price: 'barDrink', needs: { fun: 18, social: 7, energy: -3 }, cat: 'fun' },
  mocktail: { label: '하우스 레모네이드', icon: '🍋', minutes: 20, price: 'pastry', needs: { fun: 9, social: 4, hunger: 4 }, cat: 'fun' },
  doctor: { label: '병원 진료', icon: '🩺', minutes: 45, price: 'doctorVisit', needs: { health: 45 }, cat: 'health' },
  haircut: { label: '헤어컷', icon: '💇', minutes: 40, price: 'haircut', needs: { hygiene: 20, fun: 8 }, cat: 'shopping' },
};

/** Price of a BALANCE.prices entry in this city for this player. */
export function priceOf(sim, key, discount = 1) {
  const base = BALANCE.prices[key] ?? 0;
  return Math.round(base * (sim.city.priceIndex || 1) * mod(sim.state, 'priceMul') * discount * 100) / 100;
}

/** How well needs recover at home: home type comfort + trait. */
export function homeComfort(state) {
  return (HOME_BY_ID[state.home.type]?.comfort || 1) * mod(state, 'homeBonus');
}

/**
 * Do an activity. opts: { q (quality multiplier), atHome, free }
 * @returns { ok, reason?, minutes, cost }
 */
export function doActivity(sim, id, opts = {}) {
  const a = ACTIVITIES[id];
  const st = sim.state;
  if (!a) return { ok: false, reason: '알 수 없는 활동' };
  if (a.meals && st.inventory.meals < a.meals) return { ok: false, reason: '냉장고가 비었습니다. 먼저 식료품을 사세요.' };
  // too worn out for anything but rest: refuse rather than collapse halfway through
  const de = a.needs.energy || 0;
  const net = de - BALANCE.needs.decay.energy * 1.4 * (a.minutes / 60);
  if (net < 0 && st.needs.energy + net < 1.5) return { ok: false, reason: '너무 지쳤습니다. 먼저 잠을 자세요.' };
  let cost = 0;
  if (a.price && !opts.free) {
    cost = priceOf(sim, a.price, opts.discount || 1);
    if (!sim.finance.spend(cost, a.cat || 'other', a.label)) return { ok: false, reason: '돈이 부족합니다' };
  }
  if (a.meals) st.inventory.meals -= a.meals;
  const q = (opts.q || 1) * (a.home && opts.atHome ? homeComfort(st) : 1);
  const rates = {};
  for (const k in a.needs) {
    const v = a.needs[k];
    rates[k] = ((v > 0 ? v * q : v) / a.minutes) * 60;
  }
  sim.advance(a.minutes, { rates });
  if (a.xp) for (const k in a.xp) addSkill(sim, k, a.xp[k] * (opts.q || 1));
  return { ok: true, minutes: a.minutes, cost };
}

/** Sleep for `hours` in a bed of quality q. */
export function sleep(sim, hours, q = 1) {
  const B = BALANCE.sleep;
  hours = Math.max(B.minHours, Math.min(B.maxHours, hours));
  const rate = B.energyPerHour * q * homeComfort(sim.state);
  // a rumbling stomach wakes you before hunger can turn into an ER trip
  let slept = 0;
  while (slept < hours - 1e-6) {
    const step = Math.min(1, hours - slept);
    sim.advance(step * 60, { sleeping: true, rates: { energy: rate } });
    slept += step;
    if (sim.state.needs.hunger < 6 && hours - slept > 0.01) break;
  }
  return slept;
}

/** Hours from now until the next time the clock shows `hour` (0..24). */
export function hoursUntil(state, hour) {
  const now = minuteOfDay(state.time.total) / 60;
  let h = hour - now;
  if (h <= 0.25) h += 24;
  return h;
}

/** Grocery packs: [id, label, portions, base price]. */
export const GROCERY_PACKS = [
  ['basic', '기본 장바구니', 5, 22],
  ['week', '일주일 장보기', 14, 56],
  ['bulk', '대량 구매', 30, 108],
];

/**
 * Safety net: a free food-bank box when you are nearly broke, so an empty
 * wallet never turns into a starvation loop. Once every three days.
 */
export function foodBankBlock(sim) {
  const st = sim.state;
  if (st.money.checking + st.money.savings >= 60) return '전 재산 $60 미만인 분들을 위한 곳입니다.';
  if ((st.flags.foodBankDay ?? -9) > sim.day - 3) return '상자는 3일에 하나씩 나갑니다.';
  return null;
}
export function foodBank(sim) {
  if (foodBankBlock(sim)) return false;
  sim.state.flags.foodBankDay = sim.day;
  sim.state.inventory.meals += 6;
  return true;
}

export function buyGroceries(sim, packId, discount = 1) {
  const pack = GROCERY_PACKS.find((p) => p[0] === packId);
  if (!pack) return false;
  const price = Math.round(pack[3] * (sim.city.priceIndex || 1) * mod(sim.state, 'priceMul') * discount);
  if (!sim.finance.spend(price, 'food', `식료품 — ${pack[1]}`)) return false;
  sim.state.inventory.meals += pack[2];
  return true;
}
