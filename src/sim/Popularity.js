// Popularity + followers: posts, sponsored posts (influencer income) and
// parties. Popularity (0..100) opens VIP places and feeds the rankings.
import { BALANCE } from '../data/balance.js';
import { clamp, lerp, fmtNum } from '../core/utils.js';
import { mod, skillLevel } from './Player.js';
import { relLevel } from './Relationships.js';
import { VEHICLE_BY_ID } from '../data/vehicles.js';

const S = BALANCE.social;

// kind: [label, icon, multiplier, caption]
export const POST_KINDS = {
  selfie: ['셀카', '🤳', 0.6, '그냥 나, 살아가는 중.'],
  food: ['음식 사진', '🍜', 0.8, '오늘도 잘 먹는 중.'],
  landmark: ['랜드마크 사진', '📸', 1.7, '내 도시의 관광객.'],
  outfit: ['새 옷', '👗', 1.5, '새 옷 입었는데, 이게 누구야?'],
  home: ['집 소개', '🏠', 1.6, '우리 집에 온 걸 환영해.'],
  work: ['커리어 소식', '🚀', 1.6, '노력은 배신하지 않아.'],
  photo: ['사진', '📷', 1.0, '도시 곳곳을 담았어.'],
};
export const SPONSOR_MIN_FOLLOWERS = 5000;
export const VIP_POPULARITY = 35;

export class Social {
  constructor(sim) {
    this.sim = sim;
  }
  get s() {
    return this.sim.state.social;
  }

  /** Popularity score from followers, friends, style and parties. */
  recompute() {
    const st = this.sim.state;
    let friends = 0;
    let best = 0;
    for (const id in st.relationships) {
      const l = relLevel(st.relationships[id].score);
      if (l >= 2) friends++;
      if (l >= 3) best++;
    }
    const p = 11 * Math.log10(1 + st.social.followers) + friends * 2.2 + best * 2 + (st.profile.outfitStyle ?? 2) * 0.8 + (st.home.styleScore || 0) * 0.1 + Math.min(10, st.social.parties * 0.7);
    // a head-turning car helps too
    let ride = 0;
    for (const v of st.vehicles) ride = Math.max(ride, VEHICLE_BY_ID[v.model]?.style || 0);
    st.social.popularity = clamp(p + ride * 0.5, 0, 100);
    return st.social.popularity;
  }

  postsToday() {
    const day = this.sim.day;
    return this.s.posts.filter((p) => p.day === day);
  }

  /**
   * Which posts are available. ctx: { landmark: name|null, inHome, inFoodPlace }
   * @returns { kind: reason|null }  null = allowed
   */
  postOptions(ctx = {}) {
    const st = this.sim.state;
    const today = this.postsToday();
    const out = {};
    for (const k in POST_KINDS) {
      let why = null;
      if (today.length >= 3) why = '오늘은 충분히 올렸습니다.';
      else if (today.some((p) => p.kind === k)) why = '오늘 이미 올렸습니다.';
      else if (k === 'landmark') {
        if (!ctx.landmark) why = 'Stand near a landmark (⭐ on the map).';
        else if ((st.flags.landmarkPosts?.[ctx.landmark] ?? -99) > this.sim.day - 7) why = '이 사진은 최근에 올렸습니다.';
      } else if (k === 'outfit' && !st.flags.newOutfit) why = '먼저 새 옷을 사세요.';
      else if (k === 'home' && !ctx.inHome) why = '집 안에서 올리세요.';
      else if (k === 'home' && !st.flags.newHome && (st.home.styleScore || 0) < (st.flags.homePostStyle || 0) + 5) why = '먼저 집을 꾸미세요.';
      else if (k === 'work' && !st.flags.careerNews) why = '승진이나 새 직장 소식을 기다리세요.';
      else if (k === 'food' && !ctx.inFoodPlace) why = 'Post this from a café or restaurant.';
      else if (k === 'photo' && !ctx.photo) why = 'Take one in photo mode (press H).';
      out[k] = why;
    }
    return out;
  }

