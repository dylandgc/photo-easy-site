{
  // 첫 화면: 다이얼이 필름을 감음. 받아 온 글꼴로 숫자를 그리도록 글꼴을 기다렸다가 한 번 더 그림
  const film = new Film($('#film'), 'white', 9);
  const month = $('#month b');
  const monthDial = new Dial($('#monthDial'), {
    name: '달 다이얼', deg: 30, wrap: true, full: true, labels: [...Array(12)].map((_, i) => i + 1 + ''), min: 0, max: MONTHS.length - 1, throw: 6, pos: 9,
    say: p => `${MONTHS[p].y}년 ${MONTHS[p].m}월`, onMove: p => film.draw(p), onStep: p => { month.textContent = `${MONTHS[p].y}년 ${MONTHS[p].m}월`; },
  });
  // 앞줄에 지나갈 사진이 온 뒤에(늦으면 2.5초까지만 기다림) 두 달을 넘겨 보임
  const come = im => ready(im) || new Promise(r => im.addEventListener('load', r, { once: true }));
  monthDial.show([1, 1], Promise.race([Promise.all([9, 10, 11, 12].map(i => come(load(MONTHS[i].pics[0])))), new Promise(r => setTimeout(r, 2500))]));
  swipe(film.el, monthDial, () => -1 / film.F, (x, y) => { const q = film.hit(x, y); if (typeof q === 'number' && q) monthDial.go(monthDial.goal + q); });

  // 장소: 다이얼을 오른쪽으로 돌리면 모이고, 왼쪽이면 나뉨
  usePlaces('away');
  let hive, placeDial;
  const spot = $('#spot b'), spotNote = $('#spot span');
  const startHive = async () => {
    if (hive) return;
    const first = new Hive($('#hive')); await first.open(2); hive = first;
    const cap = p => { const q = hive.pick && hive.info(hive.pick); spot.textContent = q ? q.name : LEVELS[p]; spotNote.textContent = q ? `사진 ${num2(q.sum)}장` : p ? `돌려서 확대 · ${LEVELS[p]} ↔ ${LEVELS[p - 1]}` : `돌려서 모으기 · ${LEVELS[0]} ↔ ${LEVELS[1]}`; };
    placeDial = new Dial($('#placeDial'), {
      name: '장소 묶기 다이얼', deg: 30, dir: -1, labels: LEVELS, min: 0, max: LEVELS.length - 1, throw: 1.4, pos: 2,
      say: p => LEVELS[p], onMove: p => { hive.pick = null; hive.draw(p); }, onStep: cap,
    });
    placeDial.show([-1, 1]);
    swipe(hive.el, placeDial, () => 1 / 150, (x, y) => { const n = hive.hit(x, y); hive.pick = n === hive.pick ? null : n; hive.draw(); cap(placeDial.last); });
  };

  // 말로 찾기: 말마다 찾은 사진 예시
  const FOUND = [['cove', 'beach1', 'hammock'], ['brown', 'snowdog', 'shep'], ['cabin', 'p_snow', 'frost']];
  const says = [...$('#says').children], hits = [...$('#hits').children];
  says.forEach((b, i) => b.addEventListener('click', () => {
    says.forEach(q => q.setAttribute('aria-pressed', q === b));
    hits.forEach((im, k) => { im.src = `images/photos/${FOUND[i][k]}.webp`; im.style.background = `center/cover url(${TINY[FOUND[i][k]]})`; });
    hits[0].alt = `${b.textContent.replace(/[“”]/g, '‘').replace(/‘$/, '’')}로 찾은 사진 예시`;
  }));

  const link = 'https://play.google.com/store/apps/details?id=com.dgc.photoeasy';
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(link); $('#done').textContent = '복사했어요. 가족 대화방에 붙여 넣어 주세요.'; }
    catch { $('#done').textContent = '복사가 안 되면 이 주소를 길게 눌러 복사해 주세요: ' + link; }
  });

  document.fonts.ready.then(() => monthDial.size());
  // 장소 화면은 계산과 사진이 많아, 화면에 보이기 시작할 때 준비
  const near = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; near.disconnect(); document.fonts.ready.then(startHive); });
  near.observe($('#hive'));
  // 첫 화면이 다 뜨면, 장소 화면이 처음 보일 때 쓸 사진을 미리 받아 둠
  addEventListener('load', () => setTimeout(() => groupsOf(2).flatMap(q => q.each ? q.ids : [q.ids[0]]).forEach(i => load(ITEMS[i].pic)), 200));
  tinyReady.then(() => { film.tex.clear(); film.later(); });
  let w = innerWidth, wait;
  // 휴대폰에서 주소창이 접힐 때는 폭이 그대로이므로 다시 그리지 않음
  addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(wait); wait = setTimeout(() => { film.size(); monthDial.size(); hive?.size(); placeDial?.size(); }, 120); });
}
