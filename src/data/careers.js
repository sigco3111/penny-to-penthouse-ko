// Career ladders. Salary is a base annual figure (× city salaryIndex × the
// city's industry boost). `req` lists what a level needs:
//   skills {id: level}, degree (any of), cert (any of), popularity
// `hours` = [start, end] of the weekday shift. `tips` adds per-shift cash.
// `place` is the workplace's place type; `minigame` the shift mini-game id.

export const CAREERS = [
  {
    id: 'tech', name: 'IT', icon: '💻', place: 'office_tech', minigame: 'bugsquash', skill: 'coding',
    blurb: '코드를 작성하고 기능을 출시하며 임원 자리까지 올라가세요.',
    levels: [
      { title: 'IT 지원 인턴', salary: 36000, hours: [9, 17], req: { skills: { coding: 1 } } },
      { title: '주니어 개발자', salary: 62000, hours: [9, 17], req: { skills: { coding: 3 } } },
      { title: '소프트웨어 개발자', salary: 90000, hours: [9, 17], req: { skills: { coding: 5 } } },
      { title: '시니어 개발자', salary: 125000, hours: [9, 17], req: { skills: { coding: 7, business: 2 } } },
      { title: '테크 리드', salary: 160000, hours: [9, 17], req: { skills: { coding: 8, charisma: 3 } } },
      { title: '엔지니어링 매니저', salary: 210000, hours: [9, 17], req: { skills: { coding: 8, business: 5, charisma: 4 }, degree: ['bs_cs', 'bootcamp_code', 'mba'] } },
      { title: '엔지니어링 부사장', salary: 300000, hours: [9, 18], req: { skills: { business: 7, charisma: 6 }, degree: ['bs_cs', 'mba'] }, exec: true },
      { title: '최고기술책임자(CTO)', salary: 430000, hours: [9, 18], req: { skills: { coding: 9, business: 8, charisma: 7 } }, exec: true, ceo: true },
    ],
  },
  {
    id: 'hospitality', name: '외식·서비스', icon: '🍽️', place: 'restaurant', minigame: 'orderrush', skill: 'cooking',
    blurb: '설거지부터 시작해 주방을 총괄하는 자리까지. 팁은 매일 지급됩니다.',
    levels: [
      { title: '설거지 담당', salary: 27000, hours: [11, 19], req: {} },
      { title: '서버', salary: 30000, hours: [11, 19], req: { skills: { charisma: 1 } }, tips: [25, 70] },
      { title: '라인 쿡', salary: 40000, hours: [11, 19], req: { skills: { cooking: 3 } }, tips: [10, 30] },
      { title: '수셰프', salary: 56000, hours: [11, 19], req: { skills: { cooking: 5 } }, tips: [10, 35] },
      { title: '헤드 셰프', salary: 80000, hours: [11, 20], req: { skills: { cooking: 7, business: 2 } } },
      { title: '레스토랑 매니저', salary: 104000, hours: [10, 19], req: { skills: { business: 4, charisma: 5 } } },
      { title: '총주방장 겸 파트너', salary: 150000, hours: [10, 19], req: { skills: { cooking: 8, business: 6 } }, exec: true },
    ],
  },
  {
    id: 'trades', name: '기능직', icon: '🔧', place: 'trades', minigame: 'wiring', skill: 'handiness',
    blurb: '정직한 일, 이른 아침 출근, 학위 없이도 받는 탄탄한 급여.',
    levels: [
      { title: '현장 잡부', salary: 33000, hours: [7, 15], req: {} },
      { title: '견습공', salary: 42000, hours: [7, 15], req: { skills: { handiness: 2 } } },
      { title: '숙련 전기기사', salary: 62000, hours: [7, 15], req: { skills: { handiness: 4 }, cert: ['trade_cert'] } },
      { title: '마스터 전기기사', salary: 86000, hours: [7, 15], req: { skills: { handiness: 6, fitness: 2 } } },
      { title: '현장 반장', salary: 108000, hours: [7, 16], req: { skills: { handiness: 7, charisma: 3 } } },
      { title: '프로젝트 매니저', salary: 138000, hours: [8, 17], req: { skills: { handiness: 7, business: 5 } } },
      { title: '종합건설 시공사', salary: 195000, hours: [8, 17], req: { skills: { handiness: 8, business: 7 }, cert: ['contractor_license'] }, exec: true },
    ],
  },
  {
    id: 'finance', name: '금융', icon: '📈', place: 'office_finance', minigame: 'trading', skill: 'finance',
    blurb: '시장을 읽고 돈을 굴리며 동네 최고의 보너스를 받으세요.',
    levels: [
      { title: '운영 사무원', salary: 35000, hours: [9, 17], req: { skills: { finance: 1 } } },
      { title: '주니어 애널리스트', salary: 64000, hours: [9, 17], req: { skills: { finance: 3 } } },
      { title: '재무 애널리스트', salary: 94000, hours: [9, 18], req: { skills: { finance: 5 }, degree: ['bs_finance', 'ba_business', 'mba'], cert: ['series65'], either: true } },
      { title: '시니어 애널리스트', salary: 138000, hours: [9, 18], req: { skills: { finance: 7, business: 2 } } },
      { title: '포트폴리오 매니저', salary: 195000, hours: [9, 18], req: { skills: { finance: 8, business: 4 } } },
      { title: '이사', salary: 275000, hours: [8, 18], req: { skills: { finance: 8, business: 6, charisma: 5 }, degree: ['mba', 'bs_finance'] } },
      { title: '상무', salary: 400000, hours: [8, 18], req: { skills: { finance: 9, business: 7, charisma: 6 }, degree: ['mba'] }, exec: true },
      { title: '최고재무책임자(CFO)', salary: 520000, hours: [8, 18], req: { skills: { finance: 10, business: 8, charisma: 7 } }, exec: true, ceo: true },
    ],
  },
  {
    id: 'healthcare', name: '의료', icon: '🩺', place: 'hospital', minigame: 'triage', skill: 'charisma',
    blurb: '안정적이고 보람 있는 일. 꼭대기까지 가려면 오랜 공부가 필요합니다.',
    levels: [
      { title: '병원 잡무원', salary: 31000, hours: [7, 15], req: {} },
      { title: '간호조무사', salary: 40000, hours: [7, 15], req: { cert: ['cna'] } },
      { title: '정규 간호사', salary: 84000, hours: [7, 15], req: { degree: ['bs_nursing'] } },
      { title: '수석 간호사', salary: 106000, hours: [7, 15], req: { degree: ['bs_nursing'], skills: { charisma: 4 } } },
      { title: '전문 간호사', salary: 138000, hours: [8, 16], req: { degree: ['bs_nursing'], skills: { charisma: 5, handiness: 3 } } },
      { title: '레지던트', salary: 165000, hours: [7, 17], req: { degree: ['md'] } },
      { title: '전문의', salary: 300000, hours: [8, 17], req: { degree: ['md'], skills: { charisma: 6, handiness: 5 } }, exec: true },
      { title: '의료부원장', salary: 460000, hours: [8, 17], req: { degree: ['md'], skills: { charisma: 7, business: 5 } }, exec: true, ceo: true },
    ],
  },
  {
    id: 'creative', name: '크리에이티브·인플루언서', icon: '🎬', place: 'studio', minigame: 'beatcut', skill: 'creativity',
    blurb: '사람들이 공유하는 것을 만드세요. 명성이 최고 직장의 문을 엽니다.',
    levels: [
      { title: '제작 어시스턴트', salary: 30000, hours: [10, 18], req: {} },
      { title: '주니어 디자이너', salary: 47000, hours: [10, 18], req: { skills: { creativity: 3 } } },
      { title: '콘텐츠 프로듀서', salary: 68000, hours: [10, 18], req: { skills: { creativity: 5 } } },
      { title: '시니어 크리에이티브', salary: 95000, hours: [10, 18], req: { skills: { creativity: 7, charisma: 3 } } },
      { title: '크리에이티브 디렉터', salary: 145000, hours: [10, 18], req: { skills: { creativity: 8, business: 3 }, popularity: 20 } },
      { title: '쇼러너', salary: 215000, hours: [10, 19], req: { skills: { creativity: 9, charisma: 6 }, popularity: 40 } },
      { title: '미디어 임원', salary: 345000, hours: [9, 18], req: { skills: { creativity: 9, business: 6 }, popularity: 60 }, exec: true, ceo: true },
    ],
  },
  {
    id: 'realestate', name: '부동산', icon: '🏘️', place: 'realestate', minigame: 'matchhome', skill: 'charisma',
    blurb: '기본급은 낮지만, 계약이 성사될 때마다 당일 수수료가 들어옵니다.',
    levels: [
      { title: '임대 어시스턴트', salary: 32000, hours: [9, 17], req: { skills: { charisma: 1 } } },
      { title: '임대 에이전트', salary: 40000, hours: [9, 17], req: { skills: { charisma: 3 }, cert: ['realestate_license'] }, tips: [20, 70] },
      { title: '영업 에이전트', salary: 56000, hours: [9, 17], req: { skills: { charisma: 5, business: 2 }, cert: ['realestate_license'] }, tips: [50, 190] },
      { title: '시니어 에이전트', salary: 82000, hours: [9, 17], req: { skills: { charisma: 6, business: 4 } }, tips: [90, 330] },
      { title: '브로커', salary: 118000, hours: [9, 17], req: { skills: { business: 6, finance: 3, charisma: 6 } }, tips: [140, 480] },
      { title: '매니징 브로커', salary: 172000, hours: [9, 18], req: { skills: { business: 7, charisma: 7 } }, tips: [200, 600] },
      { title: '브로커리지 파트너', salary: 265000, hours: [9, 18], req: { skills: { business: 9, charisma: 8, finance: 5 } }, exec: true, ceo: true },
    ],
  },
];
export const CAREER_BY_ID = Object.fromEntries(CAREERS.map((c) => [c.id, c]));

