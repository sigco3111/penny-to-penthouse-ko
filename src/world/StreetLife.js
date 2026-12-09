// Food-cart vendors and buskers: people who appear at their spots during
// working hours, things the player can do with them, and the busker's guitar
// you can hear as you walk past.
import * as THREE from 'three';
import { createRig } from '../characters/CharacterFactory.js';
import { animateRig } from '../characters/Animation.js';
import { randomAppearance, roleAppearance } from '../characters/Customization.js';
import { STREET_FOOD } from '../data/items.js';
import { CART_KINDS, steamPuffs } from './FoodCarts.js';
import { addNeed } from '../sim/Needs.js';
import { mod } from '../sim/Player.js';
import { mulberry32, hashStr, fmtMoney } from '../core/utils.js';
import { hourOf } from '../core/Clock.js';
import { h, btn } from '../ui/dom.js';
import { dialog } from '../ui/Menus.js';

const SHOW = 70;
const PENTA = [0, 3, 5, 7, 10, 12, 15];

function guitar() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#b5651d', roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8).scale(1, 1.25, 0.35), wood);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.03).translate(0, 0.38, 0), new THREE.MeshStandardMaterial({ color: '#3a2a1e' }));
  g.add(body, neck);
  g.rotation.z = 1.1;
  g.position.set(0.02, 1.05, 0.2);
  return g;
}

/** Cardboard, a paper cup, a hand-written sign, bags and sometimes a cart. */
function sitterProps(withCart) {
  const g = new THREE.Group();
  const card = new THREE.MeshStandardMaterial({ color: '#a8875a', roughness: 1 });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.015, 1.25).translate(0, 0.008, 0.25), card));
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.11, 10).translate(0.32, 0.07, 0.72), new THREE.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.8 }));
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const x = c.getContext('2d');
  x.fillStyle = '#b8955f';
  x.fillRect(0, 0, 256, 192);
  x.fillStyle = '#2a2420';
  x.font = '700 34px "Segoe Print","Comic Sans MS",cursive';
  x.textAlign = 'center';
  x.fillText('뭐든지', 128, 62);
  x.fillText('도움이', 128, 104);
  x.font = '28px "Segoe Print","Comic Sans MS",cursive';
  x.fillText('됩니다', 128, 150);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.27), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  sign.position.set(-0.3, 0.16, 0.7);
  sign.rotation.x = -0.5;
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8).scale(1.3, 0.8, 0.9).translate(-0.48, 0.17, -0.1), new THREE.MeshStandardMaterial({ color: '#3a4a3a', roughness: 1 }));
  g.add(cup, sign, bag);
  if (withCart) {
    const wire = new THREE.MeshStandardMaterial({ color: '#b9bdc3', metalness: 0.6, roughness: 0.4, wireframe: true });
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.85, 3, 3, 4).translate(0.95, 0.68, 0.1), wire);
    const fill = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.8).translate(0.95, 0.66, 0.1), new THREE.MeshStandardMaterial({ color: '#4a5560', roughness: 1 }));
    g.add(basket, fill);
    for (const [wx, wz] of [[0.72, -0.25], [1.18, -0.25], [0.72, 0.45], [1.18, 0.45]]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6).translate(wx, 0.27, wz), new THREE.MeshStandardMaterial({ color: '#b9bdc3', metalness: 0.6, roughness: 0.4 })));
    for (const [wx, wz] of [[0.72, -0.25], [1.18, -0.25], [0.72, 0.45], [1.18, 0.45]]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10).rotateZ(Math.PI / 2).translate(wx, 0.06, wz), new THREE.MeshStandardMaterial({ color: '#1d1f24' })));
  }
  g.traverse((o) => o.isMesh && (o.castShadow = true));
  return g;
}

const SITTER_STORIES = [
  '식당 주방에서 12년을 일했어요. 그러다 가게가 문을 닫았고, 월세가 올랐죠. 생각보다 순식간에 벌어지는 일이에요.',
  '쉼터 침대는 7시에 열어요. 아침이 제일 힘들죠. 멈춰줘서 고마워요. 대부분은 저를 없는 사람 취급하거든요.',
  '배달 밴을 몰았어요. 허리를 다치고, 청구서가 쌓였죠. 지금은 주택 지원 대기 명단에 있어요. 운이 따르길.',
  '금주한 지 8개월 됐어요. 목요일에 창고 면접이 있어요. 행운을 빌어줘요.',
  '이 코너는 괜찮아요. 빵집 주인이 어제 빵을 주거든요. 사람들은 알려진 것보다 따뜻해요.',
];

