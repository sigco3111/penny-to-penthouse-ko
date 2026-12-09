// Pause menu, settings, controls, save-slot picker, credits and generic
// dialogs (never alert/confirm/prompt).
import { h, btn } from './dom.js';
import { ACTIONS, PAD_BUTTONS, keyName } from '../core/Input.js';
import { openLifeStory } from './LifeStory.js';
import { listSlots, saveSlot, loadSlot, deleteSlot, exportSave, importSave } from '../core/SaveSystem.js';
import { getCity } from '../data/cities/index.js';
import { ARCHETYPE_BY_ID } from '../data/archetypes.js';
import { fmtMoney } from '../core/utils.js';

/** Generic centred dialog. Returns the overlay element. */
export function dialog(game, { title, body, buttons = [], cls = '', onClose, closable = true, wide = false }) {
  const box = h('div.dialog' + (wide ? '.wide' : '') + (cls ? '.' + cls : ''), title ? h('div.dialog-title', title) : null, h('div.dialog-body', body), buttons.length ? h('div.dialog-foot', buttons) : null);
  const el = h('div.overlay.dim', { onclick: (e) => closable && e.target === el && game.closeOverlay(el) }, box);
  game.openOverlay(el, { onClose, closable });
  return el;
}

/** Promise-based yes/no question. */
export function confirmBox(game, { title, text, yes = '예', no = '취소', danger = false }) {
  return new Promise((resolve) => {
    let answered = false;
    const el = dialog(game, {
      title,
      body: h('div.muted', text),
      onClose: () => !answered && resolve(false),
      buttons: [
        btn(no, () => game.closeOverlay(el)),
        btn(
          yes,
          () => {
            answered = true;
            game.closeOverlay(el);
            resolve(true);
          },
          danger ? 'danger' : 'primary',
        ),
      ],
    });
  });
}

export function openPause(game) {
  if (game.overlays.some((o) => o.el.classList.contains('pause'))) return;
  const el = dialog(game, {
    cls: 'pause',
    title: '일시정지',
    body: h(
      'div.menu-col',
      btn('▶  Resume', () => game.closeOverlay(el), 'primary'),
      btn('💾  Save game', () => openSlots(game, 'save')),
      btn('📂  Load game', () => openSlots(game, 'load')),
      btn('⚙️  Settings', () => openSettings(game)),
      btn('🎮  Controls', () => openControls(game)),
      btn('📖  Life Story', () => openLifeStory(game)),
      btn('🚪  Quit to title', async () => {
        if (await confirmBox(game, { title: '타이틀로 나갈까요?', text: '진행 상황은 먼저 저장됩니다.', yes: '저장하고 나가기' })) {
          game.saveNow();
          game.toTitle();
        }
      }),
    ),
  });
}

export function openControls(game) {
  const input = game.input;
  let listening = null; // action id waiting for a key
  const body = h('div.controls');
  const keysOf = () => ({ ...(game.settings.get('keys') || {}) });
  const render = () => {
    const pad = input.pad?.connected;
    body.replaceChildren(
      h('div.sec-title', '키보드 — 키를 클릭해 변경하세요'),
      ...ACTIONS.map((a) =>
        h(
          'div.kv.bind-row',
          h('span', a.label),
          btn(listening === a.id ? 'Press a key…' : keyName(input.keyFor(a.id)), () => {
            listening = listening === a.id ? null : a.id;
            render();
          }, 'small' + (listening === a.id ? ' primary' : '') + (input.bindings[a.id] && input.bindings[a.id] !== a.key ? ' rebound' : '')),
        ),
      ),
      h('div.kv', h('span.muted', 'Arrow keys move · mouse drag / pointer lock orbits · wheel zooms · Esc pauses')),
      btn('↺ Reset keys to defaults', () => {
        game.settings.set('keys', {});
        listening = null;
        render();
      }, 'small'),
      h('div.sec-title', pad ? `컨트롤러 — ${(input.pad.id || 'connected').split('(')[0].trim()}` : '컨트롤러 (연결하고 아무 버튼이나 누르세요)'),
      h('div.kv', h('span', h('kbd', 'Left stick')), h('span.muted', '걷기 / 운전')),
      h('div.kv', h('span', h('kbd', 'Right stick')), h('span.muted', '시점 돌리기')),
      h('div.kv', h('span', h('kbd', 'D-pad ↑ ↓ / LT')), h('span.muted', '줌')),
      ...PAD_BUTTONS.map(([, , name, what]) => h('div.kv', h('span', h('kbd', name)), h('span.muted', what))),
    );
  };
  // while listening, the next key press becomes the binding (Esc cancels); the old owner of that key gets ours
  input.capture = (e) => {
    if (!listening) return false;
    e.preventDefault();
    if (e.code !== 'Escape') {
      const map = keysOf();
      const act = ACTIONS.find((x) => x.id === listening);
      const mine = input.keyFor(act.id);
      const other = ACTIONS.find((x) => x.id !== act.id && input.keyFor(x.id) === e.code);
      if (other) map[other.id] = mine;
      map[act.id] = e.code;
      for (const x of ACTIONS) if (map[x.id] === x.key) delete map[x.id];
      game.settings.set('keys', map);
    }
    listening = null;
    render();
    return true;
  };
  render();
  dialog(game, { title: '조작법', body, wide: true, onClose: () => (input.capture = null) });
}

