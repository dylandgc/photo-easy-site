// 소개 사이트에 쓰는 보기 자료. 사진은 images/photos/<이름>.webp, 숫자와 지역은 예시
const SEASON = [
  ['frost', 'cabin', 'snowdog', 'kimchi', 'p_snow', 'candle'], ['alps', 'tofu', 'tabby', 'frost', 'choco', 'yawncat'],
  ['tulip', 'path', 'schnau', 'rosepot', 'croiss', 'siam'], ['blossom', 'pinkb', 'blossom2', 'pavilion', 'tulip2', 'p_field'],
  ['rose', 'garden', 'ptulip', 'swing', 'daisy', 'house'], ['pond', 'daisy', 'falls2', 'salad', 'brown', 'cow'],
  ['cove', 'hammock', 'beach1', 'p_ice', 'samgye', 'pool'], ['arch', 'palm', 'dolphin', 'mango', 'pebble', 'island'],
  ['cosmos', 'seasun', 'tent', 'curry', 'path', 'camp'], ['maple', 'leaves', 'treehouse', 'bigtree', 'bbq', 'shep'],
  ['duskred', 'bigtree', 'ramen', 'hills', 'wcat', 'bread'], ['xmas', 'ginger', 'wreath', 'cake', 'candle', 'fire']];
const MONTHS = [];
for (let y = 2025; y <= 2026; y++) for (let m = 1; m <= 12; m++) {
  const p = SEASON[m - 1], s = y === 2025 ? 0 : 1;
  MONTHS.push({ y, m, n: 60 + ((y * 7 + m * 53) % 260), pics: [...p.slice(s), ...p.slice(0, s)] });
}

// 장소 분포: 합계는 실제 휴대폰에서 나온 값(19개 나라 5,211장, 한국 311곳 3,559장)에 맞춤. 작은 지역의 나눔과 동네 이름은 예시
// 시·도: [지방, 사진 수, 가짓수, 가로, 세로] 가로·세로는 지도에서의 대략 위치(0~1)
const SIDO = { 경기: ['수도권', 2115, 102, .3, .22], 서울: ['수도권', 842, 72, .25, .05], 인천: ['수도권', 46, 14, .02, .15], 강원: ['강원', 136, 22, .8, .08], 충남: ['충청', 9, 3, .1, .45], 충북: ['충청', 6, 3, .5, .38], 대전: ['충청', 9, 4, .35, .5],
  경북: ['영남', 38, 11, .85, .42], 대구: ['영남', 22, 7, .7, .55], 울산: ['영남', 14, 4, 1, .6], 경남: ['영남', 35, 10, .6, .72], 부산: ['영남', 107, 18, .9, .75], 전북: ['호남', 20, 7, .25, .62], 광주: ['호남', 12, 4, .1, .75], 전남: ['호남', 16, 6, .25, .85], 제주: ['제주', 132, 24, .08, 1] };
// 동네: [이름, 시군구, 시·도, 사진 수, 사진들]
const TOWNS = [['포곡읍', '용인시', '경기', 412, ['swing', 'castle', 'coaster']], ['성복동', '용인시', '경기', 180, ['treehouse', 'path']], ['행궁동', '수원시', '경기', 288, ['pinkb', 'garden']], ['이의동', '수원시', '경기', 150, ['lakehill', 'parfait']], ['서현동', '성남시', '경기', 205, ['cake', 'bread']], ['청평면', '가평군', '경기', 84, ['camp', 'tent']],
  ['여의동', '영등포구', '서울', 236, ['blossom', 'blossom2']], ['문래동', '영등포구', '서울', 64, ['croiss', 'salad']], ['삼청동', '종로구', '서울', 171, ['bell', 'banchan']], ['혜화동', '종로구', '서울', 58, ['curry', 'choco']], ['방이동', '송파구', '서울', 148, ['tulip2', 'samgye']], ['경포동', '강릉시', '강원', 58, ['seasun', 'foot', 'sand']], ['주문진읍', '강릉시', '강원', 32, ['p_fish', 'foot']], ['설악동', '속초시', '강원', 41, ['maple', 'leaves']],
  ['애월읍', '제주시', '제주', 50, ['cove', 'pebble']], ['한림읍', '제주시', '제주', 20, ['cosmos', 'daisy']], ['성산읍', '서귀포시', '제주', 40, ['falls2', 'orange']], ['안덕면', '서귀포시', '제주', 22, ['orange', 'rose']], ['우동', '해운대구', '부산', 46, ['pool', 'hammock']], ['송정동', '해운대구', '부산', 24, ['beach1', 'bay']], ['남포동', '중구', '부산', 23, ['ramen', 'choco']],
  ['강화읍', '강화군', '인천', 24, ['duskred', 'cranes']], ['황남동', '경주시', '경북', 28, ['pavilion', 'tulip']], ['수성동', '수성구', '대구', 22, ['pond', 'choco']], ['대왕암', '동구', '울산', 14, ['dolphin']], ['동피랑', '통영시', '경남', 21, ['bay', 'beach1']], ['풍남동', '전주시', '전북', 14, ['tofu', 'kimchi']], ['양림동', '남구', '광주', 12, ['rose', 'daisy']], ['돌산읍', '여수시', '전남', 13, ['frost', 'p_fish']], ['도룡동', '유성구', '대전', 9, ['bigtree']], ['단양읍', '단양군', '충북', 6, ['mist', 'pond']], ['안면읍', '태안군', '충남', 9, ['p_sun', 'ptulip']]];
