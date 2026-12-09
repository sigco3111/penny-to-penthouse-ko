// Investable assets. All companies are fictional.
//  kind:  index | stock | crypto | bond
//  vol:   own daily volatility      beta: sensitivity to the whole market
//  div:   dividend / interest yield per game year (paid every 28 days)

export const ASSETS = [
  { sym: 'CITY500', name: '시티 500 인덱스 펀드', kind: 'index', sector: 'market', price: 100, vol: 0, beta: 1, div: 0.015, desc: '모든 대기업의 조각을 담았습니다. 지루하고 분산되어 이기기 어렵습니다.' },
  { sym: 'BOND', name: '국채 펀드', kind: 'bond', sector: 'bonds', price: 50, vol: 0.0012, beta: 0, div: 0.045, desc: '정부에 돈을 빌려줍니다. 작은 변동, 꾸준한 이자.' },
  { sym: 'BYTE', name: '바이트웨이 테크', kind: 'stock', sector: 'tech', price: 142, vol: 0.016, beta: 1.25, div: 0.004, desc: '클라우드 소프트웨어 거인. 빨리 자라고 자주 흔들립니다.' },
  { sym: 'NOVA', name: '노바코어 AI', kind: 'stock', sector: 'tech', price: 61, vol: 0.03, beta: 1.6, div: 0, desc: '적자지만 사랑받고, 변동성이 엄청납니다.' },
  { sym: 'SUMT', name: '서밋 은행', kind: 'stock', sector: 'finance', price: 88, vol: 0.012, beta: 1.1, div: 0.034, desc: '믿을 수 있는 배당의 전통 은행.' },
  { sym: 'KEYS', name: '키스톤 리얼티 트러스트', kind: 'stock', sector: 'realestate', price: 47, vol: 0.011, beta: 0.8, div: 0.055, desc: '아파트 타워를 소유하고 월세를 당신에게 나눠 줍니다.' },
  { sym: 'MERC', name: '머시 헬스 그룹', kind: 'stock', sector: 'health', price: 113, vol: 0.011, beta: 0.7, div: 0.02, desc: '병원과 클리닉. 어떤 경기에도 사람은 아픕니다.' },
  { sym: 'FRSH', name: '프레시카트 마켓', kind: 'stock', sector: 'consumer', price: 39, vol: 0.009, beta: 0.55, div: 0.028, desc: '식료품: 느리고 꾸준하며 불황에 강합니다.' },
  { sym: 'BREW', name: '브룰리 커피', kind: 'stock', sector: 'consumer', price: 54, vol: 0.014, beta: 0.95, div: 0.012, desc: '모든 모퉁이에 카페, 충성스러운 아침 손님들.' },
  { sym: 'VOLT', name: '볼틱스 에너지', kind: 'stock', sector: 'energy', price: 72, vol: 0.018, beta: 1.0, div: 0.03, desc: '전력과 배터리. 원자재 사이클을 탑니다.' },
  { sym: 'APEX', name: '에이펙스 모터스', kind: 'stock', sector: 'auto', price: 33, vol: 0.02, beta: 1.4, div: 0.01, desc: '자동차 제조사: 호황에 날고 불황에 멈춥니다.' },
  { sym: 'GTHM', name: '고담 미디어', kind: 'stock', sector: 'media', price: 26, vol: 0.021, beta: 1.15, div: 0, desc: '스트리밍과 스튜디오. 히트작 하나가 주가를 움직입니다.' },
  { sym: 'PNYC', name: '페니코인', kind: 'crypto', sector: 'crypto', price: 420, vol: 0.06, beta: 0.9, div: 0, desc: '암호화폐. 한 달에 두 배도 절반도 됩니다. 잃어도 되는 돈만 넣으세요.' },
];
export const ASSET_BY_SYM = Object.fromEntries(ASSETS.map((a) => [a.sym, a]));
export const SECTORS = ['tech', 'finance', 'realestate', 'health', 'consumer', 'energy', 'auto', 'media'];

// Company headlines: [good, bad]
export const HEADLINES = {
  tech: [['{n}, 클라우드 수요로 어닝 서프라이즈', '{n}, 장애와 고객 이탈로 타격'], ['{n}, 혁신 제품 공개', '{n}, 반독점 조사 직면']],
  finance: [['{n}, 금리 상승에 사상 최대 이익', '{n}, 부실대출 손실 공시'], ['{n}, 배당 인상', '{n}, 컴플라이언스 위반으로 벌금']],
  realestate: [['{n}, 기록적 임대료에 타워 만실', '{n}, 공실 증가 경고']],
  health: [['{n}, 새 치료 센터 승인 획득', '{n}, 청구 관행으로 피소']],
  consumer: [['{n}, 기존점 매출 급증 발표', '{n}, 제품 리콜에 소비자 외면']],
  energy: [['{n}, 초대형 전력망 배터리 계약 수주', '{n}, 공장 가동 중단에 생산 차질']],
  auto: [['{n}, 신모델이 주문을 못 따라감', '{n}, 차량 20만 대 리콜']],
  media: [['{n}, 모두가 보는 히트작 보유', '{n}, 3분기 연속 가입자 감소']],
  crypto: [['{n}, 대형 펀드 매수에 급등', '{n}, 거래소 해킹에 급락']],
};