export function openCredits(game) {
  dialog(game, {
    title: '크레딧',
    body: h(
      'div.credits',
      h('div.big', 'PENNY TO PENTHOUSE'),
      h('div.muted', '무일푼에서 시작해, 모든 것을 이루세요.'),
      h('p', '기획·개발: ', h('b', 'Quan Bui'), ' (GitHub: DQuanBui)'),
      h('p', 'Built with Claude (Fable 5.2) in VS Code.'),
      h('p.muted', 'Engine: Three.js + Vite. All art, cities, characters and sound are generated procedurally at runtime. Every business and brand in the game is fictional.'),
    ),
  });
}

export function openSettings(game) {
  const s = game.settings;
  const sel = (key, opts) =>
    h(
      'div.seg',
      opts.map(([v, label]) =>
        h(
          'button.seg-btn' + (s.get(key) === v ? '.active' : ''),
          {
            onclick: (e) => {
              s.set(key, v);
              for (const b of e.target.parentElement.children) b.classList.toggle('active', b === e.target);
            },
          },
          label,
        ),
      ),
    );
  const slider = (key, min, max, step, fmt = (v) => Math.round(v * 100) + '%') => {
    const out = h('span.muted', fmt(s.get(key)));
    return h(
      'div.row',
      h('input.slider.grow', {
        type: 'range', min, max, step, value: s.get(key),
        oninput: (e) => {
          s.set(key, +e.target.value);
          out.textContent = fmt(+e.target.value);
        },
      }),
      out,
    );
  };
  const toggle = (key) => sel(key, [[true, 'On'], [false, 'Off']]);
  const line = (label, control) => h('div.set-row', h('div.set-label', label), h('div.set-ctl', control));
  dialog(game, {
    title: '설정',
    wide: true,
    body: h(
      'div.settings',
      h('div.set-group', '그래픽'),
      line('화질 프리셋', sel('graphics', [['low', '낮음'], ['medium', '보통'], ['high', '높음']])),
      line('느려지면 화질 자동 낮추기', toggle('autoQuality')),
      line('FPS 표시', toggle('showFps')),
      line('UI 크기', slider('uiScale', 0.8, 1.3, 0.05)),
      h('div.set-group', '카메라·조작'),
      line('카메라 모드', sel('cameraMode', [['hold', '마우스 드래그'], ['lock', '포인터 잠금']])),
      line('마우스 감도', slider('sensitivity', 0.3, 2.5, 0.05, (v) => v.toFixed(2) + '×')),
      line('Y축 반전', toggle('invertY')),
      line('터치 조작', sel('touch', [['auto', '자동'], ['on', '켜기'], ['off', '끄기']])),
      line('터치 시점 속도', slider('touchLook', 0.4, 2.5, 0.1, (v) => v.toFixed(1) + '×')),
      line('터치 버튼 진동', toggle('haptics')),
      h('div.set-group', '게임'),
      line('시간 속도', sel('timeSpeed', [[0.5, '여유롭게'], [1, '보통'], [2, '빠르게'], [4, '매우 빠르게']])),
      line('매일 자동 저장', toggle('autosave')),
      h('div.set-group', '접근성'),
      line('Reduce flashing (lightning)', toggle('reduceFlashes')),
      line('색각 이상 친화 색상', sel('colorblind', [['off', '끄기'], ['redgreen', '적록 안전'], ['bluey', '청황 안전']])),
      line('고대비 HUD', toggle('contrast')),
      line('움직임 줄이기', sel('reduceMotion', [['auto', '시스템 따름'], ['on', '켜기'], ['off', '끄기']])),
      line('알림 표시 시간', sel('toastTime', [[1, '보통'], [1.75, '길게'], [2.5, '아주 길게']])),
      line('Shift로 달리기 전환', toggle('runToggle')),
      h('div.set-group', '오디오'),
      line('전체 음량', slider('master', 0, 1, 0.05)),
      line('음악', slider('music', 0, 1, 0.05)),
      line('효과음', slider('sfx', 0, 1, 0.05)),
    ),
  });
}

