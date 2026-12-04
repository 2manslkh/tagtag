// Builds the stage and one paused GSAP timeline per video. The renderer calls window.__seek(t)
// for every frame, so nothing here depends on wall-clock time.
(() => {
  const params = new URLSearchParams(location.search);
  const VIDEO = params.get("video") === "marketing" ? "marketing" : "demo";
  const PORTRAIT = params.get("orient") !== "landscape";
  const W = PORTRAIT ? 1080 : 1920;
  const H = PORTRAIT ? 1920 : 1080;
  const A = "/Assets/Resources/Tagtag";
  const pose = (n) => `${A}/Presets/taggi-${n}.png`;
  const LOGIN_FRAMES = 145;
  const LOGIN_FPS = 24;

  const L = PORTRAIT
    ? { phone: { x: 540, y: 1212, s: 1.34 }, capBox: "left:90px;top:80px;width:900px;height:510px;align-items:flex-end;" }
    : { phone: { x: 1400, y: 540, s: 1.1 }, capBox: "left:180px;top:0;width:960px;height:1080px;align-items:center;" };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const html = (s) => {
    const t = document.createElement("template");
    t.innerHTML = s.trim();
    return t.content.firstElementChild;
  };

  const stage = $("#stage");
  stage.style.width = `${W}px`;
  stage.style.height = `${H}px`;
  stage.className = `${PORTRAIT ? "portrait" : "landscape"} ${VIDEO}`;

  // ---------------------------------------------------------------- markup
  const BOOK = [1, 2, 12, 11, 3, 4, 5, 6, 7, 8, 9, 1, 10, 2, 4, 6, 12, 7, 3, 5];
  const INVENTORY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const hang = (id, title, style) => `
    <div class="hang" id="${id}" style="${style}">
      <i class="str" style="left:22%"></i><i class="str" style="left:78%"></i>
      <div class="paper"><span>${title}</span></div>
      <i class="hole" style="left:22%"></i><i class="hole" style="left:78%"></i>
    </div>`;
  const closeX = `<svg viewBox="0 0 16 16"><path d="M2 2l12 12M14 2L2 14" stroke="#20201e" stroke-width="1.8" stroke-linecap="round"/></svg>`;

  stage.innerHTML = `
    <div class="layer bg-warm hidden" id="bgWarm"></div>
    <div class="layer bg-map hidden" id="bgMap">${Art.map({ plain: true })}</div>
    <div class="layer" id="doodles"></div>
    <div class="layer" id="caps"></div>
    <div class="layer" id="cards"></div>
    <div class="phone-wrap hidden" id="phoneWrap"><div class="phone"><div class="screen" id="screen">

      <div class="scr hidden" id="sLogin">
        <canvas id="loginVideo" width="720" height="1280"></canvas>
        <div class="login-head"><h2>Tagtag</h2><p>Find your places,<br>Collect your moments</p></div>
        <div class="login-actions">
          <div class="provider apple" id="bApple"><img src="${A}/Login/Apple.png">Continue with Apple</div>
          <div class="provider google"><img src="${A}/Login/Google.png">Continue with Google</div>
          <div class="legal"><span>Privacy Policy</span><span>Terms &amp; Conditions</span></div>
        </div>
      </div>

      <div class="scr hidden" id="sHome">
        ${hang("homeSign", "Your Sticker Book", "left:18px;width:296px")}
        <svg class="profile" viewBox="0 0 26 26" fill="none" stroke="#20201e" stroke-width="2" stroke-linecap="round"><circle cx="13" cy="9" r="4.4"/><path d="M4.5 22c1-5 4.5-7 8.500-7s7.500 2 8.500 7"/></svg>
        <div class="count"><b id="countN">0</b><span>stickers collected</span></div>
        <div class="tabs"><div class="tab sel">Collected</div><div class="tab" style="flex:1">Your Designs</div><div class="tab">Placed</div></div>
        <div class="book" id="book">${BOOK.map((n, i) => `<div class="cell"><img id="cell${i}" src="${pose(n)}"></div>`).join("")}</div>
        <div class="pager"><div class="btn dash">Previous</div><span>Page 1 of 1</span><div class="btn dash">Next</div></div>
      </div>

      <div class="scr hidden" id="sExplore">
        <div class="map" id="map">${Art.map()}
          <div class="me" id="me"><i></i></div>
          <div class="cluster dash" id="pinCluster">3</div>
          <div class="pin" id="pinA"><img src="${pose(7)}"></div>
          <div class="pin" id="pinB"><img src="${pose(11)}"></div>
          <div class="pin" id="pinMine"><img src="${pose(2)}"></div>
          <div class="pin" id="pinHana"><i class="halo" id="pinHalo"></i><img src="${pose(1)}" style="position:relative"></div>
        </div>
        ${hang("exploreSign", "Explore", "left:18px;width:226px")}
        <div class="btn recenter dash">Recenter</div>
        <div class="teaser" id="teaser">
          <div class="teaser-top"><img src="${pose(1)}"><div><h3>The quiet corner by the river</h3><small>Left by Hana</small></div></div>
          <div class="clue">Look beside the little red bridge.</div>
          <div class="btn primary" id="bFind">Find in AR</div>
          <div class="teaser-links"><span>Report</span><span>Block author</span></div>
        </div>
      </div>

      <div class="nav hidden" id="nav">
        <div class="nav-item" id="navHome"><img src="${A}/Navigation/home.png">Home<i class="mark"></i></div>
        <div class="nav-item stick" id="navStick"><img src="${A}/Navigation/stick.png">STICK</div>
        <div class="nav-item" id="navExplore"><img src="${A}/Navigation/explore.png">Explore<i class="mark"></i></div>
      </div>

      <div class="scr hidden" id="sCam">
        <div class="cam-scene" id="sceneA"><div class="drift">${Art.bakery()}
          <svg class="plane" id="plane" viewBox="0 0 900 844" width="900" height="844">
            <defs><pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="12" fill="#ffe15a" opacity="0.5"/></pattern></defs>
            <polygon points="538,318 700,314 704,574 534,568" fill="url(#hatch)" stroke="#ffd21f" stroke-width="3.5" stroke-linejoin="round"/>
          </svg>
          <div class="ar-sticker" id="arA"><img src="${pose(2)}"></div>
        </div></div>
        <div class="scr hidden" id="camFlash" style="background:#fff;z-index:5"></div>
        <div class="cam-scene" id="sceneB"><div class="drift">${Art.bridge()}
          <div class="ar-sticker" id="arB"><img src="${pose(1)}"></div>
        </div></div>
        <div class="scr" id="camPrep"><img src="${pose(1)}"><h3>Getting the camera ready</h3><p>Hold your phone up while the camera starts.</p></div>
        <div class="cam-top"></div>
        <div class="cam-close dash">${closeX}</div>
        ${hang("camSign", "Place Sticker", "left:76px;width:298px;z-index:4")}
        <div class="cam-notice hidden" id="camNotice"></div>
        <div class="cam-dock">
          <svg class="ring hidden" id="ring" viewBox="0 0 112 112"><circle cx="56" cy="56" r="50" fill="none" stroke="rgba(255,254,250,0.92)" stroke-width="8"/><circle id="ringArc" cx="56" cy="56" r="50" fill="none" stroke="#ffe15a" stroke-width="8" stroke-linecap="round" stroke-dasharray="314.16" stroke-dashoffset="314.16" transform="rotate(-90 56 56)"/></svg>
          <div class="stick-btn dash" id="stickBtn"><span class="idle" id="stickIdle"><img src="${A}/Navigation/stick-book.png">STICK</span><b class="live hidden" id="stickLive">STICK</b></div>
          <div class="stage-label hidden" id="stageLabel">Find surface</div>
          <div class="cam-thumb dash hidden" id="camThumb"><img src="${pose(2)}"></div>
        </div>
      </div>

      <div class="scrim hidden" id="scrim"></div>

      <div class="sheet cut" id="shInv">
        <div class="grip"><i></i></div>
        <div class="sheet-head"><h3>My Stickers</h3><div class="btn">Close</div></div>
        <div class="inv-grid">${INVENTORY.map((n) => `<div class="inv-tile" id="inv${n}"><i class="pick hidden"></i><img src="${pose(n)}"></div>`).join("")}
          <div class="inv-tile add dash">Add Sticker</div></div>
      </div>

      <div class="sheet" id="shWrite">
        <div class="grip"><i></i></div>
        <div class="sheet-head"><h3>Your Note</h3><div class="btn">Close</div></div>
        <div class="field"><label>Title</label><div class="input" id="fPlace"><i class="focus hidden"></i><span class="txt"></span><i class="caret hidden"></i></div>
          <div class="support"><span>Give your sticker a name people can see on the map.</span><span class="n">0 / 80</span></div></div>
        <div class="field"><label>Your note</label><div class="input multi" id="fNote"><i class="focus hidden"></i><span class="txt"></span><i class="caret hidden"></i></div>
          <div class="support"><span>Unlocked only when someone taps your sticker in AR.</span><span class="n">0 / 2000</span></div></div>
        <div class="btn publish dash" id="bPublish"><i class="on hidden"></i><span id="publishLabel">Publish sticker</span></div>
      </div>

      <div class="sheet" id="shNote">
        <div class="grip"><i></i></div>
        <div class="sheet-head"><h3>Collected sticker</h3><div class="btn" id="bNoteClose">Close</div></div>
        <img class="art" src="${pose(1)}">
        <h4>The quiet corner by the river</h4>
        <div class="meta">Left by Hana<br>Collected today</div>
        <hr><h5>The clue</h5><p>Look beside the little red bridge.</p>
        <hr><h5>The note</h5><p id="noteBody">Take a moment here. The river is quiet in the morning, and the bakery around the corner has a lovely window seat.</p>
      </div>

      <div class="scr hidden" id="sCele">
        <div class="cele-art" id="celeArt"><img id="celeImgPlaced" src="${pose(2)}"><img id="celeImgFound" src="${pose(1)}"></div>
        ${[0, 1, 2, 3, 4, 5].map(() => `<div class="cele-star">${Art.star()}</div>`).join("")}
        <h3 id="celeTitle">You found it!</h3><p id="celeSub">A little discovery, now in your book.</p>
        <div class="btn cele-btn dash" id="celeBtn">Read the note</div>
      </div>

      <div class="status"><span class="time">9:41</span>
        <svg class="wifi" viewBox="0 0 18 14" fill="none" stroke="#20201e" stroke-width="2" stroke-linecap="round"><path d="M1.500 5q7.500-6 15 0M4.500 8.500q4.500-3.500 9 0"/><circle cx="9" cy="12" r="1" fill="#20201e"/></svg>
        <i class="bat"></i></div>
      <div class="island"></div>
      <div class="touch hidden" id="t1"><i></i></div><div class="touch hidden" id="t2"><i></i></div>
    </div></div></div>
    <div class="layer" id="peeks"></div>
    <div class="layer" id="fx"></div>`;

  const screenEl = $("#screen");
  const center = (el) => {
    let x = el.offsetWidth / 2;
    let y = el.offsetHeight / 2;
    for (let n = el; n && n !== screenEl; n = n.offsetParent) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return [x, y];
  };

  // ---------------------------------------------------------------- timeline helpers
  gsap.ticker.lagSmoothing(0);
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out", overwrite: false } });
  const SPRING = "back.out(1.7)";
  const show = (el, t, d = 0.32, v = {}) => tl.to(el, { autoAlpha: 1, duration: d, ...v }, t);
  const hide = (el, t, d = 0.2, v = {}) => tl.to(el, { autoAlpha: 0, duration: d, ease: "power1.in", ...v }, t);
  const text = (el, value, t) => tl.call(() => { el.innerHTML = value; }, null, t);

  function swing(el, t) {
    tl.to(el, { y: 0, duration: 0.6, ease: "power2.out" }, t);
    tl.to(el, { rotation: -1.5, duration: 0.3, ease: "sine.inOut" }, t);
    tl.to(el, { rotation: 0.7, duration: 0.3, ease: "sine.inOut" }, t + 0.3);
    tl.to(el, { rotation: 0, duration: 0.32, ease: "sine.inOut" }, t + 0.6);
  }
  const hangReset = (el, t) => tl.set(el, { y: -24, rotation: 2.8, transformOrigin: "50% 0%" }, t);

  // Touch indicators, in phone-screen coordinates.
  const t1 = $("#t1");
  const t2 = $("#t2");
  gsap.set([t1.firstElementChild, t2.firstElementChild], { opacity: 0 });
  const touchOn = (dot, t, x, y) => { tl.set(dot, { x, y, scale: 1.3 }, t); tl.to(dot, { autoAlpha: 1, scale: 1, duration: 0.2 }, t); };
  const touchOff = (dot, t) => tl.to(dot, { autoAlpha: 0, scale: 1.2, duration: 0.2 }, t);
  const touchMove = (dot, t, x, y, d = 0.5, ease = "power2.inOut") => tl.to(dot, { x, y, duration: d, ease }, t);
  function touchTap(dot, t) {
    const ring = dot.firstElementChild;
    tl.to(dot, { scale: 0.76, duration: 0.09, ease: "power1.out" }, t);
    tl.to(dot, { scale: 1, duration: 0.22 }, t + 0.1);
    tl.set(ring, { scale: 1, opacity: 0.9 }, t + 0.04);
    tl.to(ring, { scale: 2.2, opacity: 0, duration: 0.5 }, t + 0.04);
  }
  function tap(t, x, y, travel = 0.5) {
    touchOn(t1, t - travel - 0.15, x + 46, y + 84);
    touchMove(t1, t - travel, x, y, travel);
    touchTap(t1, t);
    touchOff(t1, t + 0.34);
  }
  function press(el, t, active) {
    const rest = getComputedStyle(typeof el === "string" ? $(el) : el).backgroundColor;
    tl.to(el, { backgroundColor: active, duration: 0.1 }, t);
    tl.to(el, { backgroundColor: rest, duration: 0.22 }, t + 0.16);
  }

  // ---------------------------------------------------------------- captions
  function caption({ chip, title, sub }) {
    const el = html(`<div style="position:absolute;display:flex;${L.capBox}"><div class="cap">
      ${chip ? `<div class="cap-chip">${chip}</div>` : ""}
      <h1 class="cap-title">${title.map((l, i) => `<span class="line"><span>${l}</span>${i === title.length - 1 ? '<i class="cap-mark"></i>' : ""}</span>`).join("")}</h1>
      ${sub ? `<p class="cap-sub">${sub}</p>` : ""}</div></div>`);
    $("#caps").appendChild(el);
    gsap.set(el, { autoAlpha: 0 });
    return el;
  }
  function wipeSetup(root) {
    gsap.set(root.querySelectorAll(".line"), { clipPath: "inset(-25% 100% -25% 0%)" });
    gsap.set(root.querySelectorAll(".cap-mark"), { scaleX: 0, rotation: -1.2 });
    const soft = root.querySelectorAll(".cap-chip, .cap-sub");
    if (soft.length) gsap.set(soft, { autoAlpha: 0, y: 14 });
  }
  function wipeIn(root, t) {
    const lines = root.querySelectorAll(".line");
    lines.forEach((line, i) => tl.to(line, { clipPath: "inset(-25% 0% -25% 0%)", duration: 0.55, ease: "power2.inOut" }, t + 0.08 + i * 0.2));
    const end = t + 0.08 + (lines.length - 1) * 0.2;
    tl.to(root.querySelectorAll(".cap-mark"), { scaleX: 1, duration: 0.42, ease: "power3.out" }, end + 0.34);
    const chip = root.querySelector(".cap-chip");
    const sub = root.querySelector(".cap-sub");
    if (chip) tl.to(chip, { autoAlpha: 1, y: 0, duration: 0.32 }, t);
    if (sub) tl.to(sub, { autoAlpha: 1, y: 0, duration: 0.36 }, end + 0.4);
  }
  function cap(spec, tIn, tOut) {
    const el = caption(spec);
    wipeSetup(el);
    tl.set(el, { autoAlpha: 1 }, tIn);
    wipeIn(el, tIn);
    tl.to(el, { autoAlpha: 0, y: -16, duration: 0.24, ease: "power1.in" }, tOut);
    return el;
  }

  // ---------------------------------------------------------------- stage dressing
  const fx = $("#fx");
  function stageStar(x, y, size) {
    const el = html(`<div class="star" style="width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px">${Art.star()}</div>`);
    gsap.set(el, { x, y, autoAlpha: 0 });
    return el;
  }
  const doodles = [[-250, -292, 34, -10], [262, -196, 26, 14], [-266, 236, 24, 8], [258, 338, 36, -16]].map(([dx, dy, size, rot]) => {
    const el = stageStar(L.phone.x + dx * L.phone.s, L.phone.y + dy * L.phone.s, size * L.phone.s);
    gsap.set(el, { rotation: rot, scale: 0 });
    $("#doodles").appendChild(el);
    return el;
  });
  function doodlesIn(t) {
    doodles.forEach((el, i) => {
      tl.to(el, { autoAlpha: 1, scale: 1, duration: 0.5, ease: SPRING }, t + i * 0.12);
      tl.to(el, { y: "+=10", rotation: "+=8", duration: 2.2 + i * 0.3, ease: "sine.inOut", yoyo: true, repeat: 40 }, t + 0.6 + i * 0.12);
    });
  }
  const doodlesOut = (t) => tl.to(doodles, { autoAlpha: 0, duration: 0.3 }, t);

  function burst(t, cx, cy, count, reach, size) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.4;
      const r = reach * (0.75 + 0.5 * ((i * 37) % 10) / 10);
      const el = stageStar(cx, cy, size * (0.7 + ((i * 53) % 10) / 16));
      fx.appendChild(el);
      tl.set(el, { autoAlpha: 1, scale: 0.2 }, t);
      tl.to(el, { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, scale: 1, rotation: (i % 2 ? 1 : -1) * 70, duration: 0.9, ease: "power3.out" }, t);
      tl.to(el, { autoAlpha: 0, duration: 0.35, ease: "power1.in" }, t + 0.62);
    }
  }

  function peek(src, dx, dy, size, rot) {
    const s = L.phone.s;
    const el = html(`<div class="float-sticker" style="width:${size * s}px;height:${size * s}px;margin:${(-size * s) / 2}px 0 0 ${(-size * s) / 2}px"><img src="${src}"></div>`);
    gsap.set(el, { x: L.phone.x + dx * s, y: L.phone.y + dy * s, rotation: rot - 18, scale: 0, autoAlpha: 0 });
    $("#peeks").appendChild(el);
    return {
      in: (t) => tl.to(el, { autoAlpha: 1, scale: 1, rotation: rot, duration: 0.55, ease: SPRING }, t),
      out: (t) => tl.to(el, { autoAlpha: 0, scale: 0.6, duration: 0.25, ease: "power1.in" }, t),
    };
  }

  // ---------------------------------------------------------------- phone
  const phoneWrap = $("#phoneWrap");
  gsap.set(phoneWrap, { x: L.phone.x, y: L.phone.y, scale: L.phone.s });
  function phoneIn(t) {
    tl.set(phoneWrap, { y: L.phone.y + H * 0.62, rotation: PORTRAIT ? -7 : 6, autoAlpha: 1 }, t);
    tl.to(phoneWrap, { y: L.phone.y, rotation: 0, duration: 0.95, ease: "power3.out" }, t);
  }
  function phoneOut(t) {
    tl.to(phoneWrap, { y: L.phone.y + H * 0.7, rotation: PORTRAIT ? 6 : -5, duration: 0.6, ease: "power2.in" }, t);
    tl.set(phoneWrap, { autoAlpha: 0 }, t + 0.6);
  }
  const phoneNudge = (t) => {
    tl.to(phoneWrap, { scale: L.phone.s * 0.975, duration: 0.18, ease: "power1.out" }, t);
    tl.to(phoneWrap, { scale: L.phone.s, duration: 0.5, ease: SPRING }, t + 0.18);
  };

  // ---------------------------------------------------------------- login
  const loginCtx = $("#loginVideo").getContext("2d");
  const loginFrames = [];
  function drawLogin(frame) {
    const img = loginFrames[Math.floor(frame) % LOGIN_FRAMES];
    if (img) loginCtx.drawImage(img, 0, 0, 720, 1280);
  }
  function login(t, tapAt) {
    const clock = { f: 0 };
    const d = tapAt - t + 1.2;
    show("#sLogin", t, 0.3);
    tl.to(clock, { f: d * LOGIN_FPS, duration: d, ease: "none", onUpdate: () => drawLogin(clock.f) }, t);
    const [x, y] = center($("#bApple"));
    tap(tapAt, x, y);
    press("#bApple", tapAt, "#414141");
  }

  // ---------------------------------------------------------------- home
  const cells = BOOK.map((_, i) => $(`#cell${i}`));
  gsap.set(cells, { scale: 0, autoAlpha: 0 });
  const countEl = $("#countN");
  function countTo(t, from, to, d) {
    const c = { n: from };
    tl.to(c, { n: to, duration: d, ease: "power1.out", onUpdate: () => { countEl.textContent = Math.round(c.n); } }, t);
  }
  function bookFill(t, from, to, stagger) {
    for (let i = from; i < to; i++) tl.to(cells[i], { scale: 1, autoAlpha: 1, duration: 0.42, ease: "back.out(2.2)" }, t + (i - from) * stagger);
  }
  gsap.set(["#navHome .mark", "#navExplore .mark"], { autoAlpha: 0 });
  function navSelect(which, t) {
    tl.set("#navHome .mark", { autoAlpha: which === "home" ? 1 : 0 }, t);
    tl.set("#navExplore .mark", { autoAlpha: which === "explore" ? 1 : 0 }, t);
    tl.set("#navHome", { color: which === "home" ? "#20201e" : "#696861" }, t);
    tl.set("#navExplore", { color: which === "explore" ? "#20201e" : "#696861" }, t);
  }
  function homeIn(t) {
    hangReset("#homeSign", t);
    navSelect("home", t);
    show("#sHome", t, 0.3);
    show("#nav", t, 0.3);
    swing("#homeSign", t + 0.05);
  }
  const tapNav = (t, id) => { const [x, y] = center($(id)); tap(t, x, y); if (id === "#navStick") press(id, t, "#e9c83e"); };

  // ---------------------------------------------------------------- camera
  const PAN_A = -410;
  const ringArc = $("#ringArc");
  const stageLabel = $("#stageLabel");
  const notice = $("#camNotice");
  const camTitle = $("#camSign .paper span");
  gsap.set(stageLabel, { xPercent: -50 });
  gsap.set(["#shInv", "#shWrite", "#shNote"], { yPercent: 104 });
  gsap.set("#teaser", { yPercent: 112 });
  gsap.set("#plane", { autoAlpha: 0, scale: 0.6, transformOrigin: "619px 444px" });
  gsap.set("#arA", { x: 612, y: 440, scale: 0, autoAlpha: 0 });
  gsap.set("#arB", { x: 528, y: 430, rotation: -6 });
  gsap.set("#pinHalo", { scale: 0, autoAlpha: 0 });
  const noticeHtml = (main, sub) => `${main}${sub ? `<small>${sub}</small>` : ""}`;
  function setNotice(t, main, sub) {
    tl.to(notice, { autoAlpha: 0, duration: 0.12 }, t);
    text(notice, noticeHtml(main, sub), t + 0.12);
    tl.to(notice, { autoAlpha: 1, duration: 0.22 }, t + 0.13);
  }
  function setStage(t, label, fraction) {
    tl.to(stageLabel, { autoAlpha: 0, duration: 0.1 }, t);
    text(stageLabel, label, t + 0.1);
    tl.to(stageLabel, { autoAlpha: 1, duration: 0.2 }, t + 0.11);
    tl.to(ringArc, { attr: { "stroke-dashoffset": 314.16 * (1 - fraction) }, duration: 0.6, ease: "power2.inOut" }, t);
  }
  function camOpen(t, { scene, title, main, sub, pan, prep }) {
    tl.set(["#sceneA", "#sceneB"], { autoAlpha: 0 }, t);
    tl.set(scene, { autoAlpha: 1, x: pan }, t);
    tl.set("#camPrep", { autoAlpha: prep ? 1 : 0 }, t);
    tl.set(["#ring", stageLabel, "#camThumb", notice, "#stickLive", "#camFlash"], { autoAlpha: 0 }, t);
    tl.set("#stickIdle", { autoAlpha: 1 }, t);
    tl.set(ringArc, { attr: { "stroke-dashoffset": 314.16 } }, t);
    text(camTitle, title, t);
    text(notice, noticeHtml(main, sub), t);
    hangReset("#camSign", t);
    hide("#nav", t, 0.2);
    show("#sCam", t, 0.3);
    swing("#camSign", t + 0.05);
    const ready = prep ? t + 1.25 : t + 0.3;
    if (prep) hide("#camPrep", ready - 0.1, 0.38);
    show(notice, ready + 0.1, 0.3);
    // Handheld drift, kept separate from the deliberate pans.
    tl.to(`${scene} .drift`, { x: 5, y: -4, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: 12 }, t);
    return ready;
  }
  const sheetUp = (id, t, scrim = true) => { if (scrim) show("#scrim", t, 0.22); tl.to(id, { yPercent: 0, duration: 0.34, ease: "power3.out" }, t); };
  const sheetDown = (id, t) => { hide("#scrim", t, 0.2); tl.to(id, { yPercent: 104, duration: 0.22, ease: "power2.in" }, t); };

  // While placing, the button drops its artwork and shows a larger STICK label.
  function stickLive(t) {
    tl.to("#stickIdle", { autoAlpha: 0, duration: 0.15 }, t);
    tl.to("#stickLive", { autoAlpha: 1, duration: 0.2 }, t + 0.1);
  }
  function pickSticker(t) {
    const [bx, by] = center($("#stickBtn"));
    tap(t, bx, by);
    press("#stickBtn", t, "#dfdcd1");
    sheetUp("#shInv", t + 0.22);
    const tile = $("#inv2");
    const [x, y] = center(tile);
    const at = t + 1.55;
    tap(at, x, y, 0.55);
    show(tile.querySelector(".pick"), at, 0.18);
    sheetDown("#shInv", at + 0.6);
    tl.set("#camThumb", { scale: 0.6 }, at + 0.7);
    tl.to("#camThumb", { autoAlpha: 1, scale: 1, duration: 0.4, ease: SPRING }, at + 0.75);
    show("#ring", at + 0.8, 0.3);
    stickLive(at + 0.75);
    setStage(at + 0.8, "Find surface", 0);
    setNotice(at + 0.8, "Scan a wall or table for a surface.");
    return at + 1.1;
  }
  function surfaceReady(t) {
    tl.to("#plane", { autoAlpha: 1, scale: 1, duration: 0.7, ease: "power3.out" }, t);
    setStage(t + 0.25, "Place sticker", 1 / 3);
    setNotice(t + 0.25, "Surface found. Tap it to place Taggi.");
  }
  function placeSticker(t, x = 612, y = 440) {
    tl.set("#arA", { x, y }, t - 0.6);
    tap(t, x + PAN_A, y);
    tl.to("#arA", { autoAlpha: 1, scale: 1, duration: 0.46, ease: "back.out(2.4)" }, t + 0.06);
    tl.to("#plane", { autoAlpha: 0.45, duration: 0.4 }, t + 0.2);
    setStage(t + 0.2, "Scan surroundings", 2 / 3);
    setNotice(t + 0.2, "Drag to move. Pinch to resize. Twist to rotate.");
  }
  function dragSticker(t, d) {
    const x0 = 612 + PAN_A;
    touchOn(t1, t, x0 + 4, 446);
    tl.to(t1, { scale: 0.86, duration: 0.12 }, t + 0.22);
    touchMove(t1, t + 0.36, x0 + 22, 470, d);
    tl.to("#arA", { x: 630, y: 464, duration: d, ease: "power2.inOut" }, t + 0.36);
    touchOff(t1, t + 0.42 + d);
  }
  function pinchSticker(t, d) {
    const cx = 630 + PAN_A;
    const cy = 464;
    touchOn(t1, t, cx - 26, cy + 26);
    touchOn(t2, t, cx + 26, cy - 26);
    touchMove(t1, t + 0.3, cx - 64, cy + 64, d);
    touchMove(t2, t + 0.3, cx + 64, cy - 64, d);
    tl.to("#arA", { scale: 1.42, duration: d, ease: "power2.inOut" }, t + 0.3);
    touchOff(t1, t + 0.36 + d);
    touchOff(t2, t + 0.36 + d);
  }
  function twistSticker(t, d) {
    const cx = 630 + PAN_A;
    const cy = 464;
    const turn = { a: 0 };
    const place = () => {
      const a = (-45 + turn.a) * (Math.PI / 180);
      gsap.set(t2, { x: cx + Math.cos(a) * 80, y: cy + Math.sin(a) * 80 });
      gsap.set(t1, { x: cx - Math.cos(a) * 80, y: cy - Math.sin(a) * 80 });
    };
    touchOn(t1, t, cx - 56.6, cy + 56.6);
    touchOn(t2, t, cx + 56.6, cy - 56.6);
    tl.to(turn, { a: -34, duration: d, ease: "power2.inOut", onUpdate: place }, t + 0.3);
    tl.to("#arA", { rotation: -16, duration: d, ease: "power2.inOut" }, t + 0.3);
    touchOff(t1, t + 0.36 + d);
    touchOff(t2, t + 0.36 + d);
  }
  function scanAround(t, d) {
    setNotice(t, "Move slowly to scan the surroundings.");
    tl.to(ringArc, { attr: { "stroke-dashoffset": 314.16 * 0.1 }, duration: d, ease: "sine.inOut" }, t + 0.1);
    tl.to("#plane", { autoAlpha: 0, duration: 0.4 }, t);
    tl.to("#sceneA", { x: PAN_A - 78, duration: d * 0.42, ease: "sine.inOut" }, t + 0.1);
    tl.to("#sceneA", { x: PAN_A + 44, duration: d * 0.38, ease: "sine.inOut" }, t + 0.1 + d * 0.42);
    tl.to("#sceneA", { x: PAN_A, duration: d * 0.2, ease: "sine.inOut" }, t + 0.1 + d * 0.8);
    const done = t + d + 0.1;
    setStage(done, "Scan ready", 1);
    tl.to("#stickBtn", { scale: 1.08, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, done + 0.15);
    return done + 0.5;
  }
  function typeInto(t, id, value, d, max) {
    const box = $(id);
    const out = box.querySelector(".txt");
    const counter = box.parentElement.querySelector(".n");
    const typed = { n: 0 };
    show(box.querySelector(".focus"), t - 0.15, 0.12);
    show(box.querySelector(".caret"), t - 0.15, 0.05);
    tl.to(typed, {
      n: value.length, duration: d, ease: "none",
      onUpdate: () => { const n = Math.round(typed.n); out.textContent = value.slice(0, n); counter.textContent = `${n} / ${max}`; },
    }, t);
    hide(box.querySelector(".focus"), t + d + 0.18, 0.1);
    hide(box.querySelector(".caret"), t + d + 0.18, 0.05);
  }
  // Tapping STICK at Scan ready captures the spot, then the note sheet opens.
  function captureSpot(t) {
    const [x, y] = center($("#stickBtn"));
    tap(t, x, y);
    press("#stickBtn", t, "#dfdcd1");
    tl.to("#camFlash", { autoAlpha: 0.85, duration: 0.07, ease: "power1.out" }, t + 0.12);
    tl.to("#camFlash", { autoAlpha: 0, duration: 0.4, ease: "power2.out" }, t + 0.2);
    sheetUp("#shWrite", t + 0.5);
    return t + 1.0;
  }
  function publish(t) {
    const [x, y] = center($("#bPublish"));
    tap(t, x, y);
    tl.to("#bPublish .on", { backgroundColor: "#e9c83e", duration: 0.1 }, t);
    text($("#publishLabel"), "Publishing…", t + 0.12);
    return t + 0.95;
  }

  // ---------------------------------------------------------------- celebration
  const celeStars = $$(".cele-star");
  const STAR_REST = [[-131, -65, 0.8], [-38, -122, 0.75], [99, -111, 0.75], [143, -4, 1], [113, 92, 1], [-106, 86, 0.75]];
  const CELE = {
    placed: { img: "#celeImgPlaced", title: "You left your mark!", sub: "Your sticker is ready to be discovered.", btn: "Keep exploring" },
    found: { img: "#celeImgFound", title: "You found it!", sub: "A little discovery, now in your book.", btn: "Read the note" },
  };
  function celebrate(t, kind) {
    const c = CELE[kind];
    text($("#celeTitle"), c.title, t);
    text($("#celeSub"), c.sub, t);
    text($("#celeBtn"), c.btn, t);
    tl.set(["#celeImgPlaced", "#celeImgFound"], { autoAlpha: 0 }, t);
    tl.set(c.img, { autoAlpha: 1 }, t);
    tl.set("#celeArt", { scale: 0.78 }, t);
    tl.set(celeStars, { x: 0, y: 0, scale: 0.2, autoAlpha: 0, rotation: -40 }, t);
    tl.set(["#celeTitle", "#celeSub"], { autoAlpha: 0, y: 10 }, t);
    show("#sCele", t, 0.22);
    tl.to("#celeArt", { scale: 1, duration: 0.48, ease: "back.out(2)" }, t + 0.1);
    celeStars.forEach((el, i) => {
      const [x, y, s] = STAR_REST[i];
      tl.to(el, { x, y, scale: s, rotation: i % 2 ? 8 : -6, autoAlpha: 1, duration: 0.7, ease: "power3.out" }, t + 0.16 + i * 0.03);
      tl.to(el, { scale: s * 1.2, rotation: "+=10", duration: 0.8 + i * 0.07, ease: "sine.inOut", yoyo: true, repeat: 7 }, t + 0.95 + i * 0.09);
    });
    tl.to("#celeTitle", { autoAlpha: 1, y: 0, duration: 0.34 }, t + 0.34);
    tl.to("#celeSub", { autoAlpha: 1, y: 0, duration: 0.34 }, t + 0.46);
    tl.set(["#scrim", "#sCam"], { autoAlpha: 0 }, t + 0.3);
    tl.set(["#shWrite", "#shInv"], { yPercent: 104 }, t + 0.3);
    const s = L.phone.s;
    burst(t + 0.14, L.phone.x, L.phone.y - 117 * s, VIDEO === "marketing" ? 14 : 9, (VIDEO === "marketing" ? 430 : 360) * s, 46 * s);
  }
  function celebrateTap(t) {
    const [x, y] = center($("#celeBtn"));
    tap(t, x, y);
    press("#celeBtn", t, "#ddba2f");
  }

  // ---------------------------------------------------------------- explore
  const MAP_S = 0.72;
  const MAP_X = -130 * MAP_S;
  const MAP_Y = -230 * MAP_S;
  const PINS = [["#pinCluster", 262, 512], ["#pinA", 566, 604], ["#pinB", 610, 1090], ["#pinMine", 330, 975], ["#pinHana", 528, 742]];
  gsap.set("#map", { scale: MAP_S, x: MAP_X, y: MAP_Y });
  gsap.set("#me", { x: 372, y: 900 });
  PINS.forEach(([id, x, y]) => gsap.set(id, { x, y, scale: 0, autoAlpha: 0, transformOrigin: "50% 86%" }));
  gsap.set("#pinCluster", { transformOrigin: "50% 50%" });
  function exploreIn(t, { mine }) {
    hangReset("#exploreSign", t);
    navSelect("explore", t);
    tl.set("#map", { x: MAP_X, y: MAP_Y }, t);
    show("#sExplore", t, 0.3);
    show("#nav", t, 0.3);
    swing("#exploreSign", t + 0.05);
    tl.to("#me i", { scale: 1.5, opacity: 0.4, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: 9 }, t);
    PINS.filter(([id]) => mine || id !== "#pinMine").forEach(([id], i) => {
      tl.set(id, { y: "-=46" }, t);
      tl.to(id, { autoAlpha: 1, scale: 1, y: "+=46", duration: 0.5, ease: "back.out(1.9)" }, t + 0.45 + i * 0.13);
    });
  }
  function openTeaser(t) {
    const x = (528 - 130) * MAP_S;
    const y = (742 - 230) * MAP_S - 26;
    tap(t, x, y);
    tl.to("#pinHalo", { autoAlpha: 1, scale: 1, duration: 0.4, ease: SPRING }, t + 0.05);
    tl.to("#pinHana", { scale: 1.18, duration: 0.3, ease: SPRING }, t + 0.05);
    tl.to("#map", { y: MAP_Y - 52, duration: 0.55, ease: "power2.inOut" }, t + 0.15);
    tl.to("#teaser", { yPercent: 0, duration: 0.36, ease: "power3.out" }, t + 0.25);
  }
  function tapFind(t) {
    const [x, y] = center($("#bFind"));
    tap(t, x, y);
    press("#bFind", t, "#e9c83e");
  }
  function exploreReset(t) {
    tl.set("#teaser", { yPercent: 112 }, t);
    tl.set("#pinHalo", { autoAlpha: 0, scale: 0 }, t);
    tl.set("#sExplore", { autoAlpha: 0 }, t);
  }

  // ---------------------------------------------------------------- finding
  function findSticker(t, { panAt, panFor, tapAt }) {
    const ready = camOpen(t, { scene: "#sceneB", title: "Find sticker", main: "Find The quiet corner by the river: Look beside the little red bridge. Tap Taggi in AR to unlock the full note.", pan: 0, prep: false });
    exploreReset(t + 0.4);
    tl.to("#sceneB", { x: -333, duration: panFor, ease: "sine.inOut" }, panAt);
    tl.to("#arB", { scale: 1.12, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, panAt + panFor + 0.1);
    tap(tapAt, 528 - 333, 430);
    tl.to("#arB", { scale: 0.86, duration: 0.1 }, tapAt);
    tl.to("#arB", { scale: 1, duration: 0.4, ease: SPRING }, tapAt + 0.1);
    return ready;
  }
  function readNote(t) {
    hide("#sCele", t, 0.25);
    show("#scrim", t, 0.2);
    tl.set("#noteBody", { autoAlpha: 0, y: 10 }, t);
    homeIn(t + 0.05);
    tl.to("#shNote", { yPercent: 0, duration: 0.36, ease: "power3.out" }, t + 0.05);
    tl.to("#noteBody", { autoAlpha: 1, y: 0, duration: 0.5 }, t + 0.55);
  }

  // ---------------------------------------------------------------- cards
  const cards = $("#cards");
  function titleCard(kicker) {
    const el = html(`<div class="card"><img class="card-taggi" src="${pose(5)}">
      <div class="logo-word big-line" style="margin-top:10px;font-size:${PORTRAIT ? 230 : 250}px"><span class="line"><span>tagtag</span><i class="cap-mark"></i></span></div>
      <div class="tagline" style="margin-top:70px">Find your places, Collect your moments</div>
      ${kicker ? `<div class="kicker">${kicker}</div>` : ""}</div>`);
    cards.appendChild(el);
    gsap.set(el, { autoAlpha: 0 });
    wipeSetup(el);
    gsap.set(el.querySelector(".card-taggi"), { scale: 0.4, autoAlpha: 0, rotation: -14 });
    gsap.set(el.querySelectorAll(".tagline, .kicker"), { autoAlpha: 0, y: 16 });
    return {
      el,
      in(t) {
        tl.set(el, { autoAlpha: 1 }, t);
        tl.to(el.querySelector(".card-taggi"), { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.6, ease: "back.out(2)" }, t + 0.15);
        burst(t + 0.3, W / 2, H / 2 - (PORTRAIT ? 230 : 190), 8, 330, 44);
        wipeIn(el, t + 0.55);
        tl.to(el.querySelector(".tagline"), { autoAlpha: 1, y: 0, duration: 0.4 }, t + 1.35);
        if (kicker) tl.to(el.querySelector(".kicker"), { autoAlpha: 1, y: 0, duration: 0.4 }, t + 1.6);
      },
      out: (t) => tl.to(el, { autoAlpha: 0, y: -30, duration: 0.35, ease: "power1.in" }, t),
    };
  }
  function endCard(kicker) {
    const sw = PORTRAIT ? 820 : 900;
    const top = PORTRAIT ? 500 : 120;
    const sh = PORTRAIT ? 540 : 450;
    const tagY = PORTRAIT ? top + sh + 60 : top + sh + 28;
    const tagSize = PORTRAIT ? 400 : 290;
    const el = html(`<div class="card" style="display:block">
      <div class="sign" style="width:${sw}px;margin-left:${-sw / 2}px">
        <i class="sign-string" style="left:22%;height:${top + 30}px"></i><i class="sign-string" style="left:78%;height:${top + 30}px"></i>
        <div class="sign-paper" style="top:${top}px;width:${sw}px;height:${sh}px">
          <i class="sign-hole" style="left:calc(22% - 7px)"></i><i class="sign-hole" style="left:calc(78% - 7px)"></i>
          <div class="logo-word" style="font-size:${PORTRAIT ? 230 : 200}px"><span>tagtag</span><i class="cap-mark"></i></div>
          <div class="tagline" style="margin-top:76px">Find your places,<br>Collect your moments</div>
        </div>
      </div>
      <img class="card-taggi" src="${A}/Navigation/stick.png" style="position:absolute;left:50%;top:${tagY}px;width:${tagSize}px;height:${tagSize}px;margin-left:${-tagSize / 2}px">
      <div class="kicker" style="position:absolute;left:0;right:0;top:${tagY + tagSize + (PORTRAIT ? 50 : 14)}px;margin:0">${kicker}</div></div>`);
    cards.appendChild(el);
    const sign = el.querySelector(".sign");
    gsap.set(el, { autoAlpha: 0 });
    gsap.set(sign, { y: -(top + sh + 80), rotation: 4, transformOrigin: "50% 0%" });
    gsap.set(el.querySelector(".cap-mark"), { scaleX: 0, rotation: -1.2 });
    gsap.set(el.querySelector(".card-taggi"), { scale: 0.3, autoAlpha: 0, rotation: -16 });
    gsap.set(el.querySelector(".kicker"), { autoAlpha: 0, y: 14 });
    return {
      in(t) {
        tl.set(el, { autoAlpha: 1 }, t);
        tl.to(sign, { y: 0, duration: 1.0, ease: "power3.out" }, t);
        tl.to(sign, { rotation: -2.2, duration: 0.5, ease: "sine.inOut" }, t + 0.15);
        tl.to(sign, { rotation: 1.2, duration: 0.5, ease: "sine.inOut" }, t + 0.65);
        tl.to(sign, { rotation: -0.5, duration: 0.5, ease: "sine.inOut" }, t + 1.15);
        tl.to(sign, { rotation: 0, duration: 0.5, ease: "sine.inOut" }, t + 1.65);
        tl.to(el.querySelector(".cap-mark"), { scaleX: 1, duration: 0.45, ease: "power3.out" }, t + 0.95);
        tl.to(el.querySelector(".card-taggi"), { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.6, ease: "back.out(2)" }, t + 1.05);
        burst(t + 1.2, W / 2, tagY + tagSize * 0.45, 10, PORTRAIT ? 420 : 360, 46);
        tl.to(el.querySelector(".kicker"), { autoAlpha: 1, y: 0, duration: 0.4 }, t + 1.5);
        tl.to(el.querySelector(".card-taggi"), { y: -12, rotation: 3, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: 5 }, t + 1.7);
      },
    };
  }

  // ================================================================ DEMO
  function buildDemo() {
    const title = titleCard("Product walkthrough");
    title.in(0.2);
    title.out(3.9);

    // The walkthrough runs on warm paper so the paper-white phone screen reads clearly.
    show("#bgWarm", 3.9, 0.5);
    phoneIn(4.2);
    doodlesIn(4.9);

    // 1. Sign in
    cap({ chip: "Welcome", title: ["Sign in"], sub: "Start with Apple or Google. Your stickers follow your account." }, 4.5, 9.0);
    login(4.2, 7.9);
    hide("#sLogin", 8.55, 0.25);

    // 2. Sticker book
    cap({ chip: "Home", title: ["Your sticker", "book"], sub: "Every sticker you collect is kept here." }, 9.3, 14.6);
    homeIn(8.6);
    tl.call(() => { countEl.textContent = "11"; }, null, 8.6);
    bookFill(9.0, 0, 11, 0.045);
    tapNav(13.9, "#navStick");

    // 3. Leave a sticker
    cap({ chip: "Leave a sticker", title: ["Pick a Taggi"], sub: "Open STICK and choose a sticker from your set." }, 14.9, 19.4);
    const camReady = camOpen(14.25, { scene: "#sceneA", title: "Place Sticker", main: "Choose a sticker to place.", pan: PAN_A, prep: true });
    hide("#sHome", 14.6, 0.1);
    pickSticker(camReady + 0.9); // sheet opens ~16.6, pick ~17.95

    cap({ chip: "Leave a sticker", title: ["Find a real", "surface"], sub: "Scan a wall or table, then tap the outline to place it." }, 19.7, 24.4);
    surfaceReady(20.6);
    placeSticker(22.9);

    cap({ chip: "Leave a sticker", title: ["Make it belong"], sub: "Drag to move. Pinch to resize. Twist to rotate." }, 24.7, 30.9);
    dragSticker(25.2, 0.9);
    pinchSticker(27.0, 1.0);
    twistSticker(28.9, 1.1);

    cap({ chip: "Leave a sticker", title: ["Scan the spot"], sub: "A slow look around maps where the sticker lives. Then tap STICK." }, 31.2, 36.0);
    scanAround(31.4, 3.0);

    cap({ chip: "Leave a sticker", title: ["Name it, leave", "a note"], sub: "The title shows on the map. The note stays private until someone finds it." }, 36.3, 45.0);
    captureSpot(35.5);
    typeInto(36.9, "#fPlace", "The bakery with the blue door", 1.3, 80);
    typeInto(38.8, "#fNote", "Best melon pan in the morning. Say hi to the cat on the windowsill.", 3.1, 2000);
    show("#bPublish .on", 39.1, 0.22);
    const published = publish(44.1);

    cap({ chip: "Leave a sticker", title: ["You left", "your mark"], sub: "The original stays at this spot for everyone to find." }, 45.3, 49.6);
    celebrate(published, "placed");
    celebrateTap(48.9);

    // 4. Explore
    cap({ chip: "Explore", title: ["See what is", "nearby"], sub: "Stickers appear on the map with a teaser. The note stays hidden." }, 49.9, 57.6);
    exploreIn(49.3, { mine: true });
    hide("#sCele", 49.3, 0.25);
    openTeaser(52.4);
    tapFind(56.9);

    // 5. Find and collect
    cap({ chip: "Find and collect", title: ["Find it in AR"], sub: "Go to the place, look around, and tap the sticker." }, 57.9, 64.2);
    findSticker(57.25, { panAt: 59.2, panFor: 2.8, tapAt: 63.5 });
    celebrate(63.85, "found");

    cap({ chip: "Find and collect", title: ["Collect the", "moment"], sub: "Tapping the sticker adds a copy to your book." }, 64.4, 67.9);
    cap({ chip: "Find and collect", title: ["The note", "unlocks"], sub: "Only finders can read it. The original stays for the next visitor." }, 68.2, 75.3);
    celebrateTap(67.6);
    readNote(67.95);
    const [cx, cy] = center($("#bNoteClose"));
    tap(71.6, cx, cy);
    sheetDown("#shNote", 71.85);
    tl.to(cells[11], { scale: 1, autoAlpha: 1, duration: 0.55, ease: "back.out(2.6)" }, 72.7);
    countTo(72.7, 11, 12, 0.3);
    tl.to(countEl, { scale: 1.3, duration: 0.16, transformOrigin: "0% 80%" }, 72.7);
    tl.to(countEl, { scale: 1, duration: 0.4, ease: SPRING }, 72.86);

    // 6. How it is built
    phoneOut(75.4);
    doodlesOut(75.4);
    hide("#bgWarm", 75.6, 0.5);
    const tech = html(`<div class="card"><div class="tech-title big-line"><span class="line"><span>How it's built</span><i class="cap-mark"></i></span></div>
      <div class="tech-grid">
        <div class="tech"><b>Unity 6 + UI Toolkit</b><i>The iPhone app</i></div>
        <div class="tech"><b>AR Foundation + ARKit</b><i>Surface tracking and saved placements</i></div>
        <div class="tech"><b>MapKit</b><i>Nearby pins and spot confirmation</i></div>
        <div class="tech"><b>Firebase</b><i>Sign-in, stickers and collections</i></div>
        <div class="tech"><b>Node.js on Cloud Run</b><i>Publishing, discovery and private notes</i></div>
        <div class="tech"><b>ERC-721 on Sepolia</b><i>Optional souvenir, switched off for now</i></div>
      </div>
      <div class="tech-note">Collecting works without a blockchain transaction.</div></div>`);
    cards.appendChild(tech);
    gsap.set(tech, { autoAlpha: 0 });
    wipeSetup(tech);
    gsap.set(tech.querySelectorAll(".tech"), { autoAlpha: 0, y: 30, rotation: -1.5 });
    gsap.set(tech.querySelector(".tech-note"), { autoAlpha: 0, y: 12 });
    tl.set(tech, { autoAlpha: 1 }, 76.0);
    wipeIn(tech, 76.0);
    tech.querySelectorAll(".tech").forEach((el, i) => tl.to(el, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.5, ease: "back.out(1.6)" }, 76.7 + i * 0.16));
    tl.to(tech.querySelector(".tech-note"), { autoAlpha: 1, y: 0, duration: 0.4 }, 78.1);
    tl.to(tech, { autoAlpha: 0, y: -30, duration: 0.35, ease: "power1.in" }, 82.6);

    endCard("Built at ETHGlobal Tokyo 2026 · github.com/2manslkh/tagtag").in(83.0);
    $("#stage").appendChild(html(`<div class="footnote" id="footnote">Illustrated walkthrough. Screens and camera view are recreated for this video.</div>`));
    gsap.set("#footnote", { autoAlpha: 0 });
    show("#footnote", 5.2, 0.5);
    hide("#footnote", 75.4, 0.3);
    return 88.5;
  }

  // ================================================================ MARKETING
  function buildMarketing() {
    // Intro: stickers land on paper, then the name is written in.
    const rx = PORTRAIT ? 330 : 620;
    const ry = PORTRAIT ? 560 : 300;
    const spots0 = PORTRAIT
      ? [[1, -0.92, -0.98, -12], [5, 0.02, -1.14, 6], [3, 0.94, -0.94, 14], [6, 0.66, -0.6, -8], [2, 0.92, 0.7, 10], [8, 0.1, 1.14, -5], [12, -0.94, 0.98, 9], [11, -0.56, 0.6, -14]]
      : [[1, -1, -0.82, -12], [5, 0.05, -1.05, 6], [3, 1, -0.78, 14], [6, 1.12, 0.12, -8], [2, 0.92, 0.9, 10], [8, -0.04, 1.08, -5], [12, -0.98, 0.86, 9], [11, -1.14, 0.06, -14]];
    spots0.forEach(([n, fx_, fy, rot], i) => {
      const size = PORTRAIT ? 250 : 230;
      const el = html(`<div class="float-sticker" style="width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px"><img src="${pose(n)}"></div>`);
      const x = W / 2 + fx_ * rx;
      const y = H / 2 + fy * ry;
      gsap.set(el, { x, y, scale: 1.7, autoAlpha: 0, rotation: rot + 20 });
      $("#peeks").appendChild(el);
      tl.to(el, { scale: 1, autoAlpha: 1, rotation: rot, duration: 0.3, ease: "power3.in" }, 0.15 + i * 0.11);
      tl.to(el, { scale: 1.06, duration: 0.09, ease: "power1.out" }, 0.45 + i * 0.11);
      tl.to(el, { scale: 1, duration: 0.3, ease: "power2.out" }, 0.54 + i * 0.11);
      tl.to(el, { y: y - 10, rotation: rot + 3, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 1.3 + i * 0.05);
      tl.to(el, { x: W / 2 + fx_ * rx * 3.4, y: H / 2 + fy * ry * 3.4, rotation: rot + 50, duration: 0.55, ease: "power2.in" }, 3.25 + i * 0.03);
      tl.set(el, { autoAlpha: 0 }, 3.85 + i * 0.03);
    });
    const logo = html(`<div class="card"><div class="logo-word big-line" style="font-size:${PORTRAIT ? 250 : 270}px"><span class="line"><span>tagtag</span><i class="cap-mark"></i></span></div>
      <div class="tagline" style="margin-top:70px">Little discoveries worth keeping.</div></div>`);
    cards.appendChild(logo);
    wipeSetup(logo);
    gsap.set(logo.querySelector(".tagline"), { autoAlpha: 0, y: 16 });
    wipeIn(logo, 1.05);
    tl.to(logo.querySelector(".tagline"), { autoAlpha: 1, y: 0, duration: 0.4 }, 1.95);
    tl.to(logo, { autoAlpha: 0, scale: 1.08, duration: 0.35, ease: "power1.in" }, 3.3);

    // Every place has a little story.
    const story = html(`<div class="card"><div class="big-line"><span class="line"><span>Every place has</span></span><span class="line"><span>a little story.</span><i class="cap-mark"></i></span></div></div>`);
    cards.appendChild(story);
    gsap.set(story, { autoAlpha: 0 });
    wipeSetup(story);
    const mapSvg = $("#bgMap svg");
    const cover = Math.max(W / 780, H / 1528) * 1.12;
    gsap.set(mapSvg, { width: 780, height: 1528, xPercent: -50, yPercent: -50, scale: cover });
    show("#bgMap", 3.55, 0.6);
    tl.to(mapSvg, { scale: cover * 1.1, duration: 5.4, ease: "none" }, 3.55);
    tl.set(story, { autoAlpha: 1 }, 3.9);
    wipeIn(story, 3.9);
    const spots = PORTRAIT
      ? [[0.2, 0.2, 3], [0.8, 0.16, 6], [0.14, 0.72, 2], [0.84, 0.68, 1], [0.5, 0.86, 12], [0.56, 0.3, 9]]
      : [[0.12, 0.3, 3], [0.86, 0.26, 6], [0.2, 0.82, 2], [0.8, 0.8, 1], [0.5, 0.9, 12], [0.52, 0.2, 9]];
    spots.forEach(([fx_, fy, n], i) => {
      const el = html(`<div class="map-pin"><img src="${pose(n)}"></div>`);
      const size = PORTRAIT ? 190 : 170;
      el.style.width = el.style.height = `${size}px`;
      el.style.margin = `${-size * 0.86}px 0 0 ${-size / 2}px`;
      gsap.set(el, { x: W * fx_, y: H * fy - 120, scale: 0, autoAlpha: 0, transformOrigin: "50% 86%", rotation: (i % 2 ? 1 : -1) * 6 });
      $("#peeks").appendChild(el);
      tl.to(el, { y: H * fy, scale: 1, autoAlpha: 1, duration: 0.55, ease: "back.out(2)" }, 4.5 + i * 0.22);
      tl.to(el, { scale: 0, autoAlpha: 0, duration: 0.28, ease: "power2.in" }, 7.5 + i * 0.03);
    });
    tl.to(story, { autoAlpha: 0, y: -30, duration: 0.3, ease: "power1.in" }, 7.55);
    hide("#bgMap", 7.6, 0.5);
    show("#bgWarm", 7.6, 0.5);

    // Find your places.
    phoneIn(7.85);
    doodlesIn(8.6);
    cap({ title: ["Find your", "places."], sub: "Little discoveries. Right around you." }, 8.2, 13.9);
    exploreIn(7.85, { mine: false });
    const pMap = peek(`${A}/Navigation/explore.png`, -232, 318, 190, -8);
    pMap.in(9.0);
    openTeaser(10.7);
    tapFind(13.25);
    pMap.out(13.7);

    // Find a sticker. Uncover a story.
    cap({ title: ["Find a sticker.", "Uncover a story."], sub: "A small discovery. A personal connection." }, 14.2, 20.6);
    phoneNudge(13.6);
    findSticker(13.6, { panAt: 14.5, panFor: 2.3, tapAt: 17.5 });
    celebrate(17.85, "found");
    const pStar = peek(`${A}/Navigation/stick.png`, 236, 250, 180, 9);
    pStar.in(18.3);
    pStar.out(20.4);

    // Collect your moments.
    cap({ title: ["Collect your", "moments."], sub: "Your places, kept in a sticker book." }, 20.9, 26.4);
    phoneNudge(20.5);
    homeIn(20.5);
    hide("#sCele", 20.5, 0.25);
    bookFill(21.1, 0, 20, 0.085);
    countTo(21.1, 0, 20, 1.9);
    const pBook = peek(`${A}/Navigation/stick-book.png`, 238, 300, 190, 8);
    pBook.in(21.6);
    pBook.out(26.2);
    tapNav(25.9, "#navStick");

    // Leave a little discovery.
    cap({ title: ["Leave a little", "discovery."], sub: "A place you love. A note worth finding." }, 26.7, 33.0);
    phoneNudge(26.25);
    camOpen(26.25, { scene: "#sceneA", title: "Place Sticker", main: "Surface found. Tap it to place Taggi.", pan: PAN_A, prep: false });
    hide("#sHome", 26.6, 0.1);
    tl.set("#camThumb", { autoAlpha: 1 }, 26.3);
    tl.set("#ring", { autoAlpha: 1 }, 26.3);
    tl.to("#plane", { autoAlpha: 1, scale: 1, duration: 0.6, ease: "power3.out" }, 26.7);
    stickLive(26.3);
    setStage(26.7, "Place sticker", 1 / 3);
    placeSticker(27.8, 630, 464);
    pinchSticker(28.6, 0.8);
    twistSticker(29.9, 0.8);
    setStage(31.1, "Scan ready", 1);
    tl.to("#plane", { autoAlpha: 0, duration: 0.3 }, 31.1);
    const pPencil = peek(`${A}/Creation/imagine.png`, -236, 290, 190, -9);
    pPencil.in(27.2);
    pPencil.out(32.8);
    celebrate(31.75, "placed");

    // End card
    phoneOut(33.1);
    doodlesOut(33.1);
    hide("#bgWarm", 33.3, 0.5);
    endCard("Little discoveries worth keeping.").in(33.6);
    return 39.5;
  }

  // ---------------------------------------------------------------- boot
  const duration = VIDEO === "demo" ? buildDemo() : buildMarketing();
  window.__meta = { video: VIDEO, width: W, height: H, duration };
  window.__seek = (t) => {
    tl.time(Math.min(t, duration), false);
  };

  const preload = Array.from({ length: LOGIN_FRAMES }, (_, i) => {
    const img = new Image();
    img.src = `/docs/video/.cache/login/f_${String(i + 1).padStart(3, "0")}.jpg`;
    loginFrames.push(img);
    return img.decode().catch(() => {});
  });
  const images = $$("img").map((img) => (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = r; })));
  window.__appReady = Promise.all([...preload, ...images]).then(() => {
    drawLogin(0);
    window.__seek(0);
    if (params.has("play")) {
      const start = performance.now() - Number(params.get("play") || 0) * 1000;
      const step = (now) => { window.__seek(((now - start) / 1000) % duration); requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
  });
})();