export class StreetLife {
  constructor(game) {
    this.game = game;
    this.actors = new Map(); // spot id -> { spot, rig, kind }
    this.noteT = 0;
  }

  setCity(city) {
    this.clear();
    this.city = city;
    this.spots = [...(city.vendors || []).map((s) => ({ ...s, kind: 'vendor' })), ...(city.buskers || []).map((s) => ({ ...s, kind: 'busker' })), ...(city.sitters || []).map((s) => ({ ...s, kind: 'sitter' }))];
  }

  clear() {
    for (const a of this.actors.values()) {
      a.rig.group.parent?.remove(a.rig.group);
      a.rig.dispose();
    }
    this.actors.clear();
  }

  active(spot) {
    const hr = hourOf(this.game.state.time.total);
    if (spot.kind === 'sitter') return true;
    if (this.game.weather.wet || this.game.weather.kind === 'snow') return spot.kind === 'vendor' && hr >= 8 && hr < 20;
    return spot.kind === 'vendor' ? hr >= 8 && hr < 21 : hr >= 10 && hr < 22;
  }

  update(dt, pos, inside) {
    if (!this.spots || !this.game.state) return;
    if (inside) return;
    for (const s of this.spots) {
      const d2 = (s.x - pos.x) ** 2 + (s.z - pos.z) ** 2;
      let a = this.actors.get(s.id);
      const want = d2 < SHOW * SHOW && this.active(s);
      if (!want) {
        if (a) {
          a.rig.group.parent?.remove(a.rig.group);
          a.rig.dispose();
          this.actors.delete(s.id);
        }
        continue;
      }
      if (!a) {
        const r = mulberry32(hashStr(s.id));
        const rig = createRig(s.kind === 'sitter' ? roleAppearance('homeless', r) : s.kind === 'vendor' ? roleAppearance('vendor', r) : randomAppearance(r));
        // vendors stand behind the cart, buskers on their spot
        const back = s.kind === 'vendor' ? -0.95 : 0;
        if (s.vx != null) rig.group.position.set(s.vx, s.vy || 0, s.vz);
        else rig.group.position.set(s.x + Math.sin(s.ry) * back, this.city.groundY(s.x, s.z), s.z + Math.cos(s.ry) * back);
        rig.group.rotation.y = s.ry;
        if (s.kind === 'busker') rig.group.add(guitar());
        if (s.kind === 'sitter') rig.group.add(sitterProps(s.cart));
        let steam = null;
        if (s.kind === 'vendor' && CART_KINDS[s.cart]?.steam && !s.truck) rig.group.add((steam = steamPuffs()));
        this.game.scene.add(rig.group);
        a = { spot: s, rig, kind: s.kind, steam };
        this.actors.set(s.id, a);
      }
      animateRig(a.rig, dt, { speed: 0, grounded: true, floor: a.kind === 'sitter', talking: a.kind === 'busker' || (a.kind !== 'sitter' && d2 < 9) || (a.kind === 'sitter' && a.chatT > 0) });
      if (a.chatT > 0) a.chatT -= dt;
      a.steam?.userData.tick(performance.now() / 1000);
    }
    // the busker's guitar: plucked pentatonic notes, louder as you get closer
    this.noteT -= dt;
    if (this.noteT <= 0) {
      this.noteT = 0.28 + Math.random() * 0.35;
      let best = 1e9;
      for (const a of this.actors.values()) if (a.kind === 'busker') best = Math.min(best, (a.spot.x - pos.x) ** 2 + (a.spot.z - pos.z) ** 2);
      const d = Math.sqrt(best);
      if (d < 22) this.game.audio?.pluck(196 * Math.pow(2, PENTA[Math.floor(Math.random() * PENTA.length)] / 12), 0.14 * (1 - d / 22));
    }
  }

  /** Interaction for the nearest vendor or busker, or null. */
  interactable(pos) {
    for (const a of this.actors.values()) {
      const s = a.spot;
      if ((s.x - pos.x) ** 2 + (s.z - pos.z) ** 2 > 2.6 * 2.6) continue;
      if (a.kind === 'vendor') {
        const k = CART_KINDS[s.cart];
        return { label: k ? `${k.icon} ${k.name}: 뭔가 사기` : '길거리 음식 사기', action: () => this.openCart(s) };
      }
      if (a.kind === 'sitter') return { label: '멈춰서 인사하기', action: () => this.openSitter(a) };
      return { label: '버스커 공연 듣기', action: () => this.openBusker() };
    }
    return null;
  }