  post(kind, ctx = {}) {
    const sim = this.sim;
    const st = sim.state;
    const s = st.social;
    const [, , mult, caption] = POST_KINDS[kind];
    const device = 1 + (st.inventory.items.phone_pro ? 0.2 : 0) + (st.inventory.items.camera ? 0.3 : 0);
    // photo-mode shots carry their own multiplier (landmark, event, dog, golden hour...)
    let gain = lerp(S.followersPerPost[0], S.followersPerPost[1], sim.rng()) * mult * (ctx.mult || 1);
    gain *= (1 + Math.sqrt(s.followers) / 18) * (1 + s.popularity / 50) * mod(st, 'followerGain') * device * (0.8 + (st.profile.outfitStyle ?? 2) * 0.05);
    const viral = sim.rng() < S.viralChance + skillLevel(st, 'creativity') * 0.004;
    if (viral) gain = gain * S.viralMul + 2000;
    gain = Math.round(gain);
    s.followers += gain;
    s.posts.unshift({ kind, day: sim.day, gain, likes: Math.round(gain * (3 + sim.rng() * 5) + s.followers * 0.02), text: ctx.caption || caption, viral, where: ctx.landmark || null });
    if (s.posts.length > 24) s.posts.length = 24;
    if (kind === 'landmark') (st.flags.landmarkPosts ||= {})[ctx.landmark] = sim.day;
    if (kind === 'outfit') st.flags.newOutfit = false;
    if (kind === 'work') st.flags.careerNews = false;
    if (kind === 'home') {
      st.flags.newHome = false;
      st.flags.homePostStyle = st.home.styleScore || 0;
    }
    sim.advance(5, { noCollapse: true });
    this.recompute();
    if (viral) {
      sim.bus.emit('toast', { icon: '🔥', title: '게시물 대박!', text: `하룻밤 새 팔로워 +${fmtNum(gain)}.`, kind: 'good', long: true });
      sim.bus.emit('viral', { gain });
    }
    sim.bus.emit('posted', { kind, gain, viral });
    return { gain, viral };
  }

  /** Sponsored post: paid per 1k followers, 3-day cooldown. */
  sponsorInfo() {
    const s = this.s;
    const wait = Math.max(0, 3 - (this.sim.day - (s.lastSponsorDay ?? -9)));
    return { unlocked: s.followers >= SPONSOR_MIN_FOLLOWERS, wait, pay: Math.round((s.followers / 1000) * S.influencerIncomePer1k * (1 + s.popularity / 100)) };
  }
  sponsored() {
    const info = this.sponsorInfo();
    if (!info.unlocked || info.wait > 0) return 0;
    const s = this.s;
    s.lastSponsorDay = this.sim.day;
    const net = this.sim.finance.earnTaxed(info.pay, 'hustle', '협찬 게시물');
    s.followers = Math.round(s.followers * 0.995); // a few unfollow ads
    this.sim.advance(20, { noCollapse: true });
    return net;
  }

  partyCost(n) {
    return Math.round(n * S.partyCostPerGuest * (this.sim.city.priceIndex || 1) * mod(this.sim.state, 'priceMul'));
  }

  /** Throw a party at home for the given NPC ids. */
  throwParty(ids) {
    const sim = this.sim;
    const st = sim.state;
    const cost = this.partyCost(ids.length);
    if (!sim.finance.spend(cost, 'fun', `홈파티 (손님 ${ids.length}명)`)) return null;
    sim.advance(240, { rates: { social: 14, fun: 10.5, energy: -3, hygiene: -3 }, noCollapse: true });
    const style = st.home.styleScore || 0;
    for (const id of ids) sim.rel.add(id, 8 * mod(st, 'relGain') * (1 + style / 150));
    const gain = Math.round(ids.length * (5 + style * 0.35) * (1 + st.social.popularity / 60));
    st.social.followers += gain;
    st.social.parties++;
    st.social.lastPartyDay = sim.day;
    this.recompute();
    sim.bus.emit('party', { guests: ids.length, gain });
    return { cost, gain };
  }

  daily(sim) {
    const s = this.s;
    // followers drift: slow decay, organic growth once you are somebody
    s.followers = Math.max(0, Math.round(s.followers * (1 - S.followerDecay) + s.popularity * 0.25));
    this.recompute();
  }
}