// Interview question pool. Each answer has a score: 2 great, 1 fine, 0 poor.
// `needs` shows the answer only if the player has that skill level (a strong,
// honest answer you can only give if it is true).
export const INTERVIEW_QUESTIONS = [
  { q: '자기소개를 해 보세요.', a: [{ t: '짧은 이야기로: 어디서 왔고, 무엇을 잘하며, 왜 이 자리인지.', s: 2 }, { t: '지금 일자리가 정말 급해서요.', s: 0 }, { t: '유치원 때부터 시작하는 제 인생 이야기 전부요.', s: 1 }] },
  { q: '왜 우리 회사에서 일하고 싶나요?', a: [{ t: '회사가 하는 일을 조사해 봤고, 첫날부터 바로 기여할 수 있습니다.', s: 2 }, { t: '제 아파트에서 가까워서요.', s: 0 }, { t: '급여도 적당해 보이고 성장하고 싶습니다.', s: 1 }] },
  { q: '일이 잘못됐던 경험을 말해 보세요.', a: [{ t: '실수를 인정하고 고쳤으며, 일하는 방식도 바꿨습니다.', s: 2 }, { t: '솔직히 저에게는 잘못되는 일이 거의 없습니다.', s: 0 }, { t: '대부분 팀원 잘못이었지만, 저도 도왔습니다.', s: 1 }] },
  { q: '3년 뒤에 어떤 모습일 것 같나요?', a: [{ t: '실력을 갖춰 이곳에서 더 큰 일을 이끌고 싶습니다.', s: 2 }, { t: '아마 면접관님 자리에 있지 않을까요.', s: 1 }, { t: '그렇게 멀리까지 계획해 두지는 않았습니다.', s: 0 }] },
  { q: '마감이 촉박하거나 일이 몰릴 때 어떻게 대처하나요?', a: [{ t: '우선순위를 정하고, 일찍 공유하고, 침착함을 유지합니다.', s: 2 }, { t: '약간 패닉 상태일 때 가장 일이 잘됩니다.', s: 1 }, { t: '보통 다른 사람에게 주도권을 넘깁니다.', s: 0 }] },
  { q: '가장 큰 약점은 무엇인가요?', a: [{ t: '진짜 약점 하나, 그리고 그걸 고치기 위해 하는 노력.', s: 2 }, { t: '완벽주의자입니다. 너무 신경을 많이 써요.', s: 1 }, { t: '없습니다.', s: 0 }] },
  { q: '고객이나 동료가 까다롭게 굴 때 어떻게 하나요?', a: [{ t: '먼저 듣고, 예의를 지키고, 상대가 진짜 필요한 것을 찾습니다.', s: 2 }, { t: '제 생각을 그대로 말합니다.', s: 0 }, { t: '잠잠해질 때까지 피합니다.', s: 1 }] },
  { q: '우리에게 궁금한 점이 있나요?', a: [{ t: '첫 90일 동안의 성공 기준은 무엇인가요?', s: 2 }, { t: '휴가는 언제부터 쓸 수 있나요?', s: 0 }, { t: '아니요, 다 설명해 주신 것 같습니다.', s: 1 }] },
  { q: '희망 연봉은 어느 정도인가요?', a: [{ t: '역할에 맞는 공정한 수준이면 좋겠습니다. 좋은 팀이라면 유연하게 조정할 수 있습니다.', s: 1 }, { t: '시장 범위를 조사했고, 제가 상위 구간에 값하는 이유를 말씀드리겠습니다.', s: 2, needs: { charisma: 3 } }, { t: '제시하시는 대로 괜찮습니다.', s: 1 }, { t: '공고에 적힌 것의 두 배요.', s: 0 }] },
  { q: '직접 만들거나 고친 것을 보여 주세요.', a: [{ t: '실제 프로젝트를 단계별로 설명합니다.', s: 2, needs: { any: 3 } }, { t: '아직 많이 만들어 보지는 못했지만 빨리 배웁니다. 이렇게 연습하고 있습니다.', s: 1 }, { t: '그러고 싶지 않습니다. 제 결과물이 말해 줍니다.', s: 0 }] },
];
