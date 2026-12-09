// X: actions and emotes. Wave, cheer, dance (passers-by may tip you), jumping
// jacks, sit on the ground, take a phone call, snap a selfie.
import { h, btn } from './dom.js';
import { dialog } from './Menus.js';

export const EMOTES = [
  { id: 'wave', icon: '👋', name: '손 흔들기', time: 2.2 },
  { id: 'cheer', icon: '🙌', name: '환호', time: 2.4 },
  { id: 'dance', icon: '💃', name: '춤추기', hint: '움직일 때까지 춤춥니다. 사람들 근처에서 추면 팁을 받을 수도.' },
  { id: 'jacks', icon: '🤸', name: '팔벌려뛰기', hint: '건강에 좋지만 에너지 소모. 움직이면 멈춥니다.' },
  { id: 'sit', icon: '🧘', name: '바닥에 앉기', hint: '잠시 휴식. 움직이면 일어납니다.' },
  { id: 'phone', icon: '📞', name: '전화 통화', hint: '수다 떨기. 움직이면 끊습니다.' },
  { id: 'selfie', icon: '🤳', name: '셀카 찍기', time: 2 },
];

/** Activity rates while an emote is held (sim.advance). */
export const EMOTE_RATES = {
  dance: { rates: { fun: 8, energy: -5 } },
  jacks: { rates: { health: 4, energy: -9, fun: 2 } },
  sit: { rates: { energy: 3, fun: 3 } },
  phone: { rates: { social: 6 } },
  volley: { rates: { fun: 10, health: 3, social: 4, energy: -5 } },
  hoops: { rates: { fun: 10, health: 4, social: 4, energy: -7 } },
  soccer: { rates: { fun: 10, health: 4, social: 4, energy: -7 } },
};

export function openEmotes(game) {
  const el = dialog(game, {
    title: '🎭 Actions',
    body: h(
      'div.emote-grid',
      EMOTES.map((e) =>
        btn(`${e.icon}  ${e.name}`, () => {
          game.closeOverlay(el);
          startEmote(game, e);
        }),
      ),
    ),
  });
}

export function startEmote(game, e) {
  const p = game.player;
  if (game.vehicles.driving || p.riding) return game.events.emit('toast', { icon: '🎭', title: '지금은 안 됩니다', text: '먼저 차(또는 자전거)에서 내리세요.', kind: 'info' });
  if (p.sitting) game.standUp();
  p.emote = { id: e.id, t: e.time || 0, held: !e.time, tipT: 6 };
  if (e.hint) game.hud.hint('emote_' + e.id, e.hint, 6);
  if (e.id === 'selfie') {
    const sim = game.sim;
    const why = sim.social.postOptions(game.postContext()).selfie;
    game.audio?.play('shutter');
    if (why) game.events.emit('toast', { icon: '🤳', title: '멋진 셀카', text: '카메라 롤에 저장됐습니다. (' + why + ')', kind: 'info' });
    else {
      const r = sim.social.post('selfie', game.postContext());
      game.events.emit('toast', { icon: '🤳', title: '셀카 게시됨', text: `팔로워 +${r.gain}`, kind: 'good' });
    }
  }
}

/** Per frame while an emote plays: timers and street tips for dancing. */
export function updateEmote(game, dt) {
  const em = game.player.emote;
  if (!em) return;
  if (em.hit > 0) em.hit -= dt;
  if (!em.held) {
    em.t -= dt;
    if (em.t <= 0) game.player.emote = null;
    return;
  }
  if (em.id === 'dance' && !game.inside) {
    em.tipT -= dt;
    if (em.tipT <= 0) {
      em.tipT = 8 + Math.random() * 10;
      const c = game.crowd;
      const p = game.player.pos;
      let watchers = 0;
      for (let i = 0; i < c.n; i++) if (c.alive[i] && (c.x[i] - p.x) ** 2 + (c.z[i] - p.z) ** 2 < 12 * 12) watchers++;
      if (watchers >= 2 && Math.random() < 0.55) {
        const tip = [1, 2, 5][Math.floor(Math.random() * 3)];
        game.sim.finance.earn(tip, 'tips', '길거리 춤 팁');
        game.audio?.play('cash');
        game.events.emit('toast', { icon: '💵', title: `행인이 $${tip}의 팁을 줬습니다`, text: '멋진 춤이네요!', kind: 'good' });
      }
    }
  }
}