  openCart(spot) {
    const game = this.game;
    const sim = game.sim;
    const pm = (sim.city.priceIndex || 1) * mod(game.state, 'priceMul');
    const k = CART_KINDS[spot?.cart];
    const el = dialog(game, {
      title: k ? `${k.icon} ${k.name}` : '🌭 길거리 포장마차',
      body: h(
        'div.menu-col',
        h('div.muted', 'Quick, cheap and handed over with a smile.'),
        (k ? k.menu : STREET_FOOD).map((f) => {
          const price = Math.round(f.price * pm * 100) / 100;
          return btn(`${f.icon}  ${f.name}  ·  ${Object.entries(f.needs).map(([k, v]) => `${k} +${v}`).join(' · ')}  ·  ${fmtMoney(price)}`, () => {
            if (!sim.finance.spend(price, 'food', f.name)) return;
            for (const k in f.needs) addNeed(sim, k, f.needs[k]);
            sim.advance(8, { noCollapse: true });
            game.audio?.play('cash');
            game.closeOverlay(el);
            game.events.emit('toast', { icon: f.icon, title: f.name, text: f.line, kind: 'good' });
            game.events.emit('activityDone', { id: f.id });
          });
        }),
      ),
    });
  }

  /** Someone sitting on the pavement: give, buy a meal, or simply talk. */
  openSitter(a) {
    const game = this.game;
    const sim = game.sim;
    const st = game.state;
    const today = sim.day;
    a.helped ||= -1;
    const help = (amount, fun, social, minutes, line, cat = 'other') => {
      if (amount && !sim.finance.spend(amount, cat, '길거리에서 누군가 돕기')) return;
      game.closeOverlay(el);
      sim.advance(minutes, { noCollapse: true });
      addNeed(sim, 'fun', fun);
      addNeed(sim, 'social', social);
      if (a.helped !== today) st.stats.kindness = (st.stats.kindness || 0) + 1;
      a.helped = today;
      a.chatT = 6;
      game.events.emit('toast', { icon: '💛', title: '작은 친절', text: line, kind: 'good' });
    };
    const story = SITTER_STORIES[Math.abs(hashStr(a.spot.id)) % SITTER_STORIES.length];
    const pm = sim.city.priceIndex || 1;
    const el = dialog(game, {
      title: '💛 도움이 필요한 사람',
      body: h(
        'div.menu-col',
        h('div.muted', '납작한 상자 위에 종이컵과 손글씨 팻말을 두고 앉아 있습니다. 당신이 멈추자 고개를 듭니다.'),
        btn('🪙  컵에 몇 달러 넣기  ·  $2', () => help(2, 2, 2, 2, '"고마워요. 정말로요."')),
        btn('💵  $10 주기', () => help(10, 5, 3, 2, '놀라는 표정, 그리고 미소. "좋은 하루 보내세요."')),
        btn(`🥪  따뜻한 식사 사주기  ·  ${fmtMoney(Math.round(9 * pm))}`, () => help(Math.round(9 * pm), 8, 6, 15, '샌드위치와 뜨거운 커피를 들고 돌아왔습니다. "오늘 하루 종일 아무도 안 멈췄어요. 고마워요."', 'food')),
        btn('💬  앉아서 몇 분 이야기하기', () => help(0, 3, 9, 15, story)),
      ),
    });
  }

  openBusker() {
    const game = this.game;
    const sim = game.sim;
    const st = game.state;
    const tip = (amount, fun, social, minutes, line) => {
      if (amount && !sim.finance.spend(amount, 'fun', '버스커 팁')) return;
      game.closeOverlay(el);
      game.fade(() => {
        sim.advance(minutes, { noCollapse: true });
        addNeed(sim, 'fun', fun);
        addNeed(sim, 'social', social);
      });
      if (amount) st.stats.buskerTips = (st.stats.buskerTips || 0) + 1;
      game.events.emit('toast', { icon: '🎸', title: '길거리 음악', text: line, kind: 'good' });
    };
    const el = dialog(game, {
      title: '🎸 버스커',
      body: h(
        'div.menu-col',
        h('div.muted', '기타 케이스가 발밑에 열려 있습니다. 당신이 멈춰서 듣자 고개를 끄덕입니다.'),
        btn('👂  잠시 듣기  ·  20분  ·  무료', () => tip(0, 10, 3, 20, '작은 군중이 모입니다. 20분 동안 도시가 더 아름답게 들립니다.')),
        btn('💵  케이스에 팁 넣기  ·  $5', () => tip(5, 12, 5, 5, '"고마워요, 친구!" 다음 곡은 당신을 향해 연주합니다.')),
        btn('🎶  곡 신청  ·  $20', () => tip(20, 24, 9, 15, '당신이 가장 좋아하는 곡을 연주합니다. 주변 사람들이 따라 부릅니다.')),
      ),
    });
  }
}
