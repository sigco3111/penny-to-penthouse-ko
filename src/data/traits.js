// Personality traits. `mods` are multipliers (or additive bonuses where noted)
// read by the simulation through sim/Player.js -> mod(state, key).
//
// Multiplier keys used across the sim:
//   perfGain      work performance gained per shift
//   xpGain        all skill learning          xp_<skill>  one skill's learning
//   priceMul      shop prices                 relGain     friendship gained
//   relDecay      friendship lost over time   followerGain social followers gained
//   decay_<need>  how fast a need drains      gain_<need>  how much activities restore
//   nightEnergy   energy drain between 10pm-4am
//   investVol     market swing on your holdings (risk AND reward)
//   homeBonus     need restoration at home    giftPower   effect of gifts
//   interview     additive bonus to interview success (0.1 = +10%)
//   bizLuck       additive bonus to business success chance

export const TRAITS = [
  { id: 'ambitious', name: '야망가', icon: '🚀', desc: '업무 성과가 20% 빨리 쌓이지만, 재미가 10% 더 빨리 닳습니다.', mods: { perfGain: 1.2, decay_fun: 1.1 } },
  { id: 'frugal', name: '절약가', icon: '🪙', desc: '가게의 모든 것이 10% 저렴합니다.', mods: { priceMul: 0.9 } },
  { id: 'charismatic', name: '카리스마', icon: '✨', desc: '우정이 25% 빨리 쌓이고 면접이 잘 풀립니다.', mods: { relGain: 1.25, interview: 0.1 } },
  { id: 'nightowl', name: '올빼미', icon: '🦉', desc: '늦은 밤 에너지 소모가 40% 적지만, 그 외에는 약간 느립니다.', mods: { nightEnergy: 0.6, decay_energy: 1.04 } },
  { id: 'fitness', name: '운동 마니아', icon: '💪', desc: '체력이 50% 빨리 오르고 건강이 천천히 닳습니다.', mods: { xp_fitness: 1.5, decay_health: 0.6, decay_energy: 0.95 } },
  { id: 'creative', name: '창의적인', icon: '🎨', desc: '창의력이 50% 빨리 오르고 게시물의 팔로워가 20% 더 늘어납니다.', mods: { xp_creativity: 1.5, followerGain: 1.2 } },
  { id: 'genius', name: '천재', icon: '🧠', desc: '모든 스킬을 25% 빨리 배우지만, 사교가 더 빨리 닳습니다.', mods: { xpGain: 1.25, decay_social: 1.15 } },
  { id: 'lazy', name: '게으름뱅이', icon: '🛋️', desc: '끈기 부족: 업무 성과가 15% 느리게 쌓이고 에너지가 빨리 닳습니다. 휴식은 더 재밌습니다.', mods: { perfGain: 0.85, decay_energy: 1.12, gain_fun: 1.2 } },
  { id: 'generous', name: '관대한', icon: '🎁', desc: '선물 효과가 50% 더 크고 우정이 천천히 식습니다.', mods: { giftPower: 1.5, relDecay: 0.6 } },
  { id: 'risktaker', name: '위험 감수자', icon: '🎲', desc: '투자 변동폭이 25% 더 크고(양방향), 과감한 사업 베팅이 더 잘 맞습니다.', mods: { investVol: 1.25, bizLuck: 0.08, interview: 0.04 } },
  { id: 'homebody', name: '집순이·집돌이', icon: '🏡', desc: '집에서 욕구가 25% 빨리 회복되고 사교가 천천히 닳습니다.', mods: { homeBonus: 1.25, decay_social: 0.8 } },
  { id: 'social', name: '사교의 달인', icon: '🦋', desc: '사교 효과가 30% 더 크고 친구도 쉽게 사귀지만, 금방 외로워집니다.', mods: { gain_social: 1.3, relGain: 1.12, decay_social: 1.2 } },
];
export const TRAIT_BY_ID = Object.fromEntries(TRAITS.map((t) => [t.id, t]));
