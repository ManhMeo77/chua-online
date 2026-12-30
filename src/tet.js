// Các thẻ chơi đầu xuân: hái lộc, gieo quẻ, xem bói, xin chữ, thả hoa đăng.
import { LOC, sumOf, isYang, isMoving, readQue, TIERS, GIAP, GIAP_ICON, TOPICS, CHU, WISHES, WISH_LEN } from './shared/tet.js';
import * as audio from './audio.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const plus = (m) => (m > 0 ? `<p class="tt-merit">+${m} công đức</p>` : '');
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };

/** @param {{ send:(m:object)=>void, people:()=>{id:number,name:string}[], toast:(t:string,k?:string)=>void }} deps */
export function createTet({ send, people, toast }) {
  const root = document.getElementById('tet'), body = document.getElementById('tetbody');
  let view = null, waiting = 0, timers = [];
  let giap = Math.min(11, Math.max(-1, Number(store('dichua.giap') ?? -1))), topic = 'tinh', lastWish = '';

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const show = (v, html) => {
    timers.forEach(clearTimeout); timers = [];
    view = v; root.hidden = false; root.dataset.view = v;
    document.body.classList.add('tet-open');
    body.innerHTML = html;
    body.scrollTop = 0;
  };
  const close = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(waiting); root.hidden = true; view = null; document.body.classList.remove('tet-open'); };
  const on = (sel, fn) => body.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => { audio.unlock(); fn(b); }));
  /** Gửi cho server; lâu không trả lời thì phải nói cho người chơi biết */
  const ask = (m) => {
    send({ t: 'tet', ...m });
    clearTimeout(waiting);
    waiting = setTimeout(() => { toast('Server chưa trả lời. Bạn thử lại sau một chút nhé.', 'warn'); if (view === 'wait') close(); }, 5000);
  };
  const share = `<button class="wide ghost" data-share type="button">Khoe với cả phòng</button>`;
  const wireShare = () => on('[data-share]', (b) => { b.disabled = true; b.textContent = 'Đã khoe'; send({ t: 'tet', a: 'khoe' }); });

  // chạm vào đèn / bàn mở thẻ ở pointerup, rồi trình duyệt mới gửi click trúng nền thẻ: chỉ đóng khi ngón tay cũng đặt xuống ở nền
  let downOnBack = false;
  root.addEventListener('pointerdown', (ev) => { downOnBack = ev.target === root; });
  root.addEventListener('click', (ev) => { if (ev.target === root && downOnBack) close(); downOnBack = false; });
  document.getElementById('tetclose').addEventListener('click', close);

  // ───────── Hái lộc ─────────
  function loc(m) {
    const l = LOC[m.i];
    show('loc', `<h2>${m.again ? 'Lộc hôm nay của bạn' : 'Hái lộc đầu xuân'}</h2>
      <button class="lx${m.again ? ' open' : ''}" type="button" aria-label="Mở bao lộc"><span class="lx-card"><b>${l.t}</b><i>${l.d}</i></span><span class="lx-bag"><em>Lộc</em></span></button>
      <div class="tt-after"${m.again ? '' : ' hidden'}>${m.again ? '<p class="muted">Mỗi ngày một bao. Mai lại ra hái nhé.</p>' : plus(m.merit)}</div>
      <p class="tt-tip"${m.again ? ' hidden' : ''}>Chạm vào bao lộc để mở</p>`);
    on('.lx:not(.open)', (b) => {
      if (b.classList.contains('open')) return;
      b.classList.add('open'); audio.chime(1);
      body.querySelector('.tt-tip').hidden = true;
      later(() => { body.querySelector('.tt-after').hidden = false; }, 700);
    });
  }

  // ───────── Gieo quẻ ─────────
  const hao = (sum) => `<span class="hao ${isYang(sum) ? 'yang' : 'yin'}${isMoving(sum) ? ' mov' : ''}"><i></i><i></i></span>`;
  const hexOf = (bits) => `<span class="hex">${[...bits].reverse().map((b) => `<span class="hao ${b === '1' ? 'yang' : 'yin'}"><i></i><i></i></span>`).join('')}</span>`;
  const coin = `<span class="coin"><i class="c-n"><u></u></i><i class="c-s"><u></u></i></span>`;
  function queStart() {
    show('que', `<h2>Gieo quẻ đầu năm</h2>
      <p class="muted">Nghĩ thầm một điều muốn hỏi, rồi gieo ba đồng xu sáu lần. Mỗi lần được một hào, xếp từ dưới lên.</p>
      <div class="que-lines" aria-live="polite">${'<span class="hao none"></span>'.repeat(6)}</div>
      <div class="coins">${coin.repeat(3)}</div>
      <button class="wide" data-toss type="button">Gieo lần 1</button>`);
    let coins = null, n = 0, busy = false;
    queGot = (c) => { coins = c; toss(); };
    const slots = [...body.querySelectorAll('.que-lines .hao')].reverse(), els = [...body.querySelectorAll('.coin')], btn = body.querySelector('[data-toss]');
    function toss() {
      const c = coins.v[n];
      els.forEach((el, i) => { el.classList.remove('fly'); void el.offsetWidth; el.style.setProperty('--end', `${c[i] === 3 ? 0 : 180}deg`); el.style.setProperty('--d', `${i * 70}ms`); el.classList.add('fly'); });
      audio.coins(0.8);
      later(() => {
        const sum = sumOf(c);
        slots[n].outerHTML = hao(sum);
        n++; busy = false; btn.disabled = false;
        if (n < 6) btn.textContent = `Gieo lần ${n + 1}`;
        else { btn.disabled = true; btn.textContent = 'Đang luận quẻ…'; later(() => queResult(coins), 900); }
      }, 900);
    }
    btn.addEventListener('click', () => {
      if (busy) return;
      audio.unlock(); busy = true; btn.disabled = true;
      if (coins) toss(); else ask({ a: 'que' });
    });
  }
  let queGot = () => {};
  function queResult({ v, merit }) {
    const { main, moved } = readQue(v.map(sumOf));
    audio.chime(0.9);
    show('que', `<div class="que-head">${hexOf(main.bits)}<div><small>Quẻ số ${main.no}</small><h2>${main.name}</h2><span class="tier t${main.tier}">${TIERS[main.tier]}</span></div></div>
      <p class="que-mean">${main.mean}</p><p>${main.tip}</p>
      ${moved ? `<div class="que-moved">${hexOf(moved.bits)}<p>Có hào động, quẻ biến thành <b>${moved.name}</b> (${TIERS[moved.tier].toLowerCase()}). ${moved.tip}</p></div>` : ''}
      ${plus(merit)}
      <div class="tt-btns">${share}<button class="wide" data-again type="button">Gieo quẻ khác</button></div>
      <p class="tt-tip">Quẻ gieo vui đầu xuân. Việc lành vẫn do mình làm.</p>`);
    wireShare(); on('[data-again]', queStart);
  }

  // ───────── Xem bói ─────────
  function boiStart() {
    const others = people();
    show('boi', `<h2>Thầy bói xem cho</h2>
      <h3>Bạn tuổi gì?</h3>
      <div class="giap" role="radiogroup">${GIAP.map((g, i) => `<button type="button" role="radio" data-giap="${i}" aria-checked="${i === giap}"><span>${GIAP_ICON[i]}</span>${g}</button>`).join('')}</div>
      <h3>Muốn hỏi chuyện gì?</h3>
      <div class="chips" role="radiogroup">${Object.entries(TOPICS).map(([k, t]) => `<button type="button" role="radio" data-topic="${k}" aria-checked="${k === topic}">${t.name}</button>`).join('')}</div>
      <button class="wide" data-go type="button"${giap < 0 ? ' disabled' : ''}>${giap < 0 ? 'Chọn tuổi trước đã' : 'Xem bói'}</button>
      ${others.length ? `<h3>Hoặc xem có hợp với ai trong chùa</h3><div class="chips">${others.map((o) => `<button type="button" data-with="${o.id}">${esc(o.name)}</button>`).join('')}</div><p class="tt-tip">Cả phòng sẽ cùng nghe kết quả.</p>` : ''}`);
    on('[data-giap]', (b) => {
      giap = +b.dataset.giap; store('dichua.giap', String(giap));
      body.querySelectorAll('[data-giap]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      const go = body.querySelector('[data-go]'); go.disabled = false; go.textContent = 'Xem bói';
    });
    on('[data-topic]', (b) => { topic = b.dataset.topic; body.querySelectorAll('[data-topic]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); });
    on('[data-go]', () => { ask({ a: 'boi', topic, giap }); show('wait', '<div class="ball"></div><p class="tt-tip">Thầy đang bấm đốt ngón tay…</p>'); });
    on('[data-with]', (b) => { ask({ a: 'duyen', id: +b.dataset.with }); close(); });
  }
  function boiResult(m) {
    const { b } = m;
    show('boi', `<div class="boi-head"><span class="big">${GIAP_ICON[m.giap]}</span><div><small>${TOPICS[m.topic].name} hôm nay</small><h2 aria-label="${b.stars} trên 5 sao">${'★'.repeat(b.stars)}<i>${'★'.repeat(5 - b.stars)}</i></h2></div></div>
      <p class="muted">${b.who}</p><p class="que-mean">${b.line}</p><p>Thầy dặn: ${b.tip}</p>
      <dl class="luck"><div><dt>Số may</dt><dd>${b.num}</dd></div><div><dt>Màu hợp</dt><dd>${b.hue}</dd></div><div><dt>Hướng tốt</dt><dd>${b.dir}</dd></div></dl>
      ${plus(m.merit)}
      <div class="tt-btns">${share}<button class="wide" data-again type="button">Hỏi chuyện khác</button></div>
      <p class="tt-tip">Bói vui thôi, mai lời thầy lại đổi.</p>`);
    wireShare(); on('[data-again]', boiStart); audio.chime(0.7);
  }

  // ───────── Xin chữ ─────────
  function chuStart() {
    show('chu', `<h2>Xin chữ ông đồ</h2><p class="muted">Chọn một chữ cho năm mới, ông đồ viết tặng bạn.</p>
      <div class="chu-grid">${CHU.map((c, i) => `<button type="button" data-chu="${i}">${c.c}</button>`).join('')}</div>`);
    on('[data-chu]', (b) => { ask({ a: 'chu', i: +b.dataset.chu }); show('wait', '<div class="brush"></div><p class="tt-tip">Ông đồ đang mài mực…</p>'); });
  }
  function chuResult(m) {
    const c = CHU[m.i];
    show('chu', `<h2>Chữ ${c.c}</h2><div class="chu-paper"><span>${c.c}</span></div><p class="que-mean">${c.d}</p>${plus(m.merit)}
      <p class="muted">Tờ chữ đang treo trên đầu bạn cho cả phòng cùng thấy.</p>
      <div class="tt-btns"><button class="wide ghost" data-again type="button">Xin chữ khác</button><button class="wide" data-ok type="button">Cảm ơn ông đồ</button></div>`);
    on('[data-again]', chuStart); on('[data-ok]', close); audio.swish(1);
  }

  // ───────── Hoa đăng ─────────
  function denStart() {
    show('den', `<h2>Thả hoa đăng</h2><p class="muted">Viết điều ước, đèn sẽ trôi trên hồ sen 15 phút. Ai chạm vào đèn cũng đọc được.</p>
      <div class="chips">${WISHES.map((w) => `<button type="button" data-wish>${w}</button>`).join('')}</div>
      <input id="wishinput" maxlength="${WISH_LEN}" placeholder="Hoặc tự viết điều ước…" autocomplete="off" />
      <button class="wide" data-go type="button">Thả đèn</button>`);
    const inp = body.querySelector('#wishinput');
    inp.value = lastWish;
    on('[data-wish]', (b) => { inp.value = b.textContent; });
    const go = () => { lastWish = inp.value.trim(); if (!lastWish) return toast('Viết một điều ước đã nhé.', 'warn'); inp.blur(); ask({ a: 'den', wish: lastWish }); };
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); go(); } });
    on('[data-go]', go);
  }

  return {
    /** Đã đứng cạnh: mở thẻ (hái lộc thì hái luôn) */
    open(kind) { if (kind === 'loc') ask({ a: 'loc' }); else ({ que: queStart, boi: boiStart, chu: chuStart, den: denStart })[kind](); },
    onMsg(m) {
      clearTimeout(waiting);
      if (m.a === 'loc') loc(m);
      else if (m.a === 'que') { if (view === 'que') queGot({ v: m.coins, merit: m.merit }); }
      else if (m.a === 'boi') later(() => boiResult(m), 900);
      else if (m.a === 'chu') later(() => chuResult(m), 900);
      else if (m.a === 'den') { lastWish = ''; close(); toast(m.merit > 0 ? `Hoa đăng đã trôi ra hồ: +${m.merit} công đức` : 'Hoa đăng đã trôi ra hồ', 'gain'); audio.chime(0.8); }
    },
    /** Server từ chối hoặc đã trả lời theo cách khác: thôi chờ */
    settle(failed) { clearTimeout(waiting); if (failed && view === 'wait') close(); if (failed && view === 'que') queStart(); },
    readWish(l) { show('wish', `<h2>Hoa đăng của ${esc(l.name)}</h2><p class="wish">“${esc(l.wish)}”</p>`); },
    close,
    get isOpen() { return !root.hidden; },
  };
}
