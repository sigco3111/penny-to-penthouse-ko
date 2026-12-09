// Money: accounts, transactions, monthly budget, recurring bills, net worth.
import { BALANCE } from '../data/balance.js';
import { HOUSEHOLD } from '../data/romance.js';
import { calendar, dayOf } from '../core/Clock.js';
import { HOME_BY_ID, rentFor } from '../data/homes.js';
import { fmtMoney } from '../core/utils.js';
import { creditEvent } from './Credit.js';
import { VEHICLE_BY_ID } from '../data/vehicles.js';

export const CATEGORIES = {
  // income
  salary: { name: '급여', icon: '💼', income: true },
  tips: { name: '팁·상여금', icon: '💵', income: true },
  hustle: { name: '부업', icon: '🛵', income: true },
  business: { name: '사업', icon: '🏪', income: true },
  rent_income: { name: '임대 수입', icon: '🔑', income: true },
  investment: { name: '투자', icon: '📈', income: true },
  gift: { name: '선물·횡재', icon: '🎁', income: true },
  household: { name: '생활비 분담', icon: '🏡', income: true },
  other_in: { name: '기타 수입', icon: '➕', income: true },
  // expenses
  rent: { name: '월세·주택담보', icon: '🏠' },
  utilities: { name: '공과금', icon: '💡' },
  phone: { name: '휴대폰·구독', icon: '📱' },
  food: { name: '식비', icon: '🍔' },
  transit: { name: '교통·차량', icon: '🚇' },
  shopping: { name: '쇼핑', icon: '🛍️' },
  health: { name: '의료', icon: '🏥' },
  education: { name: '교육', icon: '🎓' },
  insurance: { name: '보험', icon: '🛡️' },
  loan: { name: '대출 상환', icon: '🏦' },
  fun: { name: '여가·교제', icon: '🎉' },
  housing: { name: '주거·부동산', icon: '🔧' },
  biz_cost: { name: '사업 비용', icon: '📦' },
  fees: { name: '수수료·이자', icon: '⚠️' },
  other: { name: '기타', icon: '➖' },
};

export const isPayday = (day) => day % 14 === 4; // every other Friday
export const isBillDay = (day) => day > 0 && day % 28 === BALANCE.bills.dueDay - 1;
export const isMidBillDay = (day) => day % 28 === BALANCE.bills.midDay - 1;
export function nextDayMatching(day, fn) {
  for (let d = day + 1; d < day + 60; d++) if (fn(d)) return d;
  return day + 1;
}

export class Finance {
  constructor(sim) {
    this.sim = sim;
  }
  get m() {
    return this.sim.state.money;
  }

  /** Record a signed transaction and update budget + lifetime stats. */
  record(amount, cat, label, account = 'checking') {
    const st = this.sim.state;
    const m = st.money;
    amount = Math.round(amount * 100) / 100;
    if (!amount) return;
    m.txs.unshift({ id: m.nextTx++, t: Math.floor(st.time.total), amount, cat, label, account });
    if (m.txs.length > 160) m.txs.length = 160;
    const month = calendar(st.time.total).month;
    const b = (m.budget[month] ||= { inc: {}, exp: {} });
    if (amount > 0) {
      b.inc[cat] = (b.inc[cat] || 0) + amount;
      st.stats.totalEarned += amount;
    } else {
      b.exp[cat] = (b.exp[cat] || 0) - amount;
      st.stats.totalSpent -= amount;
    }
    // keep only the last 8 months of budget detail
    const keys = Object.keys(m.budget);
    if (keys.length > 8) delete m.budget[keys[0]];
    this.sim.bus.emit('money', { amount, cat, label });
  }

  earn(amount, cat, label) {
    if (amount <= 0) return 0;
    this.m.checking += amount;
    this.record(amount, cat, label);
    return amount;
  }

  /** Gig / business income with flat withholding. Returns the net amount. */
  earnTaxed(gross, cat, label) {
    const tax = Math.round(gross * BALANCE.tax.sideIncomeRate);
    this.sim.state.stats.taxesPaid += tax;
    this.sim.taxes?.income('side', gross, tax);
    return this.earn(gross - tax, cat, label);
  }

