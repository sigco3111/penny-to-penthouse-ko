// The single "what should I do now?" line on the HUD. Derived from state, so
// it is always right after loading a save. Later systems (tutorial, goals)
// can take over through game.objectiveOverride().
import { fmtHour } from '../core/Clock.js';
import { employerName } from './Interact.js';
import { BALANCE } from '../data/balance.js';

export function computeObjective(game) {
  const st = game.state;
  const n = st.needs;
  const override = game.objectiveOverride?.();
  if (override) return override;
  if (n.energy < 14) return ['녹초가 됐습니다', '쓰러지기 전에 집에 가서 침대에서 주무세요.'];
  if (n.hunger < 14) return ['배가 고픕니다', st.inventory.meals > 0 ? '집에서(냉장고) 먹거나 카페에서 간단히 드세요.' : '음식을 사세요: 카페 ☕, 레스토랑 🍽️, 식료품 🛒.'];
  if (n.health < 25) return ['건강이 나쁩니다', '푹 쉬고, 잘 먹거나, 병원 🏥에서 진료를 받으세요.'];
  const j = st.job;
  if (!j) return ['일자리 구하기', '폰을 여세요 (Tab) → 구직. 초급 직무는 경력이 필요 없습니다.'];
  const info = game.sim.jobs.shiftInfo();
  const where = employerName(game, j.career);
  if (info.status === 'ready' || info.status === 'late') return [info.status === 'late' ? '지각입니다!' : '근무가 시작됩니다', `${where}(으)로 가서 업무 공간을 사용하세요 (E).`];
  if (info.status === 'early') return [`${fmtHour(info.start)}에 근무`, `${where}. 구직 앱에서 GPS 목적지를 설정하세요.`];
  if (n.hygiene < BALANCE.needs.low) return ['씻으세요', '집에서 샤워하세요.'];
  if (n.fun < BALANCE.needs.low) return ['즐길 시간', 'TV를 보거나, 게임을 하거나, 외출하세요. 기분이 가라앉고 있습니다.'];
  if (n.social < BALANCE.needs.low) return ['누군가와 대화하세요', '동네 사람들과 대화해 사교 욕구를 채우세요.'];
  const goal = game.goalObjective?.();
  if (goal) return goal;
  return ['인생을 일구세요', '일하고, 배우고, 저축하고 올라가세요. 폰에서 목표와 랭킹을 확인하세요.'];
}