// 나라: [나라, 도시, 사진 수, 가짓수, 가로, 세로, 사진들]
const LANDS = [['이탈리아', '베네치아', 286, 9, .25, .6, ['venice', 'venice2']], ['태국', '방콕', 231, 8, .6, .85, ['thai', 'phone']], ['프랑스', '파리', 188, 6, 0, .4, ['arch', 'croiss']], ['스위스', '체르마트', 172, 7, .12, .45, ['alps', 'cabin', 'alps2']], ['괌', '투몬', 158, 6, 1, .8, ['island', 'beach1']], ['독일', '뮌헨', 112, 5, .2, .1, ['streetp']],
  ['일본', '교토', 108, 9, 1, .35, ['redtorii', 'kyoto', 'jptemple']], ['중국', '상하이', 84, 4, .6, .3, ['arc']], ['오스트리아', '잘츠부르크', 71, 4, .3, .2, ['lakehill', 'cow']], ['체코', '프라하', 52, 2, .35, 0, ['house']], ['세르비아', '베오그라드', 38, 2, .42, .3, ['sunsetc']], ['튀르키예', '이스탄불', 35, 2, .5, .55, ['mist']], ['불가리아', '소피아', 29, 2, .5, .35, ['hills']], ['바티칸', '바티칸', 26, 1, .15, .75, ['candle']],
  ['싱가포르', '싱가포르', 22, 1, .65, 1, ['night']], ['크로아티아', '두브로브니크', 18, 2, .3, .7, ['bay']], ['필리핀', '세부', 13, 2, .9, .95, ['palm']], ['베트남', '다낭', 9, 2, .75, .75, ['pho']]];
const PLACES = { home: { name: '해외 사진 없음', levels: ['동네', '시군구', '시·도', '지방', '전국'] }, away: { name: '해외 사진 있음', levels: ['동네', '시군구', '시·도', '지방', '전국', '나라'] } };
const IMG = {};
/** 사진 받기. 도중에 끊기면 두 번까지 다시 받음 */
const load = n => {
  if (IMG[n]) return IMG[n]; const im = IMG[n] = new Image(), src = `images/photos/${n}.webp`; let left = 2;
  im.onerror = () => { if (left--) setTimeout(() => { im.src = `${src}?again=${left}`; }, 700); };
  im.src = src; return im;
};
// 미리보기는 페이지에 들어 있어 바로 뜸
const PRE = Object.fromEntries(Object.entries(TINY).map(([n, src]) => [n, Object.assign(new Image(), { src })]));
const tinyReady = Promise.allSettled(Object.values(PRE).map(im => im.decode()));
const ready = im => im.complete && im.naturalWidth > 0;
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function canvas(w, h, draw, k = 2) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h); return c;
}
function cover(g, im, x, y, w, h) {
  const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k;
  g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}
// 묶음의 대표 사진은 맨 앞 사진
const lead = (key, pics) => pics[0];
