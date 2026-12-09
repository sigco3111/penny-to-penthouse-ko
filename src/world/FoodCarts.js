// Street food carts: halal, hot dogs, pretzels, ice cream, coffee & bagels,
// fruit, churros & elote, dumplings. Carts stand near street corners all over
// the city (plus the park and transit carts), each with its own menu, a sign
// on both sides and a striped umbrella. Vendors are run by world/StreetLife.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { labelTexture } from './Textures.js';
import { vehicleGeometry, carMaterial } from './CarModel.js';

const F = (id, name, icon, price, needs, line) => ({ id, name, icon, price, needs, line });

export const CART_KINDS = {
  halal: {
    name: '할랄 카트', sign: '할랄 푸드', icon: '🥙', body: '#f4f1ea', band: '#c53a3a', umb: ['#e8c23a', '#c53a3a'], steam: true,
    menu: [
      F('overrice', '치킨 오버 라이스', '🍛', 9, { hunger: 55, fun: 4 }, '화이트 소스, 핫 소스, 냅킨 듬뿍.'),
      F('gyro', '양고기 기로스', '🥙', 8, { hunger: 46, fun: 3 }, '꽉 말아서 육즙이 흐릅니다.'),
      F('falafel', '팔라펠 랩', '🧆', 7, { hunger: 40 }, '바삭하고 허브 향 가득, 아직 뜨겁습니다.'),
      F('soda', '캔 소다', '🥤', 2, { energy: 4, fun: 3 }, '쿨러에서 막 꺼낸 차가움.'),
    ],
  },
  hotdog: {
    name: '핫도그 카트', sign: '핫도그', icon: '🌭', body: '#f4f1ea', band: '#2f6db5', umb: ['#2f6db5', '#f2c230'], steam: true,
    menu: [
      F('hotdog', '핫도그', '🌭', 4, { hunger: 32, fun: 3 }, '머스터드, 양파, 완벽합니다.'),
      F('chilidog', '칠리 치즈 도그', '🌭', 5.5, { hunger: 40, fun: 5 }, '엉망이 됩니다. 그래도 값어치 있어요.'),
      F('knish', '감자 크니시', '🥟', 3.5, { hunger: 26 }, '뜨겁고 묵직하고 든든합니다.'),
      F('soda', '캔 소다', '🥤', 2, { energy: 4, fun: 3 }, '쿨러에서 막 꺼낸 차가움.'),
    ],
  },
  pretzel: {
    name: '프레첼 & 견과 카트', sign: '프레첼 · 견과', icon: '🥨', body: '#e9e4d8', band: '#3f6e4a', umb: ['#3f6e4a', '#f4f1ea'], steam: false,
    menu: [
      F('pretzel', '소프트 프레첼', '🥨', 3.5, { hunger: 22 }, '따뜻하고 짭짤, 1분이면 순삭.'),
      F('nuts', '허니 로스트 견과', '🥜', 4, { hunger: 12, fun: 5 }, '냄새가 반 블록을 갑니다.'),
      F('cocoa', '핫 초콜릿', '☕', 3.5, { fun: 7, energy: 4 }, '손까지 따뜻해집니다.'),
    ],
  },
  icecream: {
    name: '아이스크림 카트', sign: '아이스크림', icon: '🍦', body: '#fbf4f6', band: '#e86ab0', umb: ['#e86ab0', '#f4f1ea'], steam: false,
    menu: [
      F('icecream', '아이스크림 콘', '🍦', 4.5, { hunger: 10, fun: 14 }, '먹는 속도보다 빨리 녹습니다.'),
      F('snowcone', '무지개 빙수', '🍧', 3.5, { fun: 12, energy: 3 }, '혀가 파랗게 물듭니다.'),
      F('sundae', '선데 컵', '🍨', 5.5, { hunger: 14, fun: 16 }, '스프링클, 소스, 위에 체리까지.'),
      F('lemonade', '생 레모네이드', '🍋', 3, { fun: 6, energy: 5 }, '차갑고 새콤. 딱 좋습니다.'),
    ],
  },
  coffee: {
    name: '커피 & 베이글 카트', sign: '커피 · 베이글', icon: '☕', body: '#f0ece4', band: '#7a4a2a', umb: ['#7a4a2a', '#e8d6b8'], steam: true,
    menu: [
      F('cartcoffee', '연하고 달콤한 커피', '☕', 2.5, { energy: 18 }, '파란 종이컵, 뜨끈뜨끈.'),
      F('bagel', '크림치즈 베이글', '🥯', 3.5, { hunger: 26 }, '토스트하고 발라서 호일에 쌌습니다.'),
      F('roll', '버터 롤빵', '🍞', 2.5, { hunger: 18 }, '단순하고 클래식.'),
      F('donut', '글레이즈 도넛', '🍩', 2, { hunger: 12, fun: 8 }, '한 시간은 손가락이 끈적입니다.'),
    ],
  },
  fruit: {
    name: '과일 가판대', sign: '신선 과일', icon: '🍓', body: '#f4f1ea', band: '#2f8f4a', umb: ['#2f8f4a', '#f2b33d'], steam: false,
    menu: [
      F('fruitcup', '과일 컵', '🍓', 4, { hunger: 14, health: 3 }, '멜론, 파인애플, 딸기.'),
      F('mango', '꼬치 망고', '🥭', 5, { hunger: 16, fun: 6 }, '칠리와 라임을 곁들여.'),
      F('banana', '바나나 두 개', '🍌', 1, { hunger: 12 }, '1달러. 가성비 최고.'),
      F('coconut', '코코넛 워터', '🥥', 4, { energy: 6, fun: 4 }, '껍질에 빨대 바로 꽂아 줍니다.'),
    ],
  },
  churro: {
    name: '츄러스 & 엘로테 카트', sign: '츄러스 · 엘로테', icon: '🌽', body: '#f7efe0', band: '#e07b39', umb: ['#e07b39', '#2f8f8f'], steam: true,
    menu: [
      F('churros', '츄러스', '🥖', 4, { hunger: 14, fun: 10 }, '사방에 시나몬 슈가.'),
      F('elote', '엘로테', '🌽', 4.5, { hunger: 24, fun: 6 }, '마요, 코티하, 칠리, 라임.'),
      F('aguafresca', '아구아 프레스카', '🍹', 3.5, { fun: 6, energy: 6 }, '수박, 얼음 위에.'),
    ],
  },
  dumpling: {
    name: '만두 카트', sign: '만두', icon: '🥟', body: '#f4f1ea', band: '#b5343c', umb: ['#b5343c', '#e9c04c'], steam: true,
    menu: [
      F('dumplings', '돼지고기 만두 (6개)', '🥟', 5, { hunger: 32, fun: 4 }, '부쳐서 고추기름과 함께.'),
      F('scallion', '파전', '🫓', 4, { hunger: 24 }, '바삭하고 기름진 게 최고의 맛.'),
      F('bubbletea', '버블티', '🧋', 5.5, { fun: 10, energy: 5 }, '펄 추가.'),
    ],
  },
};
// the station newsstand sells from the same kind of menu (not a street cart)
CART_KINDS.newsstand = {
  name: '신문 가판대', sign: '신문', icon: '📰', body: '#3f5a3a', band: '#2b3a28', umb: ['#3f5a3a', '#f4f1ea'], steam: false,
  menu: [
    F('water', '생수', '💧', 2, { energy: 4 }, '계산대 옆 냉장고에서 막 꺼낸 차가운 물.'),
    F('candy', '초콜릿 바', '🍫', 2, { hunger: 10, fun: 4 }, '기차 오기 전에 다 먹게 됩니다.'),
    F('paper', '신문', '📰', 1.5, { fun: 7 }, '타고 가며 읽을 거리.'),
    F('gum', '껌 한 통', '🍬', 1, { fun: 2 }, '민트 향.'),
  ],
};
// food trucks parked at the kerb (not street carts)
const TRUCKS = {
  taco_truck: { name: '타코 트럭', sign: 'TACOS EL SOL', icon: '🌮', body: '#f2c230', band: '#c53a3a', umb: ['#c53a3a', '#3fbf7a'], menu: [
    F('tacos3', '알 파스토르 타코 3개', '🌮', 9, { hunger: 42, fun: 6 }, '파인애플, 고수, 라임 한 번 짜서.'),
    F('burrito', '든든 부리토', '🌯', 11, { hunger: 58, fun: 4 }, '운동으로 쳐도 될 무게.'),
    F('horchata', '오르차타', '🥛', 4, { fun: 5, energy: 4 }, '시나몬과 얼음.'),
  ] },
  burger_truck: { name: '버거 트럭', sign: 'SMASH BROS BURGERS', icon: '🍔', body: '#1d1f24', band: '#e9c04c', umb: ['#e9c04c', '#1d1f24'], menu: [
    F('smash', '더블 스매시 버거', '🍔', 12, { hunger: 55, fun: 7 }, '바삭한 가장자리, 녹은 치즈, 비밀 소스.'),
    F('fries', '로디드 프라이', '🍟', 7, { hunger: 30, fun: 5 }, '치즈, 베이컨 비트, 냅킨 잔뜩.'),
    F('shake', '밀크셰이크', '🥤', 6, { fun: 10, hunger: 10 }, '빨대가 서 있을 만큼 걸쭉.'),
  ] },
  kbbq_truck: { name: '한식 BBQ 트럭', sign: 'SEOUL ON WHEELS', icon: '🥢', body: '#f4f1ea', band: '#2f6db5', umb: ['#2f6db5', '#c53a3a'], menu: [
    F('bulgogi', '불고기 덮밥', '🍚', 12, { hunger: 52, fun: 5 }, '달콤하고 훈연 향, 위에 계란 프라이.'),
    F('kfc', '한국식 프라이드 치킨', '🍗', 11, { hunger: 44, fun: 8 }, '두 번 튀겨 고추장 글레이즈.'),
    F('tteok', '매운 떡볶이', '🌶️', 8, { hunger: 30, fun: 6 }, '쫄깃하고 화끈.'),
  ] },
  crepe_truck: { name: '크레페 트럭', sign: 'LA PETITE CRÊPE', icon: '🥞', body: '#e8c6d8', band: '#7a3f6a', umb: ['#7a3f6a', '#f4f1ea'], menu: [
    F('nutella', '초콜릿-헤이즐넛 크레페', '🥞', 8, { hunger: 22, fun: 12 }, '종이 콘에 접어 줍니다. 엉망, 완벽.'),
    F('savory', '햄 치즈 갈레트', '🧀', 10, { hunger: 38 }, '메밀, 가장자리는 바삭.'),
    F('latte', '카페 오 레', '☕', 4, { energy: 14 }, '그릇만 한 컵에.'),
  ] },
  lobster_truck: { name: '랍스터 롤 트럭', sign: 'HARBOR LOBSTER CO.', icon: '🦞', body: '#c53a3a', band: '#f4f1ea', umb: ['#f4f1ea', '#2f6db5'], menu: [
    F('lobroll', '랍스터 롤', '🦞', 24, { hunger: 40, fun: 14 }, '버터 발라 토스트하고 수북이. 한 푼도 안 아깝습니다.'),
    F('chowder', '클램 차우더', '🥣', 9, { hunger: 34 }, '크리미하고 오이스터 크래커와 함께.'),
    F('lemonade2', '생 레모네이드', '🍋', 4, { fun: 6, energy: 5 }, '차갑고 새콤.'),
  ] },
  greek_truck: { name: '그리스 트럭', sign: 'OPA! STREET FOOD', icon: '🥙', body: '#f4f1ea', band: '#2f5aa3', umb: ['#2f5aa3', '#f4f1ea'], menu: [
    F('souvlaki', '치킨 수블라키 피타', '🥙', 10, { hunger: 46, fun: 5 }, '자지키, 토마토, 양파, 감자튀김까지 안에.'),
    F('spanakopita', '스파나코피타', '🥧', 6, { hunger: 24 }, '겉바속버(터).'),
    F('baklava', '바클라바', '🍯', 4, { hunger: 10, fun: 9 }, '손가락에 꿀이 다 묻습니다.'),
  ] },
};
Object.assign(CART_KINDS, TRUCKS);
export const TRUCK_IDS = Object.keys(TRUCKS);
export const CART_IDS = Object.keys(CART_KINDS).filter((k) => k !== 'newsstand' && !TRUCKS[k]);

