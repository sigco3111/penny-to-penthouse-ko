// The romance path (optional, PG): dating → partners → living together →
// engaged → married. Each stage lists what it takes to get there from the one
// before (friendship score, dates together, days in the current stage) and what
// changes. sim/Relationships.js reads this; ui/Talk.js shows the next step.
export const STAGES = [
  { id: 'dating', label: '연애 중', icon: '💘' },
  { id: 'partner', label: '파트너', icon: '💞', needs: { score: 85, dates: 2 }, action: '파트너 되기', line: '"물어봐 주길 바랐어요."', toast: '함께하는 삶은 더 좋습니다: 지속적인 기분 상승.' },
  { id: 'together', label: '동거 중', icon: '🏡', needs: { score: 88, dates: 4, days: 10 }, home: true, action: '같이 살자고 하기', line: '"오늘 밤부터 짐 쌀게요."', toast: '함께 사는 살림: 상대가 월세(또는 대출)와 공과금의 절반을 부담합니다.' },
  { id: 'engaged', label: '약혼', icon: '💍', needs: { score: 92, dates: 6, days: 21 }, ring: 1800, action: '프러포즈하기', line: '"좋아요. 천 번이라도 좋아요."', toast: '결혼식을 준비할 시간. 규모는 원하는 대로.' },
  { id: 'married', label: '결혼', icon: '💒', needs: { days: 7 }, wedding: true, action: '결혼식 준비하기' },
];
export const STAGE_BY_ID = Object.fromEntries(STAGES.map((s, i) => [s.id, { ...s, index: i }]));

// Weddings: cost scales with the city's price index; every friend you invite gets closer.
export const WEDDINGS = [
  { id: 'courthouse', name: '구청 신고 + 브런치', icon: '🏛️', cost: 400, guests: 4, mood: 8, followers: 10 },
  { id: 'backyard', name: '뒷마당 파티', icon: '🌿', cost: 7500, guests: 12, mood: 14, followers: 60 },
  { id: 'ballroom', name: '볼룸 갈라', icon: '🥂', cost: 32000, guests: 40, mood: 18, followers: 400 },
];

export const HOUSEHOLD = {
  share: 0.5, // living together: your partner pays this share of rent / mortgage and utilities
  dateMul: 1.25, // hangouts with the person you are dating count extra
  moodBoost: { partner: 6, together: 8, engaged: 9, married: 10 },
};