  cardRoom() {
    const c = this.sim.state.credit.card;
    return c ? Math.max(0, c.limit - c.balance) : 0;
  }
  /** Money the player can spend right now (checking + unused credit). */
  available() {
    return Math.max(0, this.m.checking) + this.cardRoom();
  }
  canPay(amount) {
    return this.available() >= amount - 0.005;
  }

  /**
   * Voluntary purchase. Uses checking first, then the credit card.
   * @returns true when paid
   */
  spend(amount, cat, label, opts = {}) {
    amount = Math.round(amount * 100) / 100;
    if (amount <= 0) return true;
    const m = this.m;
    if (m.checking >= amount) {
      m.checking -= amount;
      this.record(-amount, cat, label);
      return true;
    }
    const card = this.sim.state.credit.card;
    if (opts.credit !== false && card && card.limit - card.balance >= amount) {
      card.balance += amount;
      this.record(-amount, cat, label + ' (카드)', 'card');
      return true;
    }
    if (!opts.silent) this.sim.bus.emit('toast', { icon: '💸', title: '돈이 부족합니다', text: `${label}: ${fmtMoney(amount)} 필요.`, kind: 'bad' });
    return false;
  }

  /**
   * A bill: checking, then savings, then the card. No overdraft.
   * @returns true when fully paid, false when missed
   */
  payBill(amount, cat, label) {
    const m = this.m;
    amount = Math.round(amount * 100) / 100;
    if (amount <= 0) return true;
    if (m.checking + m.savings < amount) {
      const card = this.sim.state.credit.card;
      const need = amount - Math.max(0, m.checking) - m.savings;
      if (!card || card.limit - card.balance < need) return false;
      card.balance += need;
      this.record(-need, cat, label + ' (카드)', 'card');
      amount -= need;
      if (amount <= 0) return true;
    }
    if (m.checking < amount) {
      const pull = amount - Math.max(0, m.checking);
      m.savings -= pull;
      m.checking += pull;
      this.sim.bus.emit('toast', { icon: '🏦', title: '저축에서 인출', text: `${label}을(를) 충당하기 위해 저축에서 ${fmtMoney(pull)}을(를) 가져왔습니다.`, kind: 'warn' });
    }
    m.checking -= amount;
    this.record(-amount, cat, label);
    return true;
  }

  /** Unavoidable charge (medical...). May overdraw checking, with a fee. */
  charge(amount, cat, label) {
    if (this.payBill(amount, cat, label)) return;
    const m = this.m;
    m.checking -= amount;
    this.record(-amount, cat, label);
    if (m.checking < 0) {
      m.checking -= BALANCE.bank.overdraftFee;
      this.record(-BALANCE.bank.overdraftFee, 'fees', '초과 인출 수수료');
      this.sim.bus.emit('toast', { icon: '⚠️', title: '마이너스 통장', text: `계좌가 마이너스입니다. ${fmtMoney(BALANCE.bank.overdraftFee)} 수수료가 붙었습니다.`, kind: 'bad' });
    }
  }

  /**
   * Money moving between cash and an asset (investments, property, deposits).
   * Shown in the activity list but kept out of the budget and earned/spent stats.
   * @returns false when a negative amount is not covered by checking
   */
  assetTx(amount, label) {
    const m = this.m;
    amount = Math.round(amount * 100) / 100;
    if (amount < 0 && m.checking < -amount - 0.005) {
      this.sim.bus.emit('toast', { icon: '💸', title: '돈이 부족합니다', text: `${label}: 입출금 계좌에 ${fmtMoney(-amount)} 필요.`, kind: 'bad' });
      return false;
    }
    m.checking += amount;
    m.txs.unshift({ id: m.nextTx++, t: Math.floor(this.sim.state.time.total), amount, cat: 'asset', label, account: 'checking' });
    if (m.txs.length > 160) m.txs.length = 160;
    this.sim.bus.emit('money', { amount, cat: 'asset', label });
    return true;
  }

