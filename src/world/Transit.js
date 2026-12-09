// Getting around: transit stations (fare, fast travel between districts) and
// taxis / rideshare (pricier, door to door). Owning a car makes trips free.
import { h, btn } from '../ui/dom.js';
import { dialog } from '../ui/Menus.js';
import { BALANCE } from '../data/balance.js';
import { fmtMoney } from '../core/utils.js';
import { taxiRide, endTaxiRide, taxiArrive } from './TaxiRide.js';

/** Fare and minutes for a station-to-station ride. */
export function transitQuote(game, from, to) {
  const cfg = game.city.cfg;
  const dist = Math.hypot(from.x - to.x, from.z - to.z);
  return { fare: cfg.transit?.fare ?? BALANCE.prices.transitFare, minutes: Math.round(8 + dist / 28) };
}

/** Price and minutes for a taxi from where the player stands to a place. */
export function taxiQuote(game, place) {
  const p = game.playerMapPos();
  const dist = Math.hypot(p.x - place.x, p.z - place.z);
  const pi = game.city.cfg.priceIndex || 1;
  return { fare: Math.round((BALANCE.prices.taxiBase + (BALANCE.prices.taxiPerKm * dist) / 100) * pi), minutes: Math.round(4 + dist / 45), dist };
}

function travel(game, place, minutes, atBlack, afterPlace) {
  return game.fade(() => {
    atBlack?.();
    game.closeAllOverlays();
    game.vehicles?.exit(true);
    if (game.inside) game.leaveInterior(true);
    game.sim.advance(minutes, { rates: { energy: 1 } });
    game.placePlayerAt(place);
    afterPlace?.();
    game.events.emit('travelled', { place });
  });
}

/** E at a station: pick a destination. */
export function openStation(game, station, onPick = null) {
  const cfg = game.city.cfg;
  const others = game.city.places.filter((p) => p.station && p !== station);
  const el = dialog(game, {
    title: `${station.icon} ${station.name}`,
    body: h(
      'div.menu-col',
      h('div.muted', `${cfg.transit?.name || '대중교통'}은(는) 모든 구역을 오갑니다. 저렴하고 교통 체증도 없습니다.`),
      others.map((o) => {
        const q = transitQuote(game, station, o);
        const pass = (game.state.transitPass || 0) > game.sim.day;
        return btn(`${o.icon}  ${o.district.name}  ·  ${q.minutes}분  ·  ${pass ? '🎟️ 승차권' : fmtMoney(q.fare)}`, async () => {
          if (!pass && !game.sim.finance.spend(q.fare, 'transit', `${cfg.transit?.name || '대중교통'} 요금`)) return;
          game.audio?.play('door');
          if (onPick) return onPick(o, q);
          await travel(game, o, q.minutes);
        });
      }),
    ),
  });
  return el;
}

/** Call a cab to a place (from the map). */
export async function takeTaxi(game, place) {
  const q = taxiQuote(game, place);
  if (q.dist < 25) return game.events.emit('toast', { icon: '🚕', title: '이미 도착했습니다', text: '몇 걸음 거리입니다.', kind: 'info' });
  if (!game.sim.finance.spend(q.fare, 'transit', `${place.type === 'home' ? '집' : place.name}행 택시`)) return;
  // out on the street you ride the cab for a bit before the trip fades by
  if (!game.inside && !game.vehicles?.driving) await taxiRide(game, { banner: { icon: '🚕', title: `${place.type === 'home' ? '집' : place.name}(으)로`, sub: `${q.minutes}분 · ${fmtMoney(q.fare)} 결제됨 · 편히 앉으세요` } });
  // ...and at the other end it pulls up at the kerb by the door and you step out
  await travel(game, place, q.minutes, () => endTaxiRide(game), () => taxiArrive(game, place));
  game.events.emit('toast', { icon: '🚕', title: '택시 이용', text: `${fmtMoney(q.fare)} · ${q.minutes}분. 급하지 않으면 대중교통이 더 쌉니다.`, kind: 'info' });
}
