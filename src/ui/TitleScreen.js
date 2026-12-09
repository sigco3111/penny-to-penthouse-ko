// Title screen overlay. The Game renders the 3D sunset skyline flyover behind it.
import { h, btn } from './dom.js';
import { latestSlot, listSlots } from '../core/SaveSystem.js';
import { openSlots, openSettings, openCredits } from './Menus.js';

export class TitleScreen {
  constructor(game) {
    this.game = game;
    this.el = h('div.title-screen');
    game.ui.append(this.el);
    this.off = game.events.on('slotsChanged', () => this.render());
    this.render();
  }

  render() {
    const game = this.game;
    const latest = latestSlot();
    const any = listSlots().some((s) => s.meta);
    this.el.replaceChildren(
      h(
        'div.title-box',
        h('div.logo', h('div.logo-top', 'PENNY', h('span', ' TO')), h('div.logo-bottom', 'PENTHOUSE')),
        h('div.tagline', '무일푼에서 시작해, 모든 것을 이루세요.'),
        h(
          'div.title-menu',
          latest ? btn('이어하기', () => game.loadGame(latest), 'primary') : null,
          btn('새 인생', () => game.newLife(), latest ? '' : 'primary'),
          any ? btn('불러오기', () => openSlots(game, 'load')) : null,
          btn('설정', () => openSettings(game)),
          btn('크레딧', () => openCredits(game)),
        ),
      ),
      h('div.title-foot', 'A life simulation by Quan Bui · Built with Claude'),
    );
  }

  close() {
    this.off();
    this.el.remove();
  }
}
