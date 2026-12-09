// Bank app: accounts, transfers, net-worth chart, upcoming bills, budget and
// activity. Credit card and loans appear here once they exist.
import { h, btn } from '../dom.js';
import { FILE_METHODS, computeReturn } from '../../sim/Taxes.js';
import { skillLevel } from '../../sim/Player.js';
import { fmtMoney } from '../../core/utils.js';
import { fmtDay, dayOf, fmtClock } from '../../core/Clock.js';
import { BALANCE } from '../../data/balance.js';
import { CATEGORIES, isBillDay, isMidBillDay, isPayday, nextDayMatching } from '../../sim/Finance.js';
import { creditLabel, creditColor, cardOffer, openCard, payCard, utilization } from '../../sim/Credit.js';
import { section, kv, row, tabs, money, amountPicker, lineChart, shareBars, empty } from './widgets.js';

const COLORS = ['#ffb347', '#5ab0ff', '#4fd18b', '#c77dff', '#ff7ab8', '#ff8a4a', '#5ac8fa', '#a8d84f', '#ff6b6b', '#9aa3b8'];

export const BankApp = {
  id: 'bank',
  name: '은행',
  icon: '🏦',
  color: 'linear-gradient(135deg,#2f9e7f,#1f6f8f)',
  badge: (state) => (state.tax?.due ? 1 : 0),
  tab: 'home',
  form: null,
  render(root, { sim, state, refresh }) {
    const m = state.money;
    const fin = sim.finance;
    const bd = fin.breakdown();
    const day = dayOf(state.time.total);
    root.append(
      tabs(
        [
          ['home', '계좌'],
          ['budget', '예산'],
          ['activity', '내역'],
          ['taxes', `세금${state.tax?.due ? ' •' : ''}`],
        ],
        this.tab,
        (t) => {
          this.tab = t;
          this.form = null;
          refresh();
        },
      ),
    );

    if (this.tab === 'home') {
      const hist = m.history.map((p) => p.v);
      hist.push(Math.round(bd.total));
      root.append(
        h('div.card.hero', h('div.muted.small', '순자산'), h('div.big' + (bd.total < 0 ? '.bad' : ''), fmtMoney(bd.total)), lineChart(hist.slice(-120), { color: bd.total < 0 ? '#ff6b6b' : '#4fd18b', zero: false })),
        section(
          '계좌',
          row({ icon: '💵', title: '입출금', sub: '일상 지출용', right: money(m.checking) }),
          row({ icon: '🐖', title: '저축', sub: `연 ${(BALANCE.bank.savingsAPY * 100).toFixed(1)}% · 이자 월 지급`, right: money(m.savings) }),
          h(
            'div.row',
            h('button.btn.small.grow', { onclick: () => ((this.form = this.form === 'save' ? null : 'save'), refresh()) }, '→ Move to savings'),
            h('button.btn.small.grow', { onclick: () => ((this.form = this.form === 'take' ? null : 'take'), refresh()) }, '← Move to checking'),
          ),
          this.form === 'save'
            ? amountPicker({ max: Math.max(0, m.checking), label: '저축하기', onConfirm: (v) => (fin.transfer('checking', 'savings', v), (this.form = null), refresh()) })
            : this.form === 'take'
              ? amountPicker({ max: m.savings, label: '옮기기', onConfirm: (v) => (fin.transfer('savings', 'checking', v), (this.form = null), refresh()) })
              : null,
        ),
        this.creditSection(sim, state, refresh),
        this.loanSection(sim, state, refresh),
        section(
          '다가오는 일정',
          state.job ? row({ icon: '💼', title: '월급날', sub: fmtDay(nextDayMatching(day - 1, isPayday)), right: state.job.accrued ? h('span.good', '≈ ' + fmtMoney(sim.jobs?.netPreview() || 0)) : '—' }) : null,
          this.billRows(fin, day),
        ),
        section('자산과 부채', kv('현금', fmtMoney(bd.cash)), kv('투자', fmtMoney(bd.investments)), kv('부동산', fmtMoney(bd.property)), kv('차량', fmtMoney(bd.vehicles)), kv('사업', fmtMoney(bd.business)), kv('부채', fmtMoney(-bd.debt), bd.debt ? 'bad' : '')),
      );
    } else if (this.tab === 'budget') {
      const keys = Object.keys(m.budget)
        .map(Number)
        .sort((a, b) => b - a);
      if (!keys.length) root.append(empty('아직 내역이 없습니다. 월간 예산이 여기 표시됩니다.'));
      keys.slice(0, 3).forEach((k, idx) => {
        const b = m.budget[k];
        const inc = Object.entries(b.inc).sort((a, c) => c[1] - a[1]);
        const exp = Object.entries(b.exp).sort((a, c) => c[1] - a[1]);
        const ti = inc.reduce((s, x) => s + x[1], 0);
        const te = exp.reduce((s, x) => s + x[1], 0);
        const rate = ti > 0 ? (ti - te) / ti : 0;
        root.append(
          section(
            idx === 0 ? '이번 달' : `${idx}개월 전`,
            h('div.card', h('div.row.between', h('span.muted', '수입'), h('span.good', fmtMoney(ti))), h('div.row.between', h('span.muted', '지출'), h('span.bad', fmtMoney(te))), h('div.row.between', h('b', '저축'), h('b.' + (ti - te >= 0 ? 'good' : 'bad'), `${fmtMoney(ti - te)}${ti > 0 ? ` · ${Math.round(rate * 100)}%` : ''}`))),
            exp.length ? shareBars(exp.map(([c, v], i) => ({ label: `${CATEGORIES[c]?.icon || ''} ${CATEGORIES[c]?.name || c}`, value: v, color: COLORS[i % COLORS.length] })), te) : null,
            inc.length ? h('div.muted.small', '수입: ' + inc.map(([c, v]) => `${CATEGORIES[c]?.name || c} ${fmtMoney(v)}`).join(' · ')) : null,
          ),
        );
      });
      root.append(h('div.tip', '💡 A healthy budget keeps rent under a third of income and saves at least 20%.'));
    } else if (this.tab === 'taxes') {
      this.taxes(root, sim, state, refresh);
    } else {
      if (!m.txs.length) root.append(empty('아직 거래 내역이 없습니다.'));
      root.append(
        h(
          'div.sec',
          m.txs.slice(0, 60).map((t) =>
            row({
              icon: CATEGORIES[t.cat]?.icon || '🔁',
              title: t.label,
              sub: `${fmtDay(Math.floor(t.t / 1440))} · ${fmtClock(t.t)}`,
              right: t.amount ? money(t.amount, true) : '',
            }),
          ),
        ),
      );
    }
  },

  /** Taxes: the open return (three ways to file), this year so far, past returns. */
  taxes(root, sim, state, refresh) {
    const tx = sim.taxes;
    const T = tx.T;
    const d = T.due;
    const day = dayOf(state.time.total);
    const TX = BALANCE.tax;
    if (d) {
      const left = d.dueDay - day;
      const friend = tx.financeFriend();
      root.append(
        h('div.card.hero', h('div.muted.small', `${d.rec.year}년분 신고 · ${left}일 남음`), h('div.big', fmtMoney(d.rec.salary + d.rec.side)), h('div.muted.small', `소득 · 원천징수 ${fmtMoney(d.rec.withheld)}`)),
        section(
          '신고하기',
          ['self', 'pro', friend ? 'friend' : null].filter(Boolean).map((m) => {
            const M = FILE_METHODS[m];
            const r = tx.preview(m);
            return h(
              'div.slot',
              h('div.lrow-icon', M.icon),
              h('div.grow', h('div.slot-name', m === 'friend' ? `${friend.first}에게 부탁 (무료)` : M.label), h('div.muted.small', `${M.minutes}분${m === 'pro' ? ` · 수수료 ${fmtMoney(tx.fee())}` : ''} · ${r.itemized ? '항목별' : '정액'} 공제 · ${r.balance >= 0 ? `환급 ${fmtMoney(r.balance)}` : `납부 ${fmtMoney(-r.balance)}`}`)),
              btn('신고', () => {
                const out = tx.file(m);
                if (!out.ok) sim.bus.emit('toast', { icon: '🧾', title: '신고할 수 없습니다', text: out.reason, kind: 'bad' });
                refresh();
              }, 'small primary'),
            );
          }),
        ),
        friend ? null : h('div.tip', '💡 재테크에 관심 있는 친구는 세금 신고를 무료로 해주고 모든 공제를 찾아줍니다 (이자 항목 공제, 부업 재택 공제).'),
        h('div.tip', `⏰ 기한을 넘기면 세무서가 정액 공제로 대신 신고하고, 납부액에 ${Math.round(TX.latePenalty * 100)}% 가산금이 붙습니다.`),
      );
    } else root.append(empty('신고할 것이 없습니다. 신고 기간은 매년 초(112일마다)에 열립니다.'));
    const c = T.cur;
    const est = computeReturn(c, 'self', skillLevel(state, 'finance')).balance;
    root.append(
      section(
        `${c.year}년 현재까지`,
        kv('Salary (gross)', fmtMoney(c.salary)),
        kv('Side & rental income (gross)', fmtMoney(c.side)),
        kv('원천징수 세금', fmtMoney(c.withheld)),
        c.mortgage ? kv('주담대 이자', fmtMoney(c.mortgage)) : null,
        c.student ? kv('학자금 대출 이자', fmtMoney(c.student)) : null,
        c.tuition ? kv('학비', fmtMoney(c.tuition)) : null,
        c.salary + c.side > 0 ? kv('지금 신고하면', est >= 0 ? `환급 ≈ ${fmtMoney(est)}` : `납부 ≈ ${fmtMoney(-est)}`, est >= 0 ? 'good' : 'bad') : null,
      ),
      T.history.length ? section('지난 신고', T.history.map((r) => row({ icon: r.method === 'auto' ? '⏰' : FILE_METHODS[r.method]?.icon || '🧾', title: `${r.year}년분 · ${r.method === 'auto' ? '세무서 대행' : r.friend ? `${r.friend}와 함께` : FILE_METHODS[r.method].label}`, sub: `소득 ${fmtMoney(r.income)} · 세금 ${fmtMoney(r.liability)}${r.penalty ? ` · 가산금 ${fmtMoney(r.penalty)}` : ''}`, right: money(r.balance, true) }))) : null,
    );
  },

  /** Loans: balances, extra payments and a personal-loan application. */
  loanSection(sim, state, refresh) {
    const loans = sim.loans;
    const amounts = [2000, 5000, 10000, 25000];
    const q = this.loanAmt ? loans.quote('personal', this.loanAmt) : null;
    return section(
      '대출',
      state.loans.map((l) => [
        row({ icon: l.icon || '🏦', title: l.label, sub: `연 ${(l.apr * 100).toFixed(1)}% · 월 ${fmtMoney(l.payment)} · ${l.monthsLeft}회 남음`, right: money(-l.balance), onclick: () => ((this.form = this.form === l.id ? null : l.id), refresh()) }),
        this.form === l.id ? amountPicker({ max: Math.min(l.balance, Math.max(0, state.money.checking)), label: '추가 상환', chips: [500, 2000, 10000], onConfirm: (v) => (loans.payExtra(l.id, v), (this.form = null), refresh()) }) : null,
      ]),
      state.loans.length ? h('div.muted.small', '대출을 눌러 추가 상환하세요. 추가 상환분은 미래 이자가 사라집니다.') : null,
      h('button.btn.small', { onclick: () => ((this.form = this.form === 'apply' ? null : 'apply'), (this.loanAmt = null), refresh()) }, '🤝 Apply for a personal loan'),
      this.form === 'apply'
        ? h(
            'div.amount',
            h('div.chips', amounts.map((a) => h('button.chip' + (this.loanAmt === a ? '.active' : ''), { onclick: () => ((this.loanAmt = a), refresh()) }, fmtMoney(a)))),
            q
              ? q.approved
                ? h('div.col', h('div.small', `연 ${(q.apr * 100).toFixed(1)}% · 월 ${fmtMoney(q.payment)} × ${q.months}개월 · 총 이자 ${fmtMoney(q.payment * q.months - this.loanAmt)}`), h('button.btn.small.primary', { onclick: () => (loans.take('personal', this.loanAmt, '개인 대출', { cash: true }), (this.form = null), refresh()) }, `${fmtMoney(this.loanAmt)} 받기`))
                : h('div.bad.small', q.reason)
              : h('div.muted.small', '빚은 비쌉니다. 이자보다 더 벌거나 아낄 수 있는 일에만 빌리세요.'),
          )
        : null,
    );
  },

  billRows(fin, day) {
    const bills = fin.monthlyBills();
    const first = bills.filter((b) => b.when === 'first');
    const mid = bills.filter((b) => b.when === 'mid');
    const sum = (l) => l.reduce((s, b) => s + b.amount, 0);
    return [
      row({ icon: '🏠', title: '월세·공과금', sub: `${fmtDay(nextDayMatching(day - 1, isBillDay))} · ${first.map((b) => b.label.split(' — ')[0]).join(', ')}`, right: money(-sum(first)) }),
      row({ icon: '📱', title: '월 청구서', sub: `${fmtDay(nextDayMatching(day - 1, isMidBillDay))} · ${mid.map((b) => b.label).join(', ')}`, right: money(-sum(mid)) }),
    ];
  },

  creditSection(sim, state, refresh) {
    const c = state.credit;
    const card = c.card;
    const score = h('div.row.between', h('span', '신용 점수'), h('b', { style: { color: creditColor(c.score) } }, `${c.score} · ${creditLabel(c.score)}`));
    const scoreBar = h('div.bar', h('div.bar-fill', { style: { width: ((c.score - 300) / 550) * 100 + '%', background: creditColor(c.score) } }));
    if (!card) {
      const offer = cardOffer(sim);
      return section(
        '신용',
        h('div.card', score, scoreBar, h('div.muted.small', '월세와 청구서를 제때 내면 오릅니다. 점수가 좋으면 대출이 저렴해집니다.')),
        offer
          ? row({ icon: '💳', title: '서밋 리워드 카드', sub: `사전 승인: 한도 ${fmtMoney(offer.limit)} · 연 ${(offer.apr * 100).toFixed(1)}%`, right: h('button.btn.small.primary', { onclick: () => (openCard(sim), refresh()) }, '신청') })
          : row({ icon: '💳', title: '신용카드', sub: '아직 발급 불가 — 점수가 너무 낮습니다.' }),
      );
    }
    const util = utilization(state);
    return section(
      'Credit',
      h('div.card', score, scoreBar),
      h(
        'div.card',
        h('div.row.between', h('span', '💳 Summit Rewards Card'), h('b.' + (card.balance > 0 ? 'bad' : ''), fmtMoney(-card.balance))),
        h('div.bar', h('div.bar-fill', { style: { width: util * 100 + '%', background: util > 0.8 ? 'var(--bad)' : util > 0.3 ? 'var(--accent)' : 'var(--good)' } })),
        h('div.muted.small', `한도 ${fmtMoney(card.limit)} 중 ${Math.round(util * 100)}% 사용 · 연 ${(card.apr * 100).toFixed(1)}%${card.minDue ? ` · 최소 납부 ${fmtMoney(card.minDue)}` : ''}`),
        card.balance > 0
          ? h(
              'div.row',
              card.minDue ? h('button.btn.small.grow', { onclick: () => (payCard(sim, card.minDue), refresh()) }, `Pay minimum`) : null,
              h('button.btn.small.primary.grow', { onclick: () => (payCard(sim, card.balance), refresh()) }, `${fmtMoney(Math.min(card.balance, Math.max(0, state.money.checking)))} 납부`),
            )
          : h('div.good.small', '전액 납부 — 이자 없음. 좋습니다.'),
      ),
    );
  },
};
