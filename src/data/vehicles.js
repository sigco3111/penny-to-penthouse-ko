// Cars sold at the dealer (all fictional makes).
//  top    top speed in m/s        accel  m/s²        grip  steering response
//  upkeep monthly insurance + fuel + maintenance (× city priceIndex)
//  body   body style (world/CarModel.js BODIES)   size  [width, height, length] scale of that body
//  style  adds to popularity like an outfit does

export const VEHICLES = [
  { id: 'dart', name: '중고 다트 해치백', icon: '🚙', price: 6500, top: 15, accel: 5, grip: 1.0, upkeep: 150, body: 'compact', size: [1, 1, 1], colors: ['#8a8d92', '#b0463c', '#3f5f8a'], style: 0, desc: '주행거리 많고 가격은 저렴. 목적지까지는 데려다줍니다. 라이드셰어 근무도 열립니다.' },
  { id: 'kaze', name: '카제 시티 컴팩트', icon: '🚗', price: 17500, top: 17, accel: 6, grip: 1.1, upkeep: 160, body: 'compact', size: [1, 1, 1], colors: ['#c53a3a', '#f4f4f2', '#2f8f8f', '#e9c04c'], style: 1, desc: '매일 아침 시동이 걸리고, 어디든 주차되고, 기름도 적게 먹습니다. 누구나 한 번쯤 타본 차.' },
  { id: 'metro', name: '에이펙스 메트로 세단', icon: '🚗', price: 19500, top: 19, accel: 6.5, grip: 1.1, upkeep: 190, body: 'sedan', size: [1, 1, 1], colors: ['#f4f4f2', '#27406b', '#1d1f24', '#c53a3a'], style: 2, desc: '합리적이고 믿음직하고 기억에 안 남는. 회계사가 타는 차.' },
  { id: 'hauler', name: '블루보닛 홀러 픽업', icon: '🛻', price: 33000, top: 18, accel: 6, grip: 0.95, upkeep: 260, body: 'pickup', size: [1, 1, 1], colors: ['#c53a3a', '#f4f4f2', '#3a4254'], style: 3, desc: '뭐든 싣습니다. 손재주 있는 친구들이 갑자기 자주 전화합니다.' },
  { id: 'trail', name: '서밋 트레일 SUV', icon: '🚙', price: 42000, top: 20, accel: 7, grip: 1.05, upkeep: 280, body: 'suv', size: [1, 1, 1], colors: ['#3f5f4a', '#1d1f24', '#d9c7a8'], style: 4, desc: '높은 시트, 부드러운 승차감, 친구들 전원 탑승.' },
  { id: 'e1', name: '볼틱스 E1 일렉트릭', icon: '⚡', price: 49000, top: 23, accel: 10, grip: 1.25, upkeep: 140, body: 'sport', size: [1, 0.98, 0.97], colors: ['#f4f4f2', '#5ab0ff', '#1d1f24'], style: 6, desc: '조용하고 놀랄 만큼 빠릅니다. 유지비도 적게 듭니다.' },
  { id: 'vektor', name: '노르트베르크 벡터 스포츠 세단', icon: '🚘', price: 56000, top: 26, accel: 9.5, grip: 1.3, upkeep: 360, body: 'sport', size: [1, 1, 1], colors: ['#1d2a4a', '#f4f4f2', '#8a8d92', '#1d1f24'], style: 7, desc: '정확한 조향, 풀스로틀의 으르렁, 아주 진지한 그릴.' },
  { id: 'titan', name: '타이탄 박스 트럭', icon: '🚚', price: 52000, top: 15, accel: 4, grip: 0.8, upkeep: 380, body: 'box', size: [1, 1, 1], colors: ['#f4f4f2', '#2f5aa3', '#c53a3a'], style: 1, desc: '아파트 하나를 통째로 한 번에 이사. 주차는 별개의 이야기.' },
  { id: 'stinger', name: '에이펙스 스팅어 쿠페', icon: '🏎️', price: 79000, top: 29, accel: 11, grip: 1.4, upkeep: 420, body: 'coupe', size: [1, 1, 1], colors: ['#e9c04c', '#c53a3a', '#1d1f24'], style: 9, desc: '두 좌석, 과한 출력, 실용성 제로. 사람들이 쳐다봅니다.' },
  { id: 'monarch', name: '모나크 GT', icon: '👑', price: 168000, top: 31, accel: 12, grip: 1.35, upkeep: 650, body: 'sport', size: [1.04, 1.02, 1.06], colors: ['#1d1f24', '#f4f4f2', '#5a4fd0'], style: 14, desc: '모든 것이 수제 스티치. 성공을 말해 주는 차.' },
  { id: 'furia', name: '벨로체 푸리아 V12', icon: '🏎️', price: 340000, top: 37, accel: 15, grip: 1.55, upkeep: 1400, body: 'supercar', size: [1, 1, 1], colors: ['#e9c04c', '#3fbf5a', '#f07a1a', '#c53a3a', '#1d1f24'], style: 22, desc: '시저 도어 웨지에 V12 굉음. 세 블록 밖에서도 고개가 돌아갑니다.' },
];
export const VEHICLE_BY_ID = Object.fromEntries(VEHICLES.map((v) => [v.id, v]));

export const CAR = {
  depreciationPerMonth: 0.013,
  sellBack: 0.85, // of current value at the dealer
  minDown: 0.1,
  valetFee: 25,
};