class Bag {
  constructor() {
    this.list = [];
  }
  add(geo, color, x, y, z, ry) {
    geo = geo.index ? geo.toNonIndexed() : geo;
    geo.rotateY(ry);
    geo.translate(x, y, z);
    const n = geo.attributes.position.count;
    const c = new THREE.Color(color);
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    geo.deleteAttribute('uv');
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.list.push(geo);
  }
}
const bx = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cy = (r0, r1, h, x = 0, y = 0, z = 0, s = 10) => new THREE.CylinderGeometry(r0, r1, h, s).translate(x, y, z);

/** One cart in local coordinates (front, where customers stand, faces +z). */
function cartGeometry(bag, k, x, y, z, ry) {
  const g = (geo, c) => bag.add(geo, c, x, y, z, ry);
  const steel = '#b9bdc3';
  g(bx(1.8, 0.95, 0.9, 0, 0.75, 0), k.body);
  g(bx(1.82, 0.26, 0.92, 0, 0.6, 0), k.band);
  g(bx(1.9, 0.06, 1.0, 0, 1.25, 0), steel);
  // glass sneeze guard and the grill / display on top
  g(bx(1.6, 0.32, 0.03, 0, 1.44, 0.42), '#cfe3ea');
  g(bx(0.7, 0.12, 0.5, -0.45, 1.34, -0.05), k.steam ? '#3a3d44' : '#d9d9d9');
  g(bx(0.5, 0.18, 0.4, 0.45, 1.37, -0.05), '#d9d9d9');
  // wheels, handle, a cooler on the side
  for (const wx of [-0.75, 0.75]) g(cy(0.24, 0.24, 0.1, wx, 0.24, -0.47, 14).rotateX(0), '#26282d');
  g(cy(0.025, 0.025, 0.9, -1.05, 1.0, 0, 6).rotateZ(Math.PI / 2), steel);
  g(bx(0.5, 0.45, 0.5, 1.2, 0.22, 0.1), '#2f6db5');
  // umbrella: pole and eight alternating panels
  g(cy(0.035, 0.035, 1.6, 0.6, 2.05, -0.25, 6), steel);
  for (let i = 0; i < 8; i++) g(new THREE.ConeGeometry(1.5, 0.55, 1, 1, true, (i * Math.PI) / 4, Math.PI / 4).translate(0.6, 3.05, -0.25), k.umb[i % 2]);
}

