// Doormen in uniform outside the grand hotel, banks and finance towers (7 AM
// to 11 PM). Say hello and they'll pass on a tip about the city.
import * as THREE from 'three';
import { createRig } from '../characters/CharacterFactory.js';
import { animateRig } from '../characters/Animation.js';
import { randomAppearance } from '../characters/Customization.js';
import { hourOf } from '../core/Clock.js';
import { mulberry32, hashStr } from '../core/utils.js';

const TYPES = ['hotel', 'bank', 'office_finance'];
const NEAR = 60;
const TIPS = [
  '금요일과 토요일 밤 9시에 항구 위 불꽃놀이. 다리 위가 명당이죠.',
  '스케이트 파크에서 5달러에 보드를 빌려줍니다. 겁이 없다면 쿼터 파이프를 타보세요.',
  '클럽 줄은 10시 넘으면 길어집니다. 경비원에게 20달러면 효과 만점이죠.',
  '점심시간에 푸드트럭이 공원 옆에 섭니다. 랍스터 롤은 값어치를 합니다.',
  '7일 승차권은 열두 번 정도 타면 본전입니다.',
  '동물원은 9시에 엽니다. 일찍 가면 사육사가 판다에게 먹이 주는 걸 볼 수 있어요.',
  '길가에서 손을 흔들면 택시가 바로 섭니다. 아니면 정류장에서 버스를 기다리세요.',
  '밤의 타임스퀘어는 장관입니다. 빨간 계단에 앉아 그냥 올려다보세요.',
];

export class Doormen {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.live = new Map();
  }

  setCity(city) {
    this.clear();
    this.city = city;
    this.spots = city.places.filter((p) => TYPES.includes(p.type) && p.lot).map((p) => ({ p, x: p.doorX + p.nx * 1.3 + p.nz * 1.7, z: p.doorZ + p.nz * 1.3 - p.nx * 1.7, ry: Math.atan2(p.nx, p.nz) }));
    this.game.scene.add(this.group);
  }

  clear() {
    for (const s of this.live.values()) {
      s.rig.group.removeFromParent();
      s.rig.dispose();
    }
    this.live.clear();
    this.group.removeFromParent();
  }

  update(dt, pos, inside) {
    if (!this.spots) return;
    const hr = hourOf(this.game.state.time.total);
    const on = !inside && hr >= 7 && hr < 23;
    for (const s of this.spots) {
      const near = on && (s.x - pos.x) ** 2 + (s.z - pos.z) ** 2 < NEAR * NEAR;
      let d = this.live.get(s.p.id);
      if (!near) {
        if (d) {
          d.rig.group.removeFromParent();
          d.rig.dispose();
          this.live.delete(s.p.id);
        }
        continue;
      }
      if (!d) {
        const rng = mulberry32(hashStr(s.p.id + 'door'));
        const hotel = s.p.type === 'hotel';
        const c = hotel ? '#6b1f2b' : '#1f2a44';
        const rig = createRig({ ...randomAppearance(rng), top: 'uniform', topColor: c, badgeColor: '#e9c04c', patchColor: '#e9c04c', bottom: 'slacks', bottomColor: c, shoes: 'dress', shoeColor: '#141518', hat: 'policecap', hatColor: c, accessory: 'none', carry: 'none', facial: 'none' });
        rig.group.position.set(s.x, this.city.K.CURB, s.z);
        rig.group.rotation.y = s.ry;
        this.group.add(rig.group);
        d = { rig, s, wave: 0 };
        this.live.set(s.p.id, d);
      }
      // a wave when you walk up
      const close = (s.x - pos.x) ** 2 + (s.z - pos.z) ** 2 < 4 * 4;
      d.wave = close ? d.wave + dt : 0;
      animateRig(d.rig, dt, { speed: 0, grounded: true, waving: d.wave > 0 && d.wave < 1.6, talking: d.chat > 0 });
      if (d.chat > 0) d.chat -= dt;
    }
  }

  interactable(pos) {
    for (const d of this.live.values()) {
      if ((d.s.x - pos.x) ** 2 + (d.s.z - pos.z) ** 2 < 2 * 2) return { label: '🎩 Say hello to the doorman', action: () => this.chat(d) };
    }
    return null;
  }

  chat(d) {
    const game = this.game;
    d.chat = 5;
    game.sim.state.needs.social = Math.min(100, game.sim.state.needs.social + 4);
    game.events.emit('toast', { icon: '🎩', title: '"Good day to you!"', text: TIPS[Math.floor(Math.random() * TIPS.length)], kind: 'info', long: true });
  }
}