  transfer(from, to, amount) {
    const m = this.m;
    amount = Math.floor(Math.min(amount, m[from]) * 100) / 100;
    if (amount <= 0) return false;
    m[from] -= amount;
    m[to] += amount;
    m.txs.unshift({ id: m.nextTx++, t: Math.floor(this.sim.state.time.total), amount: 0, cat: 'transfer', label: `이체 ${fmtMoney(amount)} → ${to === 'savings' ? '저축' : to === 'checking' ? '입출금' : to}`, account: to });
    this.sim.bus.emit('money', {});
    return true;
  }

  // ------------------------------------------------------------ net worth
  breakdown() {
    const st = this.sim.state;
    const cash = st.money.checking + st.money.savings;
    let investments = 0;
    const prices = st.market?.prices || {};
    for (const sym in st.portfolio.holdings) investments += st.portfolio.holdings[sym].qty * (prices[sym] ?? st.portfolio.holdings[sym].avg);
    let property = 0;
    for (const p of st.properties) property += p.value;
    let vehicles = 0;
    for (const v of st.vehicles) vehicles += v.value;
    let business = 0;
    for (const b of st.businesses) if (b.active) business += b.value || 0;
    let debt = st.credit.card ? st.credit.card.balance : 0;
    for (const l of st.loans) debt += l.balance;
    return { cash, investments, property, vehicles, business, debt, total: cash + investments + property + vehicles + business - debt };
  }
  netWorth() {
    return this.breakdown().total;
  }

  // -------------------------------------------------------------- bills
  /** The share of the rent you pay yourself (a roommate pays 45%, a partner you live with half). */
  rentShare() {
    if (this.sim.rel?.livesWith()) return 1 - HOUSEHOLD.share;
    return this.sim.state.home.roommate ? 0.55 : 1;
  }
  /** Recurring monthly bills as [{label, amount, cat, when:'first'|'mid'}]. */
  monthlyBills() {
    const st = this.sim.state;
    const city = this.sim.city;
    const pi = city.priceIndex || 1;
    const B = BALANCE.bills;
    const out = [];
    const home = st.home;
    const ht = HOME_BY_ID[home.type];
    // a roommate covers 45% of the rent; a partner you live with splits rent and utilities
    const pay = this.rentShare();
    if (!home.owned && home.rent > 0) out.push({ label: `월세 — ${ht.name}${pay < 1 ? ' (본인 부담분)' : ''}`, amount: Math.round(home.rent * pay), cat: 'rent', when: 'first', rent: true });
    const shared = this.sim.rel?.livesWith() ? 1 - HOUSEHOLD.share : 1;
    out.push({ label: `공과금${shared < 1 ? ' (본인 부담분)' : ''}`, amount: Math.round(BALANCE.housing.utilitiesPerRoom * Math.max(1, ht.tier) * pi * (home.type === 'couch' ? 0.4 : 1) * shared), cat: 'utilities', when: 'first' });
    out.push({ label: '휴대폰 요금제', amount: Math.round(B.phone * pi), cat: 'phone', when: 'mid' });
    const insured = st.job && st.job.level >= 2;
    if (!insured) out.push({ label: '건강보험', amount: Math.round(B.healthInsurance * pi), cat: 'insurance', when: 'mid' });
    if (!home.owned && home.type !== 'couch') out.push({ label: '임차인 보험', amount: B.rentersInsurance, cat: 'insurance', when: 'mid' });
    for (const v of st.vehicles) out.push({ label: `차량 보험·유류비 — ${VEHICLE_BY_ID[v.model]?.name || '차'}`, amount: Math.round((VEHICLE_BY_ID[v.model]?.upkeep || 150) * pi), cat: 'transit', when: 'mid' });
    for (const e of st.bills.extras) out.push({ label: e.label, amount: e.amount, cat: e.cat || 'other', when: 'first', extra: e });
    for (const s of st.bills.subscriptions) out.push({ label: s.label, amount: s.amount, cat: s.cat || 'phone', when: 'mid' });
    return out;
  }

