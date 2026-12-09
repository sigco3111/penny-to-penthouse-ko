// "First Day": an optional guided start. Wake up in your rented room, check
// your phone, buy a coffee, apply for a job, make a friend. Progress is driven
// by game events, so the player is never locked into a script.
import { h, btn } from './dom.js';
import { dialog } from './Menus.js';
import { fmtMoney } from '../core/utils.js';

const REWARD = 60;

export class Tutorial {
  constructor(game) {
    this.game = game;
    this.moved = 0;
    this._last = null;
    const cafe = () => game.city.places.find((p) => p.type === 'cafe');
    this.steps = [
      { id: 'move', title: '좋은 아침! 방을 둘러보세요', sub: 'W A S D 이동 · 마우스 드래그 시점 · Shift 달리기' },
      { id: 'phone', title: '폰을 확인하세요', sub: 'Tab을 누르세요. 은행, 구직, 지도 — 인생 전부가 폰 안에 있습니다.' },
      { id: 'coffee', title: '커피 사기', sub: () => `문으로 나가서(E) GPS 경로를 따라 ${cafe()?.name || '카페'}(으)로 가세요. 카운터에서 주문하세요.`, enter: () => game.map.setWaypoint(cafe()) },
      { id: 'job', title: '첫 일자리에 지원하세요', sub: '폰(Tab) → 구직 → 채용 공고 → 지원. 초급 직무는 경력 불필요.', enter: () => game.map.setWaypoint(null) },
      { id: 'friend', title: '친구 사귀기', sub: '이름표가 뜬 사람들이 벤치에 앉거나 가게 근처에 있습니다. 다가가서 E를 누르세요.' },
    ];
    // doing a later step early still counts: jump ahead instead of making the player repeat it
    const on = (ev, id, test) =>
      game.events.on(ev, (p) => {
        const i = this.steps.findIndex((s) => s.id === id);
        if (!this.active || i < this.flags.step || (test && !test(p))) return;
        this.flags.step = i;
        this.next();
      });
    on('phoneOpened', 'phone');
    on('activityDone', 'coffee', (p) => ['coffee', 'pastry', 'cafe_meal'].includes(p.id));
    on('interview', 'job');
    on('hired', 'job');
    on('talked', 'friend');
  }

  get flags() {
    return this.game.state?.flags.tutorial;
  }
  get active() {
    return !!this.flags?.active;
  }
  get step() {
    return this.steps[this.flags.step] || this.steps[0];
  }

  /** Offer the tutorial at the start of a new life. */
  offer() {
    const game = this.game;
    const f = this.flags;
    f.active = false;
    const el = dialog(game, {
      title: '☀️ Your first day',
      closable: false,
      body: h('div', h('p', `지금 가진 것은 ${fmtMoney(game.state.money.checking)}, 월세 방 하나, 그리고 알아가야 할 도시 전부입니다.`), h('p.muted', '2분 안내를 시작할까요? 이동, 폰, 커피 사기, 일자리 구하기, 사람 만나기를 다룹니다.')),
      buttons: [
        btn('건너뛰기 — 혼자 알아볼게요', () => {
          f.done = true;
          game.closeOverlay(el);
        }),
        btn('"첫날" 시작', () => {
          f.active = true;
          f.step = 0;
          game.closeOverlay(el);
        }, 'primary'),
      ],
    });
  }

  next() {
    const game = this.game;
    const f = this.flags;
    f.step++;
    game.audio?.play('success');
    if (f.step >= this.steps.length) {
      f.active = false;
      f.done = true;
      game.sim.finance.earn(REWARD, 'gift', '고향에서 보낸 도시 정착 선물');
      game.events.emit('toast', { icon: '🎓', title: '첫날 완료!', text: `가족이 축하로 ${fmtMoney(REWARD)}을(를) 보냈습니다. 이제 인생을 일구세요. 폰에서 목표를 확인하세요.`, kind: 'good', long: true });
      game.events.emit('tutorialDone', {});
      return;
    }
    this.step.enter?.();
  }

  /** HUD objective while the tutorial is running. */
  objective() {
    if (!this.active) return null;
    const s = this.step;
    return [`${this.flags.step + 1}/${this.steps.length} · ${s.title}`, typeof s.sub === 'function' ? s.sub() : s.sub];
  }

  update() {
    if (!this.active || this.step.id !== 'move') return;
    const p = this.game.player.pos;
    if (this._last) this.moved += Math.hypot(p.x - this._last.x, p.z - this._last.z);
    this._last = { x: p.x, z: p.z };
    if (this.moved > 1.5) {
      this.moved = 0;
      this._last = null;
      this.next();
    }
  }
}
