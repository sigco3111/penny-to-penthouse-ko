// Pet UI: the dialog you get when you walk up to your dog, and the counter
// at the pet rescue (adopt a dog, or buy care for the one you have).
import { h, btn } from './dom.js';
import { dialog, confirmBox } from './Menus.js';
import { BREED_BY_ID, PET, petMood } from '../data/pets.js';
import { petStatus, petFoodCost } from '../sim/Pets.js';
import { fmtMoney } from '../core/utils.js';

function happyBar(pet) {
  const [label, icon] = petMood(pet.happy);
  const col = pet.happy >= 60 ? 'var(--good)' : pet.happy >= 30 ? 'var(--accent)' : 'var(--bad)';
  return h('div', h('div.row.between', h('span.muted.small', '행복도'), h('span.small', `${icon} ${label}`)), h('div.bar', h('div.bar-fill', { style: { width: pet.happy + '%', background: col } })));
}

function petCard(game) {
  const pet = game.state.pet;
  const b = BREED_BY_ID[pet.breed];
  const days = game.sim.day - pet.adopted;
  return h(
    'div.card',
    h('div.row.between', h('b', `${b.icon} ${pet.name}`), h('span.muted.small', `${b.name} · ${pet.age + Math.floor(days / 112)} yrs`)),
    happyBar(pet),
    h('div.muted.small', `${petStatus(game.sim)} · food ${petFoodCost(game.sim)}/day · with you for ${days} day${days === 1 ? '' : 's'}`),
  );
}

/** Walk up to your dog and press E. */
export function openPet(game) {
  const sim = game.sim;
  const pet = game.state.pet;
  if (!pet) return;
  const outside = !game.inside;
  const say = (text, kind = 'good') => game.events.emit('toast', { icon: '🐕', title: pet.name, text, kind });
  const el = dialog(game, {
    title: `🐕 ${pet.name}`,
    body: h(
      'div.menu-col',
      petCard(game),
      btn('🤗  Pet and cuddle', () => {
        game.closeOverlay(el);
        game.audio?.play('bark');
        say(sim.pets.cuddle());
      }),
      outside
        ? btn('🎾  Play fetch', () => {
            game.closeOverlay(el);
            game.audio?.play('throw');
            game.pet.onFetched = () => {
              game.audio?.play('bark');
              say(sim.pets.fetched());
            };
            game.pet.throwBall(game.player, game.city.colliders);
          })
        : h('div.muted.small', '공놀이는 공간이 필요합니다. 밖으로, 가급적 공원으로 데려가세요.'),
      btn(`🦴  간식 주기 · ${fmtMoney(sim.pets.price(PET.treat))}`, () => {
        if (!sim.pets.care('treat')) return;
        game.closeOverlay(el);
        game.audio?.play('bark');
        say(`${pet.name} crunches the treat in one second flat.`);
      }),
      h('div.tip', `💡 매일 ${pet.name}(을)를 밖에서 ${PET.walkMinutes}분 산책시키세요. 행복한 강아지는 매일 아침 재미와 사교를 올려줍니다.`),
    ),
  });
}

/** Counter service at the pet rescue. */
export function shelterService(game, place, body, refresh) {
  const sim = game.sim;
  const pet = game.state.pet;
  body.append(h('div.muted', '이곳의 모든 강아지는 예방접종과 마이크로칩을 마치고 가족을 기다립니다. 입양비는 보호소 운영에 쓰입니다.'));
  if (pet) {
    body.append(petCard(game), h('div.sec-title', `${pet.name} 돌보기`));
    const care = [
      ['vet', '🩺', '동물병원 검진', '종합 검진과 예방접종. 마음이 든든합니다.', PET.vet],
      ['groom', '🛁', '미용', '목욕, 빗질, 발톱 정리. 새 강아지처럼 나옵니다.', PET.groom],
      ['toys', '🧸', '장난감 세트', '로프, 삑삑이 오리, 새 공.', PET.toys],
    ];
    for (const [kind, icon, name, desc, price] of care) {
      body.append(
        h(
          'div.slot',
          h('div.lrow-icon', icon),
          h('div.grow', h('div.slot-name', name), h('div.muted.small', desc)),
          btn(fmtMoney(sim.pets.price(price)), () => {
            if (!sim.pets.care(kind)) return;
            game.audio?.play('cash');
            game.events.emit('toast', { icon, title: name, text: `${pet.name} is a very happy dog.`, kind: 'good' });
            refresh();
          }, 'small primary'),
        ),
      );
    }
    body.append(
      btn(`${pet.name}(을)를 보호소에 돌려보내기`, async () => {
        const ok = await confirmBox(game, { title: `${pet.name}(을)를 보낼까요?`, text: `${pet.name}(은)는 새 가족이 입양할 때까지 보호소에 머뭅니다. 정말인가요?`, yes: '보내기', danger: true });
        if (ok) {
          sim.pets.rehome();
          refresh();
        }
      }, 'small'),
    );
    return;
  }
  body.append(h('div.sec-title', '가족을 찾습니다'));
  for (const o of sim.pets.available()) {
    let name = o.name;
    const input = h('input.text', { value: name, maxLength: 16, style: { width: '120px', padding: '4px 8px' }, oninput: (e) => (name = e.target.value), onkeydown: (e) => e.stopPropagation() });
    body.append(
      h(
        'div.slot',
        h('div.lrow-icon', o.breed.icon),
        h('div.grow', h('div.slot-name', `${o.name} · ${o.breed.name}, ${o.age} yr${o.age === 1 ? '' : 's'}`), h('div.muted.small', o.breed.desc)),
        h('div.row', input, btn(`입양 · ${fmtMoney(sim.pets.fee(o.breed))}`, () => {
          if (!sim.pets.adopt(o, name)) return;
          game.audio?.play('bark');
          refresh();
        }, 'small primary')),
      ),
    );
  }
  body.append(h('div.tip', `💡 A dog costs about ${petFoodCost(sim)} a day in food. They follow you everywhere, wait outside shops and ride along in your car.`));
}