/** Carts on street corners (and the visuals for every vendor cart spot). */
export function buildFoodCarts(ctx) {
  const { blocks, K, rng, colliders, places, reserved, group, cfg } = ctx;
  const Y = K.CURB;
  const share = cfg.foodCarts ?? 0.36;
  const doors = places.map((p) => [p.doorX, p.doorZ]);
  const clear = (x, z) => {
    for (const p of reserved) if ((p.x - x) ** 2 + (p.z - z) ** 2 < 3.4 * 3.4) return false;
    for (const [dx, dz] of doors) if ((dx - x) ** 2 + (dz - z) ** 2 < 3.2 * 3.2) return false;
    return !colliders.pointBlocked(x, 0.5, z, 0.9);
  };
  const SIDES = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  let n = 0;
  for (const b of blocks) {
    if (['zoo', 'airport', 'campus'].includes(b.kind)) continue;
    if (rng() > share) continue;
    // a corner: one side of the block, near one end
    const [nx, nz] = SIDES[Math.floor(rng() * 4)];
    const t = rng() < 0.5 ? -16.5 : 16.5;
    const e = K.BLOCK / 2 - 1.6;
    const x = b.cx + nx * e - nz * t;
    const z = b.cz + nz * e + nx * t;
    if (!clear(x, z)) continue;
    const ry = Math.atan2(-nx, -nz);
    const kind = CART_IDS[Math.floor(rng() * CART_IDS.length)];
    const hw = nx ? 0.55 : 1.0;
    const hd = nx ? 1.0 : 0.55;
    colliders.add(x - hw, z - hd, x + hw, z + hd, 1.4);
    reserved.push({ x, z });
    ctx.vendors.push({ x, z, ry, kind: 'cart', cart: kind, id: `corner_${b.i}_${b.j}`, corner: true });
    n++;
  }
  // every cart spot (parks, transit, corners) gets its cart
  const bag = new Bag();
  const signs = new Map();
  for (const v of ctx.vendors) {
    const k = CART_KINDS[v.cart] || CART_KINDS.hotdog;
    cartGeometry(bag, k, v.x, Y, v.z, v.ry);
    // sign on the front (customers) and the back (the street)
    for (const back of [false, true]) {
      const p = new THREE.PlaneGeometry(1.6, 0.4);
      if (back) p.rotateY(Math.PI);
      p.translate(0, 0.86, back ? -0.465 : 0.465);
      p.rotateY(v.ry);
      p.translate(v.x, Y, v.z);
      if (!signs.has(k)) signs.set(k, []);
      signs.get(k).push(p);
    }
  }
  if (bag.list.length) {
    const mesh = new THREE.Mesh(mergeGeometries(bag.list), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  for (const [k, list] of signs) {
    const mat = new THREE.MeshBasicMaterial({ map: labelTexture(k.sign, { icon: k.icon, bg: k.band, accent: k.umb[1] === '#f4f1ea' ? '#1d1f24' : k.umb[1], w: 512, h: 128 }), toneMapped: false });
    mat.userData.ownMap = true;
    group.add(new THREE.Mesh(mergeGeometries(list), mat));
  }
  return n;
}

/**
 * Food trucks parked in the kerb lane beside parks and landmark plazas, with
 * the serving window on the sidewalk side. Spots join ctx.vendors (truck: true).
 */
export function buildFoodTrucks(ctx, lane) {
  const { group, colliders, K, rng, blocks, roadCenter, N } = ctx;
  const spots = [];
  const sites = blocks.filter((b) => b.kind === 'park' || b.kind === 'landmark').slice(0, 10);
  for (const b of sites) {
    // the north side of the block (when there is a street there), parked toward the east
    if (b.j === 0) continue;
    const z = roadCenter(b.j) + lane;
    const x = b.cx + (rng() - 0.5) * 20;
    spots.push({ x, z, ry: Math.PI / 2, nx: 0, nz: 1, kind: TRUCK_IDS[spots.length % TRUCK_IDS.length] });
    void N;
  }
  const mat = carMaterial();
  const types = {};
  for (const s of spots) (types[s.kind] ||= []).push(s);
  const geo = vehicleGeometry('box', { low: true }).body;
  const inst = new THREE.InstancedMesh(geo, mat, spots.length);
  const bag = new Bag();
  const signs = new Map();
  const m4 = new THREE.Matrix4();
  spots.forEach((s, i) => {
    const k = CART_KINDS[s.kind];
    m4.makeRotationY(s.ry).setPosition(s.x, 0, s.z);
    inst.setMatrixAt(i, m4);
    inst.setColorAt(i, new THREE.Color(k.body));
    // serving window, counter, awning on the sidewalk side (local +x is the sidewalk when ry = PI/2... use the normal)
    const side = (geo2, color) => bag.add(geo2, color, s.x, 0, s.z, 0);
    const wx = s.x;
    const wz = s.z + s.nz * 1.12;
    side(new THREE.BoxGeometry(2.4, 1.0, 0.06).translate(0, 1.55, 0).translate(wx - s.x, 0, wz - s.z), '#1a1b1f');
    side(new THREE.BoxGeometry(2.6, 0.06, 0.4).translate(0, 1.05, 0).translate(wx - s.x, 0, wz - s.z + s.nz * 0.18), '#c9ced6');
    side(new THREE.BoxGeometry(2.9, 0.06, 1.0).rotateX(-s.nz * 0.35).translate(0, 2.35, 0).translate(wx - s.x, 0, wz - s.z + s.nz * 0.45), k.band);
    const p = new THREE.PlaneGeometry(2.6, 0.62).translate(s.x, 2.75, s.z + s.nz * 1.13);
    if (!signs.has(k)) signs.set(k, []);
    signs.get(k).push(p);
    colliders.add(s.x - 3.4, s.z - 1.15, s.x + 3.4, s.z + 1.15, 3);
    // the cook stands inside at the window; customers queue on the sidewalk
    ctx.vendors.push({ x: s.x, z: s.z + s.nz * 2.2, ry: Math.atan2(0, -s.nz) + Math.PI, kind: 'cart', cart: s.kind, id: 'truck_' + i, truck: true, vx: s.x, vz: s.z + s.nz * 0.55, vy: 0.75 });
  });
  if (spots.length) {
    inst.instanceColor.needsUpdate = true;
    inst.castShadow = true;
    group.add(inst);
    const mesh = new THREE.Mesh(mergeGeometries(bag.list), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }));
    mesh.castShadow = true;
    group.add(mesh);
    for (const [k, list] of signs) {
      const mat2 = new THREE.MeshBasicMaterial({ map: labelTexture(k.sign, { icon: k.icon, bg: k.band, accent: k.umb[1] }), toneMapped: false });
      mat2.userData.ownMap = true;
      group.add(new THREE.Mesh(mergeGeometries(list), mat2));
    }
  }
  ctx.truckSpots = spots;
  return spots.length;
}

/** Rising steam puffs over a cart's grill (added to the vendor's group). */
export function steamPuffs() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat.clone());
    m.userData.phase = i / 4;
    g.add(m);
  }
  g.userData.tick = (t) => {
    for (const m of g.children) {
      const p = (t * 0.45 + m.userData.phase) % 1;
      m.position.set(-0.45 + Math.sin(p * 9 + m.userData.phase * 6) * 0.08, 1.45 + p * 1.1, 0.9);
      m.scale.setScalar(0.6 + p * 1.6);
      m.material.opacity = 0.32 * (1 - p);
    }
  };
  return g;
}
