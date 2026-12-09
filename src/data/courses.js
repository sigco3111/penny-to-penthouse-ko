// Education catalogue.
//  PROGRAMS  — taught at the college, one class per day (multi-week).
//              kind: degree | cert   grants: id stored in education.degrees/certs
//  ONLINE    — short phone courses, a lesson is 1 hour anywhere.
//  BOOKS     — bought once, read in 1-hour sittings.
// `skills` is the TOTAL experience handed out over the whole course.

export const PROGRAMS = [
  { id: 'bs_cs', kind: 'degree', name: '컴퓨터공학 학사', icon: '💻', sessions: 28, hours: 2.5, tuition: 24000, skills: { coding: 5, business: 0.8 }, desc: 'IT 업계의 시니어 엔지니어링과 관리직 트랙을 열어 줍니다.' },
  { id: 'ba_business', kind: 'degree', name: '경영학 학사', icon: '💼', sessions: 24, hours: 2.5, tuition: 20000, skills: { business: 4.5, finance: 1.5, charisma: 1 }, desc: '경영, 금융, 창업을 위한 폭넓은 기반.' },
  { id: 'bs_finance', kind: 'degree', name: '금융학 학사', icon: '📊', sessions: 24, hours: 2.5, tuition: 22000, skills: { finance: 5, business: 1.5 }, desc: '금융권 애널리스트 이상 직무에 필요합니다.' },
  { id: 'bs_nursing', kind: 'degree', name: '간호학 학사', icon: '🩺', sessions: 26, hours: 2.5, tuition: 22000, skills: { charisma: 2.5, handiness: 2, fitness: 1 }, desc: '정규 간호사 자격: 의료 사다리의 핵심.' },
  { id: 'ba_arts', kind: 'degree', name: '디자인·미디어 학사', icon: '🎨', sessions: 20, hours: 2.5, tuition: 16000, skills: { creativity: 5, charisma: 1 }, desc: '크리에이티브 커리어를 위한 포트폴리오, 실력, 업계 인맥.' },
  { id: 'mba', kind: 'degree', name: 'MBA', icon: '🎓', sessions: 20, hours: 3, tuition: 48000, req: { anyDegree: true }, skills: { business: 5, finance: 2.5, charisma: 2 }, desc: '임원으로 가는 티켓. 학사 학위가 먼저 필요합니다.' },
  { id: 'md', kind: 'degree', name: '의학박사(MD)', icon: '⚕️', sessions: 36, hours: 3, tuition: 96000, req: { degree: ['bs_nursing'] }, skills: { handiness: 4, charisma: 3 }, desc: '길고 혹독하지만 가치 있습니다: 의료계 의사 직무.' },
  { id: 'bootcamp_code', kind: 'cert', name: '코딩 부트캠프', icon: '⌨️', sessions: 12, hours: 3, tuition: 9500, skills: { coding: 4.5 }, desc: '강도 높은 12회 수업. 대부분의 IT 직무에서 학위로 인정.' },
  { id: 'culinary', kind: 'cert', name: '요리 자격증', icon: '👨‍🍳', sessions: 10, hours: 3, tuition: 6500, skills: { cooking: 4.5, business: 0.5 }, desc: '칼 솜씨부터 주방 관리까지.' },
  { id: 'trade_cert', kind: 'cert', name: '전기기사 자격증', icon: '🔌', sessions: 10, hours: 3, tuition: 3500, skills: { handiness: 3.5 }, desc: '기능직 숙련공으로 일하는 데 필요합니다.' },
  { id: 'master_trade', kind: 'cert', name: '마스터 전기기사 과정', icon: '⚡', sessions: 10, hours: 3, tuition: 4500, req: { skills: { handiness: 4 }, cert: ['trade_cert'] }, skills: { handiness: 3, business: 0.5 }, desc: '숙련공을 위한 야간 수업: 전기규정, 부하 계산, 현장 운영. 마스터 전기기사로 가는 길.' },
  { id: 'contractor_license', kind: 'cert', name: '시공사 면허', icon: '🏗️', sessions: 8, hours: 2.5, tuition: 5000, req: { skills: { handiness: 6 } }, skills: { business: 2.5, handiness: 1 }, desc: '자기 팀을 이끄는 종합건설 시공사.' },
  { id: 'realestate_license', kind: 'cert', name: '부동산 중개사 자격', icon: '🏘️', sessions: 8, hours: 2, tuition: 1200, skills: { business: 1.5, charisma: 1.5, finance: 0.5 }, desc: '계약을 성사시키고 수수료를 받을 수 있습니다.' },
  { id: 'cna', kind: 'cert', name: '간호조무사(CNA)', icon: '🏥', sessions: 8, hours: 2.5, tuition: 1800, skills: { charisma: 1.5, handiness: 1 }, desc: '병원 병동으로 가는 가장 빠른 길.' },
  { id: 'series65', kind: 'cert', name: '증권 투자자격', icon: '📈', sessions: 8, hours: 2.5, tuition: 1500, skills: { finance: 3 }, desc: '금융 애널리스트 직무에서 학위를 대체할 수 있습니다.' },
];
export const PROGRAM_BY_ID = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));

const O = (id, name, icon, skill, price, lessons, xp, min = 0) => ({ id, name, icon, skill, price, lessons, xp, min });
export const ONLINE = [
  O('on_code1', '입문자를 위한 파이썬', '🐍', 'coding', 49, 6, 0.42),
  O('on_code2', '자료구조와 시스템', '🧩', 'coding', 189, 8, 0.5, 4),
  O('on_biz1', '경영 기초', '📋', 'business', 59, 6, 0.42),
  O('on_biz2', '전략과 리더십', '♟️', 'business', 219, 8, 0.5, 4),
  O('on_fin1', '개인 재정 입문', '💵', 'finance', 39, 6, 0.42),
  O('on_fin2', '투자와 가치평가', '📉', 'finance', 199, 8, 0.5, 4),
  O('on_cha1', '대중 연설', '🎤', 'charisma', 45, 6, 0.4),
  O('on_cre1', '디자인 기초', '🖌️', 'creativity', 45, 6, 0.42),
  O('on_cre2', '영상과 스토리텔링', '🎬', 'creativity', 179, 8, 0.5, 4),
  O('on_cook1', '홈쿠킹 마스터클래스', '🍳', 'cooking', 35, 6, 0.42),
  O('on_handy1', '셀프 집수리', '🧰', 'handiness', 35, 6, 0.42),
  O('on_fit1', '맨몸 운동 플랜', '🤸', 'fitness', 29, 6, 0.36),
];
export const ONLINE_BY_ID = Object.fromEntries(ONLINE.map((o) => [o.id, o]));

const B = (id, name, skill, price, xp = 0.34) => ({ id, name, skill, price, sittings: 4, xp });
export const BOOKS = [
  B('bk_code', '클린 코드, 평온한 마음', 'coding', 32),
  B('bk_biz', '린 동네 가게', 'business', 24),
  B('bk_fin', '인내하는 투자자', 'finance', 22),
  B('bk_cha', '누구와든 어디서든 대화하는 법', 'charisma', 19),
  B('bk_cre', '디자이너처럼 훔치기', 'creativity', 21),
  B('bk_cook', '소금, 불 그리고 남은 음식', 'cooking', 26),
  B('bk_handy', '직접 고치기', 'handiness', 20),
  B('bk_fit', '어떤 나이에도 강하게', 'fitness', 18),
];
export const BOOK_BY_ID = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