function slotCard(meta) {
  if (!meta) return h('div.grow', h('div.slot-name.muted', '빈 슬롯'), h('div.muted.small', '여기서 새 인생을 시작하세요'));
  const city = getCity(meta.cityId);
  const arch = ARCHETYPE_BY_ID[meta.archetype];
  const hrs = Math.floor(meta.playtime / 3600);
  const mins = Math.floor((meta.playtime % 3600) / 60);
  return h(
    'div.grow',
    h('div.slot-name', `${arch?.icon || ''} ${meta.name}`, h('span.muted.small', ` · ${arch?.name || ''}`)),
    h('div.muted.small', `${city.name} · ${meta.day}일차 · ${meta.age}세${meta.job ? ' · ' + meta.job : ''}`),
    h('div.small', h('span.good', `순자산 ${fmtMoney(meta.netWorth || 0)}`), h('span.muted', ` · 플레이 ${hrs}시간 ${mins}분`)),
  );
}

/**
 * Slot picker. mode: 'save' | 'load' | 'new'
 * onPick(slot) is used for 'new'.
 */
export function openSlots(game, mode, onPick) {
  const body = h('div.menu-col');
  const title = mode === 'save' ? '저장하기' : mode === 'load' ? '불러오기' : '저장 슬롯을 선택하세요';
  const el = dialog(game, { title, body, wide: true });
  const render = () => {
    body.replaceChildren(
      ...listSlots().map(({ slot, meta }) =>
        h(
          'div.slot',
          h('div.slot-num', String(slot)),
          slotCard(meta),
          h(
            'div.row',
            mode === 'save'
              ? btn('저장', async () => {
                  if (meta && slot !== game.slot && !(await confirmBox(game, { title: `슬롯 ${slot}을(를) 덮어쓸까요?`, text: `${meta.name}의 인생이 교체됩니다.`, yes: '덮어쓰기', danger: true }))) return;
                  game.slot = slot;
                  game.saveNow();
                  render();
                }, 'small primary')
              : null,
            mode === 'load' && meta
              ? btn('불러오기', () => {
                  game.closeAllOverlays();
                  game.loadGame(slot);
                }, 'small primary')
              : null,
            mode === 'new'
              ? btn(meta ? '덮어쓰기' : '사용', async () => {
                  if (meta && !(await confirmBox(game, { title: `슬롯 ${slot}을(를) 덮어쓸까요?`, text: `시작하면 ${meta.name}의 인생이 교체됩니다.`, yes: '덮어쓰기', danger: true }))) return;
                  game.closeOverlay(el);
                  onPick(slot);
                }, 'small ' + (meta ? 'danger' : 'primary'))
              : null,
            meta && mode !== 'new'
              ? btn('🗑', async () => {
                  if (await confirmBox(game, { title: `슬롯 ${slot}을(를) 삭제할까요?`, text: '되돌릴 수 없습니다.', yes: '삭제', danger: true })) {
                    deleteSlot(slot);
                    render();
                    game.events.emit('slotsChanged');
                  }
                }, 'small')
              : null,
          ),
        ),
      ),
      h(
        'div.row',
        game.state && mode !== 'new' ? btn('⬇ 현재 게임을 파일로보내기', () => exportSave(game.state, game.saveMeta()), 'small') : null,
        mode !== 'save'
          ? btn('⬆ 저장 파일 가져오기', async () => {
              try {
                const state = await importSave();
                const free = listSlots().find((s) => !s.meta)?.slot || 3;
                if (!saveSlot(free, state, { netWorth: 0 })) throw new Error('저장 실패 — 브라우저 저장소가 가득 찼습니다. 슬롯을 삭제하고 다시 시도하세요.');
                game.events.emit('toast', { icon: '📂', title: '저장 파일을 가져왔습니다', text: `슬롯 ${free}에 저장됐습니다.`, kind: 'good' });
                render();
                game.events.emit('slotsChanged');
              } catch (e) {
                body.append(h('div.bad.small', e.message));
              }
            }, 'small')
          : null,
      ),
    );
  };
  render();
  return el;
}

export { loadSlot };
