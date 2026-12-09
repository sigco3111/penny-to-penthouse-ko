// Invest app (portfolio + markets) and the News app.
import { h, btn } from '../dom.js';
import { ASSETS, ASSET_BY_SYM } from '../../data/stocks.js';
import { BALANCE } from '../../data/balance.js';
import { GAINS_TAX } from '../../sim/Market.js';
import { fmtMoney } from '../../core/utils.js';
import { fmtDay } from '../../core/Clock.js';
import { section, row, tabs, kv, lineChart, amountPicker, empty } from './widgets.js';

const pct = (v) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(1)}%`;
const KIND = { index: '인덱스 펀드', stock: '주식', bond: '채권', crypto: '암호화폐' };

export const InvestApp = {
  id: 'invest',
  name: '투자',
  icon: '📈',
  color: 'linear-gradient(135deg,#0ea5e9,#2563eb)',
  tab: 'portfolio',
  open: null,
  form: null,
  render(root, { sim, state, refresh }) {
    const mk = sim.market;
    const m = state.market;
    const R = BALANCE.market.regimes[m.regime];
    if (this.open) return this.detail(root, sim, state, refresh);
    root.append(
      tabs(
        [
          ['portfolio', '포트폴리오'],
          ['markets', '시장'],
        ],
        this.tab,
        (t) => ((this.tab = t), refresh()),
      ),
      h('div.pill.' + (R.drift < 0 ? 'warn' : 'trait'), `${R.drift < 0 ? '📉' : '📈'} ${R.label}`),
    );
    if (this.tab === 'portfolio') {
      const value = mk.portfolioValue();
      const cost = mk.costBasis();
      const gain = value - cost;
      const holds = Object.keys(state.portfolio.holdings);
      root.append(
        h('div.card.hero', h('div.muted.small', '포트폴리오 가치'), h('div.big', fmtMoney(value)), h('div.' + (gain >= 0 ? 'good' : 'bad'), `평가손익 ${gain >= 0 ? '+' : ''}${fmtMoney(gain)}${cost ? ` (${pct(gain / cost)})` : ''}`)),
        holds.length
          ? section(
              '보유 종목',
              holds
                .sort((a, b) => state.portfolio.holdings[b].qty * m.prices[b] - state.portfolio.holdings[a].qty * m.prices[a])
                .map((sym) => {
                  const hd = state.portfolio.holdings[sym];
                  const v = hd.qty * m.prices[sym];
                  const g = m.prices[sym] / hd.avg - 1;
                  return row({ icon: KIND_ICON(sym), title: `${sym} · ${ASSET_BY_SYM[sym].name}`, sub: `${hd.qty.toFixed(2)} units · avg ${fmtMoney(hd.avg)}`, right: h('div', { style: { textAlign: 'right' } }, h('div', fmtMoney(v)), h('div.small.' + (g >= 0 ? 'good' : 'bad'), pct(g))), onclick: () => ((this.open = sym), refresh()) });
                }),
            )
          : empty('아직 보유한 것이 없습니다. 인덱스 펀드로 시작하세요. 모든 회사를 한꺼번에 담습니다.'),
        section('누적', kv('실현 수익 (세후)', fmtMoney(state.portfolio.realized), state.portfolio.realized >= 0 ? 'good' : 'bad'), kv('배당·이자', fmtMoney(state.portfolio.dividends), 'good')),
        h('div.tip', `💡 타이밍보다 오래 들고 있는 것이 이깁니다. 매도 차익에는 ${GAINS_TAX * 100}% 세금이 붙습니다.`),
      );
    } else {
      for (const kind of ['index', 'bond', 'stock', 'crypto']) {
        root.append(
          section(
            KIND[kind],
            ASSETS.filter((a) => a.kind === kind).map((a) => {
              const c = mk.change(a.sym, 1);
              return row({ icon: KIND_ICON(a.sym), title: a.sym, sub: a.name, right: h('div', { style: { textAlign: 'right' } }, h('div', fmtMoney(m.prices[a.sym])), h('div.small.' + (c >= 0 ? 'good' : 'bad'), pct(c))), onclick: () => ((this.open = a.sym), refresh()) });
            }),
          ),
        );
      }
    }
  },

  detail(root, sim, state, refresh) {
    const mk = sim.market;
    const a = ASSET_BY_SYM[this.open];
    const price = mk.price(a.sym);
    const hd = mk.holding(a.sym);
    const hist = state.market.hist[a.sym];
    const c30 = mk.change(a.sym, 28);
    root.append(
      btn('‹ Back', () => ((this.open = null), (this.form = null), refresh()), 'small'),
      h('div.card.hero', h('div.muted.small', `${KIND[a.kind]} · ${a.sym}`), h('div.big', a.name), h('div.row.between', h('b', fmtMoney(price)), h('span.' + (c30 >= 0 ? 'good' : 'bad'), `이번 달 ${pct(c30)}`)), lineChart(hist, { color: c30 >= 0 ? '#4fd18b' : '#ff6b6b', fill: true })),
      h('div.muted.small', a.desc),
      a.div ? kv('수익률', `연 ${(a.div * 100).toFixed(1)}%, 월 지급`) : null,
      hd ? h('div.card', kv('보유', `${hd.qty.toFixed(3)}주`), kv('가치', fmtMoney(hd.qty * price)), kv('손익', `${fmtMoney((price - hd.avg) * hd.qty)} (${pct(price / hd.avg - 1)})`, price >= hd.avg ? 'good' : 'bad')) : null,
      h('div.row', btn('매수', () => ((this.form = this.form === 'buy' ? null : 'buy'), refresh()), 'grow primary'), hd ? btn('매도', () => ((this.form = this.form === 'sell' ? null : 'sell'), refresh()), 'grow') : null),
      this.form === 'buy' ? amountPicker({ max: Math.max(0, state.money.checking), chips: [100, 500, 2000, 10000], label: 'Buy', onConfirm: (v) => (mk.buy(a.sym, v), (this.form = null), refresh()) }) : null,
      this.form === 'sell' && hd
        ? h(
            'div.amount',
            h('div.muted.small', `매도 차익에는 ${GAINS_TAX * 100}% 세금이 붙습니다.`),
            h('div.row', [0.25, 0.5, 1].map((f) => btn(f === 1 ? '전량 매도' : `${f * 100}% 매도`, () => {
              const r = mk.sell(a.sym, f);
              if (r) sim.bus.emit('toast', { icon: '📈', title: `${a.sym} 매도`, text: `입출금 계좌로 ${fmtMoney(r.proceeds)}${r.tax ? ` (세금 ${fmtMoney(r.tax)})` : ''}.`, kind: r.gain >= 0 ? 'good' : 'warn' });
              this.form = null;
              refresh();
            }, 'small grow'))),
          )
        : null,
    );
  },
};

function KIND_ICON(sym) {
  const k = ASSET_BY_SYM[sym].kind;
  return k === 'index' ? '🧺' : k === 'bond' ? '🏛️' : k === 'crypto' ? '🪙' : '🏢';
}

export const NewsApp = {
  id: 'news',
  name: '뉴스',
  icon: '📰',
  color: 'linear-gradient(135deg,#ef4444,#b91c1c)',
  render(root, { state }) {
    if (!state.news.length) return root.append(empty('아직 헤드라인이 없습니다. 시장 동향과 도시 소식이 여기 표시됩니다.'));
    root.append(h('div.sec', state.news.map((n) => h('div.card.msg', h('div.row.between', h('b', `${n.icon} ${n.title}`), h('span.muted.small', fmtDay(n.day))), h('div.muted.small', n.text)))));
  },
};
