// Airport check-in (flights to the other cities) and the hotel front desk.
import { h, btn } from './dom.js';
import { CITIES, CITY_BY_ID } from '../data/cities/index.js';
import { flightInfo, hotelRate, hotelName } from '../sim/Trips.js';
import { addNeed } from '../sim/Needs.js';
import { fmtMoney } from '../core/utils.js';

const dur = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;

export function flightsService(game, place, body) {
  const st = game.state;
  const sim = game.sim;
  const here = game.city.cfg.id;
  const home = st.cityId;
  body.append(
    h('div.muted', st.trip ? `${CITY_BY_ID[here].name}을(를) 여행 중이며 ${hotelName(here)}에 묵고 있습니다. ${CITY_BY_ID[home].name}의 집이 기다리고 있습니다.` : '매시간 출발합니다. 도시를 고르고 창가 자리에 앉으세요.'),
    h('div.sec-title', '출발'),
  );
  for (const c of CITIES) {
    if (c.id === here) continue;
    const f = flightInfo(here, c.id);
    const fare = Math.round(f.fare * (sim.city.priceIndex || 1));
    const goingHome = c.id === home;
    body.append(
      h(
        'div.slot',
        h('div.lrow-icon', goingHome ? '🏠' : '✈️'),
        h('div.grow', h('div.slot-name', goingHome ? `${c.name}의 집으로` : c.name), h('div.muted.small', `${dur(f.minutes)} · ${f.km.toLocaleString()} km · ${goingHome ? '내 침대로' : `호텔 1박 ${fmtMoney(hotelRate(c.id))}`}`)),
        btn(`비행 · ${fmtMoney(fare)}`, () => {
          if (!sim.finance.spend(fare, 'transit', `${c.name}행 비행기`)) return;
          game.travelTo(c.id, f.minutes);
        }, 'small primary'),
      ),
    );
  }
  if (st.job) body.append(h('div.tip', '💡 여행 중에도 직장은 돌아갑니다. 평일 근무를 빠지면 성과가 떨어집니다. 주말이 여행에 딱입니다.'));
}

export function hotelService(game, place, body) {
  const st = game.state;
  const sim = game.sim;
  const here = game.city.cfg.id;
  const rate = hotelRate(here);
  const staying = st.trip?.cityId === here || (st.flags.hotelUntil || 0) > st.time.total;
  const inRoom = game.inside?.place.type === 'hotel';
  body.append(h('div.muted', inRoom ? '"프런트입니다. 무엇을 도와드릴까요?"' : '대리석 바닥, 샹들리에, 동네 모든 레스토랑을 아는 컨시어지.'));
  if (inRoom) {
    if (!st.trip && staying)
      body.append(
        btn('🧳  체크아웃', () => {
          st.flags.hotelUntil = 0;
          game.closeTop();
          game.leaveInterior();
        }),
      );
  } else if (staying) {
    body.append(
      h('div.good', '🔑 방이 준비됐습니다.'),
      btn('🛏️  방으로 올라가기', () => {
        game.closeTop();
        game.enterHotelRoom(place);
      }, 'primary'),
    );
  } else {
    body.append(
      btn(`🛎️  1박 예약 · ${fmtMoney(rate)}`, () => {
        if (!sim.finance.spend(rate, 'housing', `호텔 숙박 · ${place.name}`)) return;
        const day = sim.day;
        st.flags.hotelUntil = (day + 1) * 1440 + 12 * 60;
        game.closeTop();
        game.enterHotelRoom(place);
      }, 'primary'),
    );
  }
  const bfast = Math.round(28 * (sim.city.priceIndex || 1));
  body.append(
    btn(`🍳  룸서비스 아침 · ${fmtMoney(bfast)}`, () => {
      if (!sim.finance.spend(bfast, 'food', '룸서비스')) return;
      game.closeTop();
      game.fade(() => {
        sim.advance(30, { noCollapse: true });
        addNeed(sim, 'hunger', 45);
        addNeed(sim, 'fun', 8);
      });
      game.events.emit('toast', { icon: '🍳', title: '룸서비스', text: '은쟁반에 담긴 계란, 페이스트리, 갓 짠 오렌지 주스. 근사합니다.', kind: 'good' });
    }),
  );
}