  chargeBills(when) {
    const st = this.sim.state;
    const bus = this.sim.bus;
    let total = 0;
    let missed = 0;
    for (const b of this.monthlyBills()) {
      if (b.when !== when) continue;
      if (this.payBill(b.amount, b.cat, b.label)) {
        total += b.amount;
        if (b.extra?.once) b.extra.paid = true;
        if (b.rent) {
          st.bills.missedRent = 0;
          creditEvent(this.sim, 'onTime');
        }
      } else {
        missed++;
        creditEvent(this.sim, 'missed');
        if (b.rent) {
          st.bills.missedRent++;
          const fee = Math.round(b.amount * BALANCE.housing.lateFee);
          st.bills.extras.push({ label: '연체 월세 + 수수료', amount: b.amount + fee, cat: 'rent', once: true });
          bus.emit('toast', { icon: '🚨', title: '월세 미납!', text: `${fmtMoney(b.amount)}을(를) 내지 못했습니다. ${fmtMoney(fee)} 연체료와 함께 다음 달로 이월되고 신용점수가 떨어졌습니다.`, kind: 'bad', long: true });
          if (st.bills.missedRent >= BALANCE.housing.evictAfterMissed) this.evict();
        } else bus.emit('toast', { icon: '⚠️', title: `${b.label} 미납`, text: '돈이 부족했습니다. 신용점수가 떨어졌습니다.', kind: 'bad' });
      }
    }
    // one-off extras are cleared once charged
    st.bills.extras = st.bills.extras.filter((e) => !(e.once && e.paid));
    if (total > 0) bus.emit('toast', { icon: '🧾', title: when === 'first' ? '월세·공과금 납부 완료' : '월간 청구서 납부 완료', text: `계좌에서 ${fmtMoney(total)}이(가) 빠져나갔습니다.`, kind: missed ? 'warn' : 'info' });
  }
  evict() {
    const st = this.sim.state;
    const city = this.sim.city;
    const d = city.districts.find((x) => x.id === st.home.districtId) || city.districts[0];
    st.home = { type: 'couch', districtId: d.id, rent: rentFor('couch', city, d), owned: false, propertyId: null, layout: null, furniture: null, styleScore: 0 };
    st.bills.missedRent = 0;
    st.bills.extras = st.bills.extras.filter((e) => !e.once);
    this.sim.bus.emit('toast', { icon: '📦', title: '퇴거', text: '월세를 두 번 못 냈습니다. 다시 일어설 때까지 친구 집 소파에서 지냅니다.', kind: 'bad', long: true });
    this.sim.bus.emit('homeChanged', {});
  }

  // ----------------------------------------------------------- periodic
  daily() {
    const st = this.sim.state;
    const day = dayOf(st.time.total);
    if (isBillDay(day)) this.chargeBills('first');
    if (isMidBillDay(day)) this.chargeBills('mid');
    if (day % 28 === 0 && day > 0) this.monthly();
    // net-worth history (one point per day, capped)
    const nw = this.netWorth();
    st.money.history.push({ d: day, v: Math.round(nw) });
    if (st.money.history.length > 400) st.money.history.splice(0, st.money.history.length - 400);
    if (nw > st.stats.maxNetWorth) st.stats.maxNetWorth = nw;
    // heads-up the day before rent
    if (isBillDay(day + 1)) {
      const due = this.monthlyBills().filter((b) => b.when === 'first').reduce((s, b) => s + b.amount, 0);
      const have = st.money.checking + st.money.savings;
      this.sim.bus.emit('toast', { icon: '📅', title: '내일이 월세 납부일', text: `${fmtMoney(due)}이(가) 청구됩니다. 현재 보유 ${fmtMoney(have)}.`, kind: have >= due ? 'info' : 'bad', long: true });
    }
  }

  monthly() {
    const m = this.m;
    if (m.savings > 0) {
      const interest = Math.round(m.savings * (BALANCE.bank.savingsAPY / 12) * 100) / 100;
      if (interest >= 0.01) {
        m.savings += interest;
        this.record(interest, 'investment', '저축 이자', 'savings');
      }
    }
  }
}
