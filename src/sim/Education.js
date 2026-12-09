// Learning: college programmes (degrees/certifications, one class a day),
// online courses and books.
import { PROGRAMS, PROGRAM_BY_ID, ONLINE_BY_ID, BOOK_BY_ID } from '../data/courses.js';
import { SKILL_BY_ID } from '../data/archetypes.js';
import { hourOf } from '../core/Clock.js';
import { fmtMoney } from '../core/utils.js';
import { addSkill, skillLevel, mod } from './Player.js';
import { moodFactor } from './Needs.js';

export class Education {
  constructor(sim) {
    this.sim = sim;
  }
  get e() {
    return this.sim.state.education;
  }
  has(id) {
    return this.e.degrees.includes(id) || this.e.certs.includes(id);
  }

  /** Can the player enrol? Returns { ok, reason }. */
  canEnroll(id) {
    const p = PROGRAM_BY_ID[id];
    const st = this.sim.state;
    if (this.has(id)) return { ok: false, reason: '수료 완료' };
    if (this.e.enrolled) return { ok: false, reason: this.e.enrolled.id === id ? '수강 중' : '지금 듣는 과정부터 마치세요' };
    const r = p.req || {};
    if (r.anyDegree && !this.e.degrees.length) return { ok: false, reason: '학사 학위가 필요합니다' };
    if (r.degree && !r.degree.some((d) => this.e.degrees.includes(d))) return { ok: false, reason: `필요: ${r.degree.map((d) => PROGRAM_BY_ID[d].name).join(' 또는 ')}` };
    if (r.cert && !r.cert.some((c) => this.has(c))) return { ok: false, reason: `필요: ${r.cert.map((c) => PROGRAM_BY_ID[c].name).join(' 또는 ')}` };
    for (const s in r.skills || {}) if (skillLevel(st, s) < r.skills[s]) return { ok: false, reason: `필요: ${SKILL_BY_ID[s].name} ${r.skills[s]}` };
    return { ok: true };
  }

  tuition(id) {
    const st = this.sim.state;
    let t = PROGRAM_BY_ID[id].tuition * (this.sim.city.priceIndex ? 0.85 + this.sim.city.priceIndex * 0.15 : 1);
    if (st.flags.scholarship) t *= 1 - st.flags.scholarship;
    return Math.round(t / 50) * 50;
  }

  /** pay: 'cash' | 'loan' */
  enroll(id, pay) {
    const sim = this.sim;
    const p = PROGRAM_BY_ID[id];
    if (!this.canEnroll(id).ok) return false;
    const cost = this.tuition(id);
    if (pay === 'loan') sim.loans.take('student', cost, `학자금 대출 — ${p.name}`);
    else if (!sim.finance.spend(cost, 'education', `등록금 — ${p.name}`, { credit: false })) return false;
    sim.taxes?.deduct('tuition', cost);
    this.e.enrolled = { id, done: 0, lastDay: -1 };
    sim.state.flags.scholarship = 0;
    sim.bus.emit('toast', { icon: p.icon, title: `등록 완료: ${p.name}`, text: `대학에서 하루 1회(오전 8시~오후 8시) 총 ${p.sessions}회 수업.${pay === 'loan' ? ` ${fmtMoney(cost)} 학자금 대출로 충당.` : ''}`, kind: 'good', long: true });
    sim.bus.emit('enrolled', { id });
    return true;
  }

  /** Why the player cannot attend class right now, or null. */
  classBlock() {
    const en = this.e.enrolled;
    if (!en) return '수강 중인 과정이 없습니다.';
    if (en.lastDay === this.sim.day) return '오늘은 이미 수업에 참석했습니다.';
    const h = hourOf(this.sim.state.time.total);
    if (h < 8 || h >= 20) return '수업 시간은 오전 8시부터 오후 8시까지입니다.';
    return null;
  }

  attendClass() {
    const sim = this.sim;
    const st = sim.state;
    if (this.classBlock()) return null;
    const en = this.e.enrolled;
    const p = PROGRAM_BY_ID[en.id];
    const focus = moodFactor(st);
    sim.advance(p.hours * 60, { rates: { energy: -3.2, fun: -2.2, social: 2.5 } });
    for (const s in p.skills) addSkill(sim, s, (p.skills[s] / p.sessions) * focus * 1.6);
    en.done++;
    en.lastDay = sim.day;
    const out = { done: en.done, total: p.sessions, finished: false };
    if (en.done >= p.sessions) {
      (p.kind === 'degree' ? this.e.degrees : this.e.certs).push(p.id);
      this.e.enrolled = null;
      st.flags.careerNews = true;
      out.finished = true;
      sim.bus.emit('toast', { icon: '🎓', title: `졸업: ${p.name}!`, text: '새로운 커리어 단계가 열렸습니다.', kind: 'good', long: true });
      sim.bus.emit('graduated', { id: p.id, kind: p.kind });
    }
    return out;
  }

  dropOut() {
    this.e.enrolled = null;
  }

  // ---- online courses ---------------------------------------------------------
  onlineState(id) {
    return this.e.online?.[id];
  }
  buyOnline(id) {
    const o = ONLINE_BY_ID[id];
    const sim = this.sim;
    if (skillLevel(sim.state, o.skill) < o.min) return false;
    if (!sim.finance.spend(Math.round(o.price * mod(sim.state, 'priceMul')), 'education', `온라인 강좌 — ${o.name}`)) return false;
    (this.e.online ||= {})[id] = { done: 0, day: -1, n: 0 };
    return true;
  }
  /** One 1-hour lesson; at most two lessons per course per day. */
  lesson(id) {
    const sim = this.sim;
    const o = ONLINE_BY_ID[id];
    const s = this.e.online?.[id];
    if (!s || s.done >= o.lessons) return null;
    if (s.day !== sim.day) (s.day = sim.day), (s.n = 0);
    if (s.n >= 2) return { blocked: '하루 2강이 한도입니다. 소화할 시간을 가지세요.' };
    s.n++;
    sim.advance(60, { rates: { energy: -2.5, fun: sim.state.inventory.items.headphones ? -1 : -3 } });
    addSkill(sim, o.skill, o.xp * moodFactor(sim.state));
    s.done++;
    if (s.done >= o.lessons) {
      addSkill(sim, o.skill, o.xp);
      sim.bus.emit('toast', { icon: o.icon, title: `강좌 수료: ${o.name}`, text: '수료 보너스가 추가됐습니다.', kind: 'good' });
      sim.bus.emit('courseDone', { id });
    }
    return { done: s.done, total: o.lessons };
  }

  // ---- books ---------------------------------------------------------------------
  buyBook(id) {
    const b = BOOK_BY_ID[id];
    const st = this.sim.state;
    if (st.inventory.books[id] != null) return false;
    if (!this.sim.finance.spend(Math.round(b.price * mod(st, 'priceMul')), 'education', `책 — ${b.name}`)) return false;
    st.inventory.books[id] = 0;
    return true;
  }
  readBook(id) {
    const sim = this.sim;
    const st = sim.state;
    const b = BOOK_BY_ID[id];
    if (st.inventory.books[id] == null || st.inventory.books[id] >= b.sittings) return null;
    sim.advance(60, { rates: { fun: 4, energy: -1 } });
    addSkill(sim, b.skill, b.xp * moodFactor(st));
    st.inventory.books[id]++;
    return { done: st.inventory.books[id], total: b.sittings };
  }
}

export { PROGRAMS };
