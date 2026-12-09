// Homes app: your home, rentals, listings with a mortgage calculator, and the
// properties you own (live in, rent out, sell).
import { h, btn } from '../dom.js';
import { confirmBox } from '../Menus.js';
import { HOME_BY_ID } from '../../data/homes.js';
import { VEHICLE_BY_ID, CAR } from '../../data/vehicles.js';
import { fmtMoney } from '../../core/utils.js';
import { BALANCE } from '../../data/balance.js';
import { CITIES } from '../../data/cities/index.js';
import { relocationQuote, MOVE_TYPES } from '../../sim/Relocation.js';
import { section, row, tabs, kv, empty } from './widgets.js';

export const HomesApp = {
  id: 'homes',
  name: '집',
  icon: '🏠',
  color: 'linear-gradient(135deg,#f97316,#c2410c)',
  tab: 'mine',
  open: null, // listing id
  down: 0.2,
  years: 30,
  district: null,
  render(root, { game, sim, state, refresh, phone }) {
    const re = sim.re;
    const city = sim.city;
    if (this.open) return this.listing(root, game, sim, state, refresh);
    root.append(
      tabs(
        [
          ['mine', '내 집'],
          ['rent', '임대'],
          ['buy', 'Buy'],
          ['own', '보유'],
          ['move', '이사'],
        ],
        this.tab,
        (t) => ((this.tab = t), refresh()),
      ),
    );
    const districtPicker = () => {
      this.district ||= state.home.districtId;
      return h('div.chips', city.districts.map((d) => h('button.chip' + (d.id === this.district ? '.active' : ''), { onclick: () => ((this.district = d.id), refresh()) }, d.name)));
    };

    if (this.tab === 'mine') {
      const hm = state.home;
      const t = HOME_BY_ID[hm.type];
      const d = re.district(hm.districtId);
      const place = game.homePlace();
      const mort = hm.owned ? state.loans.find((l) => l.propertyId === hm.propertyId) : null;
      root.append(
        h('div.card.hero', h('div.muted.small', hm.owned ? '소유한 집입니다' : '임대한 집입니다'), h('div.big', `${t.icon} ${t.name}`), h('div.muted.small', `${d.name} · ${t.size[0]}×${t.size[1]} m${t.floors > 1 ? ' · 2층' : ''}`), h('div.small', t.desc)),
        hm.owned ? kv('주택 가치', fmtMoney(re.homeValue()), 'good') : kv('월세', `월 ${fmtMoney(Math.round(hm.rent * sim.finance.rentShare()))}${sim.finance.rentShare() < 1 ? ' (내 부담분)' : ''}`),
        mort ? kv('주택담보대출', `월 ${fmtMoney(mort.payment)} · 잔액 ${fmtMoney(mort.balance)}`) : null,
        kv('쾌적함', `${Math.round(t.comfort * 100)}%`),
        kv('스타일 점수', String(Math.round(hm.styleScore || 0))),
        sim.rel.livesWith() ? kv('동거인', `${sim.rel.npc(sim.rel.livesWith())?.name || '—'} · 생활비 50/50 분담`) : hm.roommate ? kv('룸메이트', sim.rel.npc(hm.roommate)?.name || '—') : null,
        btn('📍 GPS home', () => (game.map.setWaypoint(place), phone.close()), 'small'),
        state.vehicles.length
          ? section(
              '차고',
              state.vehicles.map((v) =>
                row({
                  icon: VEHICLE_BY_ID[v.model].icon,
                  title: VEHICLE_BY_ID[v.model].name,
                  sub: `가치 ${fmtMoney(v.value)} · 유지비 월 ${fmtMoney(sim.garage.upkeep(v))}`,
                  right: btn(`발렛 ${fmtMoney(CAR.valetFee)}`, () => {
                    if (game.inside || game.vehicles.driving) return game.events.emit('toast', { icon: '🚗', title: '발렛', text: '먼저 밖으로 나가세요.', kind: 'info' });
                    if (!sim.finance.spend(CAR.valetFee, 'transit', '차량 발렛')) return;
                    game.vehicles.valet(v.id);
                    phone.close();
                    game.events.emit('toast', { icon: '🚗', title: '차가 도착했습니다', text: '가장 가까운 길가에 주차됐습니다. 옆에서 F를 누르세요.', kind: 'good' });
                  }, 'small'),
                }),
              ),
            )
          : null,
        h('div.tip', hm.owned ? '💡 Press B inside to build: walls, floors, paint and furniture. Style raises mood, popularity and resale value.' : '💡 Renters can place furniture (B inside your home) but not move walls. Buying builds equity instead of paying a landlord.'),
      );
    } else if (this.tab === 'rent') {
      root.append(districtPicker());
      const list = re.rentals().filter((r) => r.district === this.district);
      for (const r of list) {
        const t = HOME_BY_ID[r.type];
        const c = re.moveInCost(r.type, r.district);
        const current = !state.home.owned && state.home.type === r.type && state.home.districtId === r.district;
        root.append(
          h(
            'div.card.job',
            h('div.row.between', h('b', `${t.icon} ${t.name}`), h('b', `${fmtMoney(r.rent)}/mo`)),
            h('div.muted.small', `${t.size[0]}×${t.size[1]} m · comfort ${Math.round(t.comfort * 100)}% · ${t.desc}`),
            h(
              'div.row.between',
              h('span.muted.small', current ? '지금 사는 곳' : `입주 비용 ${fmtMoney(c.total)} (보증금 + 첫 달 + 이사)`),
              btn('입주', async () => {
                if (await confirmBox(game, { title: `${t.name}(으)로 이사할까요?`, text: `지금 ${fmtMoney(c.total)}, 이후 매달 ${fmtMoney(r.rent)}. 월세는 소득의 3분의 1 이하가 좋습니다.`, yes: '계약' })) {
                  re.rentHome(r.type, r.district);
                  this.tab = 'mine';
                  refresh();
                }
              }, 'small primary' + (current || state.money.checking < c.total ? ' disabled' : '')),
            ),
          ),
        );
      }
    } else if (this.tab === 'buy') {
      root.append(districtPicker());
      const list = re.refreshListings().filter((l) => l.district === this.district);
      if (!list.length) root.append(empty('이번 달에는 매물이 없습니다.'));
      for (const l of list) {
        const t = HOME_BY_ID[l.type];
        root.append(row({ icon: t.icon, title: `${t.name} · ${l.address}`, sub: `${t.size[0]}×${t.size[1]} m${t.floors > 1 ? ' · 2층' : ''} · 계약금 ${fmtMoney(l.price * 0.1)}~`, right: fmtMoney(l.price, { compact: true }), onclick: () => ((this.open = l.id), refresh()) }));
      }
      root.append(h('div.tip', '💡 Listings change every month. Prices rise in booms and dip in recessions.'));
    } else if (this.tab === 'move') {
      this.relocation(root, game, sim, state, refresh);
    } else {
      if (!state.properties.length) root.append(empty('아직 보유한 부동산이 없습니다. 첫 구매는 내 집이 될 수도, 매달 월세를 주는 임대용이 될 수도 있습니다.'));
      for (const p of state.properties) {
        const t = HOME_BY_ID[p.type];
        const mort = re.mortgageOf(p);
        const home = state.home.propertyId === p.id;
        const remote = re.isRemote(p);
        const fee = re.managerFee(p);
        root.append(
          h(
            'div.card.biz',
            h('div.row.between', h('b', `${t.icon} ${p.address}`), h('span.pill' + (home ? '.trait' : p.rented && !p.vacant ? '' : '.warn'), home ? '거주 중' : p.rented ? (p.vacant ? '공실' : '임대 중') : '비어 있음')),
            remote ? h('div.row', h('span.pill.remote', `🌐 원격 — 위탁 관리 · ${re.cityOf(p).name}`)) : null,
            kv('가치', `${fmtMoney(p.value)} (매입가 ${fmtMoney(p.paid)})`, p.value >= p.paid ? 'good' : 'bad'),
            kv('순자산분', fmtMoney(re.equity(p))),
            mort ? kv('주택담보대출', `월 ${fmtMoney(mort.payment)} · 잔액 ${fmtMoney(mort.balance)}`) : kv('주택담보대출', '완납', 'good'),
            p.rented ? kv('월세 수입', p.vacant ? (remote ? '관리인이 세입자를 찾는 중' : '지금은 세입자 없음') : `세전 월 ${fmtMoney(p.rent)}`, p.vacant ? 'bad' : 'good') : null,
            remote ? kv('관리인', fee ? `월 ${fmtMoney(fee)} (월세의 ${Math.round(BALANCE.realEstate.managerFee * 100)}%)` : `임대되면 월세의 ${Math.round(BALANCE.realEstate.managerFee * 100)}%`) : null,
            h(
              'div.biz-actions',
              !home && !p.rented ? btn('🔑 Rent it out', () => (re.rentOut(p.id), refresh()), 'small primary') : null,
              p.rented && !remote ? btn('임대 중단', () => (re.stopRenting(p.id), refresh()), 'small') : null,
              !home && !remote
                ? btn('🏠 Move in', async () => {
                    if (await confirmBox(game, { title: '여기로 입주할까요?', text: p.rented ? '세입자 계약이 끝나고 여기가 내 집이 됩니다.' : '여기가 내 집이 됩니다.', yes: '입주' })) {
                      re.moveIn(p.id);
                      refresh();
                    }
                  }, 'small')
                : null,
              !home
                ? btn('🏷 Sell', async () => {
                    if (await confirmBox(game, { title: `${p.address}를 팔까요?`, text: `매각가 ${fmtMoney(p.value)}, 수수료 6%${mort ? `, 대출 상환 ${fmtMoney(mort.balance)}` : ''}.`, yes: '판매', danger: true })) {
                      re.sell(p.id);
                      refresh();
                    }
                  }, 'small danger')
                : h('span.muted.small', '집을 팔려면 먼저 이사하세요.'),
            ),
          ),
        );
      }
    }
  },

  /** Listing detail with the mortgage calculator. */
  /** How the city you might move to compares with home: prices, pay, rent for the same home, weather. */
  compare(here, to, sim, state) {
    const pct = (r) => {
      const d = Math.round((r - 1) * 100);
      return d === 0 ? 'about the same' : `${d > 0 ? '+' : ''}${d}%`;
    };
    const tone = (r, goodHigh) => (Math.abs(r - 1) < 0.02 ? '' : (r > 1) === goodHigh ? 'good' : 'bad');
    const pr = (to.priceIndex || 1) / (here.priceIndex || 1);
    const sr = (to.salaryIndex || 1) / (here.salaryIndex || 1);
    const pay = state.job ? sim.jobs.annualSalary() * sr : 0;
    return section(
      `${to.name} vs ${here.name}`,
      to.tagline ? h('div.muted.small', `“${to.tagline}”`) : null,
      kv('물가·월세', pct(pr), tone(pr, false)),
      kv('급여', pct(sr), tone(sr, true)),
      state.job ? kv(`${sim.jobs.title()}(으)로서의 연봉`, `연 ${fmtMoney(pay)}`, tone(sr, true)) : null,
      kv('날씨', to.weather?.summary || '—'),
    );
  },

  /** Move tab: pick a city, a district and a home there, see what the move costs, go. */
  relocation(root, game, sim, state, refresh) {
    const others = CITIES.filter((c) => c.id !== state.cityId);
    if (state.trip) return root.append(empty('먼저 집으로 돌아가세요. 사는 도시에서만 이사할 수 있습니다.'));
    if (!others.some((c) => c.id === this.moveTo)) this.moveTo = others[0].id;
    const to = others.find((c) => c.id === this.moveTo);
    if (!to.districts.some((d) => d.id === this.moveDistrict)) this.moveDistrict = to.districts[0].id;
    if (!MOVE_TYPES.includes(this.moveType)) this.moveType = 'room';
    this.keepJob ??= true;
    const q = relocationQuote(sim, to.id, this.moveDistrict, this.moveType);
    const t = HOME_BY_ID[this.moveType];
    root.append(
      h('div.muted.small', '다른 도시로 완전히 이사합니다. 저축, 투자, 부동산, 사업, 차, 반려동물은 함께 갑니다. 옛 친구는 폰에 남습니다.'),
      section('도시', h('div.chips', others.map((c) => h('button.chip' + (c.id === to.id ? '.active' : ''), { onclick: () => ((this.moveTo = c.id), refresh()) }, c.name)))),
      this.compare(sim.city, to, sim, state),
      section('동네', h('div.chips', to.districts.map((d) => h('button.chip' + (d.id === this.moveDistrict ? '.active' : ''), { onclick: () => ((this.moveDistrict = d.id), refresh()) }, d.name)))),
      section('집', h('div.chips', MOVE_TYPES.map((id) => h('button.chip' + (id === this.moveType ? '.active' : ''), { onclick: () => ((this.moveType = id), refresh()) }, `${HOME_BY_ID[id].icon} ${HOME_BY_ID[id].name}`)))),
      state.job ? section('내 직장', h('div.chips', h('button.chip' + (this.keepJob ? '.active' : ''), { onclick: () => ((this.keepJob = true), refresh()) }, `${sim.jobs.title()}(으)로 전근`), h('button.chip' + (!this.keepJob ? '.active' : ''), { onclick: () => ((this.keepJob = false), refresh()) }, '사직서 내기'))) : null,
      section(
        `${to.name}(으)로 이사`,
        kv(`${t.icon} ${t.name} · ${q.district.name}`, `월 ${fmtMoney(q.rent)}`),
        kv('첫 달 + 보증금', fmtMoney(q.rent + q.deposit)),
        kv(`이사 · ${q.km.toLocaleString()} km`, fmtMoney(q.movers)),
        kv('항공편', fmtMoney(q.flight)),
        q.leaseBreak ? kv('임대 계약 해지 (반 달치)', fmtMoney(q.leaseBreak)) : null,
        q.refund ? kv('집주인에게 돌려받는 보증금', `−${fmtMoney(q.refund)}`, 'good') : null,
        kv('초기 비용 합계', fmtMoney(q.total), state.money.checking >= q.total ? 'good' : 'bad'),
        state.home.owned ? h('div.muted.small', '지금 집은 그대로 내 소유로 남아 세를 놓습니다.') : null,
        btn(`🚚  ${to.name}(으)로 이사`, async () => {
          if (state.money.checking < q.total) return game.events.emit('toast', { icon: '🚚', title: '이사 비용 부족', text: `입출금 계좌에 ${fmtMoney(q.total)}이 필요합니다.`, kind: 'bad' });
          if (!(await confirmBox(game, { title: `${to.name}(으)로 이사할까요?`, text: `${q.district.name}의 ${t.name}, 월 ${fmtMoney(q.rent)}. 초기 비용 ${fmtMoney(q.total)}.${state.job ? (this.keepJob ? ' 직장은 전근됩니다.' : ' 직장은 그만두게 됩니다.') : ''}`, yes: '이사' }))) return;
          game.phone.close();
          game.relocate(q, { keepJob: this.keepJob });
        }, 'primary'),
      ),
    );
  },

  listing(root, game, sim, state, refresh) {
    const re = sim.re;
    const l = state.listings.find((x) => x.id === this.open);
    if (!l) {
      this.open = null;
      return refresh();
    }
    const t = HOME_BY_ID[l.type];
    const q = re.mortgageQuote(l.price, this.down, this.years);
    const monthly = q.payment + q.pmi + q.tax + q.upkeep;
    const afford = state.money.checking >= q.cash;
    const buy = async (use) => {
      if (!(await confirmBox(game, { title: use === 'live' ? '사서 입주할까요?' : '임대용으로 살까요?', text: `오늘 계좌에서 ${fmtMoney(q.cash)}이(가) 빠져나갑니다. 이후 매달 약 ${fmtMoney(monthly)}.`, yes: '구매' }))) return;
      const r = re.buy(l.id, { downPct: this.down, years: this.years, use });
      if (r && !r.ok) game.events.emit('toast', { icon: '🏦', title: 'Purchase declined', text: r.reason, kind: 'bad', long: true });
      else {
        this.open = null;
        this.tab = 'own';
      }
      refresh();
    };
    root.append(
      btn('‹ Listings', () => ((this.open = null), refresh()), 'small'),
      h('div.card.hero', h('div.muted.small', `${re.district(l.district).name} · ${l.address}`), h('div.big', `${t.icon} ${t.name}`), h('div.big.good', fmtMoney(l.price)), h('div.small', t.desc)),
      section(
        'Mortgage calculator',
        h('div.muted.small', `Down payment: ${Math.round(this.down * 100)}% = ${fmtMoney(q.down)}`),
        h('input.slider', { type: 'range', min: 0.1, max: 1, step: 0.05, value: this.down, onchange: (e) => ((this.down = +e.target.value), refresh()) }),
        h('div.seg', [15, 30].map((y) => h('button.seg-btn' + (this.years === y ? '.active' : ''), { onclick: () => ((this.years = y), refresh()) }, `${y}-year`))),
        h(
          'div.card',
          kv('Cash needed today', fmtMoney(q.cash), afford ? 'good' : 'bad'),
          kv('Loan', q.principal > 0 ? `${fmtMoney(q.principal)} at ${(q.apr * 100).toFixed(2)}%` : 'None — paid in cash'),
          kv('Mortgage payment', `${fmtMoney(q.payment)}/mo`),
          q.pmi ? kv('Mortgage insurance (under 20% down)', `${fmtMoney(q.pmi)}/mo`, 'bad') : null,
          kv('Property tax + upkeep', `${fmtMoney(q.tax + q.upkeep)}/mo`),
          kv('Total monthly cost', `${fmtMoney(monthly)}/mo`),
          kv('If rented out', `≈ ${fmtMoney(q.rentEstimate)}/mo income`, 'good'),
        ),
        q.approved ? null : h('div.bad.small', q.reason),
        afford ? null : h('div.bad.small', `You have ${fmtMoney(state.money.checking)} in checking — move savings over or keep saving.`),
      ),
      h('div.row', btn('🏠 Buy & move in', () => buy('live'), 'grow primary' + (afford && q.approved ? '' : ' disabled')), btn('🔑 Buy to rent out', () => buy('rent'), 'grow' + (afford && q.approved ? '' : ' disabled'))),
    );
  },
};
