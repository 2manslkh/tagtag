// Illustrations drawn for the videos: the two camera scenes, the street map and the ink star.
// The camera scenes are drawings on purpose, so nothing here passes for real AR footage.
(() => {
  const INK = "#3a3936";
  const ink = (w = 1.8) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  function starPoints(cx, cy, outer, inner) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (-90 + i * 36) * (Math.PI / 180);
      pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
    }
    return pts.join(" ");
  }

  const star = () =>
    `<svg viewBox="0 0 24 24"><polygon points="${starPoints(12, 12.6, 10.4, 4.7)}" fill="#ffe15a" stroke="#20201e" stroke-width="1.7" stroke-linejoin="round"/></svg>`;

  const sky = `
    <rect width="900" height="844" fill="#e3edf0"/>
    <g fill="#ffffff" opacity="0.9">
      <ellipse cx="96" cy="128" rx="62" ry="19"/><ellipse cx="132" cy="110" rx="40" ry="20"/>
      <ellipse cx="262" cy="214" rx="48" ry="14"/><ellipse cx="236" cy="204" rx="26" ry="13"/>
    </g>`;

  const pavement = `
    <rect x="-10" y="738" width="920" height="116" fill="#e2ddd0" ${ink(1.6)}/>
    <path d="M0 774H900M0 812H900M118 738l-30 106M332 738l-12 106M545 738l6 106M752 738l24 106" stroke="#cbc5b6" stroke-width="1.5" fill="none"/>`;

  const lamp = (x) => `
    <g ${ink(1.6)}>
      <rect x="${x - 4}" y="412" width="8" height="330" rx="3" fill="#5d5b55"/>
      <path d="M${x} 414q0-26 26-26" fill="none" stroke-width="5"/>
      <path d="M${x + 16} 388h24l-5 30h-14z" fill="#ffeaa3"/>
      <rect x="${x - 10}" y="726" width="20" height="14" rx="3" fill="#5d5b55"/>
    </g>`;

  const tree = (x, y, s = 1) => `
    <g transform="translate(${x} ${y}) scale(${s})" ${ink(1.6)}>
      <rect x="-7" y="96" width="14" height="150" fill="#b79a78"/>
      <path d="M0-40c52 0 84 40 72 82 22 32-10 84-52 72-22 22-72 10-72-32-42-20-32-82 10-92 6-20 22-30 42-30z" fill="#b6d0aa"/>
      <path d="M-18 30q14 12 30 2M10 70q16 6 26-8" fill="none" stroke-width="1.3" opacity="0.5"/>
    </g>`;

  const houses = `
    <g ${ink(1.5)}>
      <path d="M-12 562V332h142v230z" fill="#ece5d6"/>
      <path d="M-22 336l82-56 82 56z" fill="#dba592"/>
      <rect x="20" y="372" width="30" height="42" fill="#cfe0e6"/><rect x="74" y="372" width="30" height="42" fill="#cfe0e6"/>
      <rect x="20" y="452" width="30" height="42" fill="#cfe0e6"/><rect x="74" y="452" width="30" height="42" fill="#cfe0e6"/>
      <path d="M130 562V384h118v178z" fill="#f1ebdd"/>
      <rect x="122" y="368" width="134" height="18" fill="#c9c2b2"/>
      <rect x="150" y="412" width="28" height="40" fill="#cfe0e6"/><rect x="200" y="412" width="28" height="40" fill="#cfe0e6"/>
      <rect x="150" y="484" width="28" height="40" fill="#cfe0e6"/><rect x="200" y="484" width="28" height="40" fill="#cfe0e6"/>
    </g>`;

  // Scene A: a bakery wall with a blue door. The creator leaves a sticker here.
  function bakery() {
    const bricks = [
      [372, 120], [470, 180], [590, 96], [820, 150], [380, 560], [700, 600], [560, 230], [860, 590], [450, 520], [610, 610],
    ]
      .map(([x, y]) => `<path d="M${x} ${y}h34M${x + 14} ${y + 12}h30"/>`)
      .join("");
    const stripes = [0, 1, 2, 3, 4, 5]
      .map((i) => `<path d="M${700 + i * 29} 250h29l4 52h-29z" fill="${i % 2 ? "#fffdf6" : "#ffe15a"}"/>`)
      .join("");
    return `<svg viewBox="0 0 900 844" xmlns="http://www.w3.org/2000/svg">
      ${sky}
      ${houses}
      <rect x="-10" y="558" width="350" height="184" fill="#dbe6cf" ${ink(1.5)}/>
      <path d="M52 742L150 558h62l52 184z" fill="#ece7db" ${ink(1.5)}/>
      ${tree(292, 330, 0.95)}
      ${lamp(214)}
      ${pavement}
      <g ${ink()}>
        <rect x="330" y="-10" width="590" height="750" fill="#f4eddd"/>
        <rect x="330" y="644" width="590" height="96" fill="#d9d1c0"/>
      </g>
      <g stroke="#dfd4bd" stroke-width="2" stroke-linecap="round" fill="none">${bricks}</g>
      <!-- window with a cat on the sill -->
      <g ${ink()}>
        <rect x="392" y="286" width="116" height="164" rx="4" fill="#cfe0e6"/>
        <path d="M450 286v164M392 364h116" fill="none" stroke-width="1.5"/>
        <path d="M392 286q29 30 58 0q29 30 58 0" fill="#fff7e0" stroke-width="1.4"/>
        <rect x="382" y="450" width="136" height="14" rx="3" fill="#e7dcc5"/>
        <path d="M444 449c-4-22 10-36 28-36s30 14 26 36z" fill="#f2b877"/>
        <circle cx="452" cy="412" r="14" fill="#f2b877"/>
        <path d="M441 404l-2-14 11 8zM462 402l5-13 5 14z" fill="#f2b877"/>
        <path d="M496 446q16-4 12-22" fill="none" stroke-width="5" stroke="#f2b877"/>
        <path d="M496 446q16-4 12-22" fill="none" stroke-width="1.6"/>
        <path d="M447 412h.5M457 412h.5" stroke-width="2.6"/>
      </g>
      <!-- hanging shop sign -->
      <g ${ink(1.6)}>
        <path d="M604 196h64M648 196v20" fill="none" stroke-width="3"/>
        <circle cx="648" cy="246" r="30" fill="#fffaf0"/>
        <path d="M632 252q16-26 32 0q-16-10-32 0z" fill="#e8b979"/>
        <path d="M642 246l3 6M648 243v8M654 246l-3 6" fill="none" stroke-width="1.2"/>
      </g>
      <!-- awning and blue door -->
      <g ${ink(1.6)}>${stripes}</g>
      <g ${ink()}>
        <path d="M700 302q14 14 29 0q14 14 29 0q14 14 29 0q14 14 29 0q14 14 29 0q14 14 29 0" fill="none"/>
        <rect x="718" y="328" width="138" height="412" rx="4" fill="#7ea6c9"/>
        <rect x="736" y="350" width="102" height="118" rx="3" fill="#d6e6ee"/>
        <path d="M787 350v118" fill="none" stroke-width="1.4"/>
        <rect x="736" y="492" width="102" height="100" rx="3" fill="#6f98bc"/>
        <rect x="736" y="612" width="102" height="100" rx="3" fill="#6f98bc"/>
        <circle cx="834" cy="548" r="6" fill="#ffe15a"/>
        <rect x="708" y="734" width="158" height="12" rx="3" fill="#cbc3b1"/>
      </g>
      <!-- potted plant -->
      <g ${ink(1.6)}>
        <path d="M566 738l-8-44h52l-8 44z" fill="#d98a66"/>
        <path d="M584 694c-22-18-26-44-12-62 10 16 16 34 12 62zM586 694c2-30 18-50 40-52-2 22-16 42-40 52zM582 694c-26-6-40-22-42-44 20 2 36 18 42 44z" fill="#9fc493"/>
      </g>
    </svg>`;
  }

  // Scene B: a garden wall beside a little red bridge. The finder discovers a sticker here.
  function bridge() {
    const blocks = [];
    for (let row = 0; row < 9; row++) {
      const y = 150 + row * 66;
      blocks.push(`M420 ${y}H910`);
      for (let x = 452 + (row % 2) * 58; x < 900; x += 116) blocks.push(`M${x} ${y}v66`);
    }
    const posts = [96, 136, 176, 218, 258, 298]
      .map((x) => {
        const u = (x - 66) / 262;
        const arch = (base) => base - 4 * 84 * u * (1 - u) * 0.5;
        return `<path d="M${x} ${arch(552).toFixed(1)}V${arch(574).toFixed(1)}"/>`;
      })
      .join("");
    return `<svg viewBox="0 0 900 844" xmlns="http://www.w3.org/2000/svg">
      ${sky}
      <g ${ink(1.5)}>
        <path d="M-10 474c40-70 90-70 120-20 30-60 90-60 120-6 34-52 96-50 126 0 20-30 50-30 74 26H-10z" fill="#bcd4b1"/>
        <path d="M300 474V372h96v102z" fill="#efe8d9"/><path d="M292 376l56-40 56 40z" fill="#dba592"/>
        <rect x="318" y="398" width="24" height="34" fill="#cfe0e6"/><rect x="356" y="398" width="24" height="34" fill="#cfe0e6"/>
      </g>
      <g ${ink(1.5)}>
        <path d="M-10 472h170L-20 742z" fill="#d6e4c9"/>
        <path d="M246 472h184v270h-34z" fill="#d6e4c9"/>
        <path d="M150 472h100l152 270H-22z" fill="#b6d9e6"/>
      </g>
      <path d="M150 640h60M236 688h70M96 700h44M196 520h36M176 590h30" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.85"/>
      <!-- the little red bridge -->
      <g ${ink(1.7)}>
        <path d="M60 578Q197 494 334 578V596Q197 512 60 596Z" fill="#d5573f"/>
        <g stroke="#b9432e" stroke-width="5" fill="none">${posts}
          <path d="M60 556Q197 472 334 556"/>
        </g>
        <path d="M60 556Q197 472 334 556" fill="none" stroke-width="1.4" transform="translate(0 -3)"/>
        <rect x="50" y="540" width="14" height="60" rx="3" fill="#b9432e"/><rect x="330" y="540" width="14" height="60" rx="3" fill="#b9432e"/>
      </g>
      ${lamp(388)}
      ${pavement}
      <!-- garden wall -->
      <g ${ink()}>
        <path d="M420 150H920V742H420z" fill="#ebe6da"/>
        <path d="M408 126h520v26H408z" fill="#c9c2b2"/>
      </g>
      <path d="${blocks.join("")}" stroke="#d6cfbf" stroke-width="1.6" fill="none"/>
      <g ${ink(1.5)}>
        <path d="M560 128c-10-70 40-116 100-104 30-40 110-30 122 26 46-6 84 30 76 78z" fill="#b6d0aa"/>
        <path d="M800 150c-6 40 8 70-6 104 20-10 30-40 26-66 16 30 6 80 22 104 14-40 18-96 6-142z" fill="#9fc493"/>
      </g>
      <!-- noticeboard -->
      <g ${ink(1.6)}>
        <rect x="650" y="322" width="150" height="118" rx="5" fill="#c9a87f"/>
        <rect x="664" y="338" width="50" height="62" fill="#fffdf6" transform="rotate(-3 689 369)"/>
        <rect x="730" y="344" width="52" height="42" fill="#fff3bf" transform="rotate(4 756 365)"/>
        <path d="M672 352h30M672 364h34M672 376h22M738 358h34M738 370h24" stroke-width="1.2" fill="none"/>
      </g>
      <!-- bench -->
      <g ${ink(1.6)}>
        <rect x="640" y="636" width="220" height="16" rx="4" fill="#c9a87f"/>
        <rect x="646" y="584" width="208" height="14" rx="4" fill="#c9a87f"/><rect x="646" y="606" width="208" height="14" rx="4" fill="#c9a87f"/>
        <path d="M660 652v88M840 652v88M660 584v52M840 584v52" stroke-width="6" stroke="#5d5b55"/>
      </g>
    </svg>`;
  }

  // Street map in the muted colours of a native map, with invented place names.
  function map({ plain = false } = {}) {
    const road = (d, w) => `<path d="${d}" stroke="#e3ded1" stroke-width="${w + 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const roadTop = (d, w) => `<path d="${d}" stroke="#ffffff" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const major = ["M150 -20L172 620L140 1560", "M384 -20L404 520L436 1010L402 1560", "M664 -20L642 700L620 1560", "M-20 226L800 184", "M-20 446L800 474", "M-20 906L800 866", "M-20 1168L800 1196", "M-20 1392L800 1372"];
    const minor = ["M270 -20L282 440", "M520 190L530 470", "M-20 330L390 320", "M400 1050L800 1030", "M270 900L262 1560", "M530 870L540 1380", "M-20 1280L400 1290", "M150 620L400 600", "M640 600L800 610", "M-20 1040L270 1036"];
    const buildings = [
      [182, 250, 70, 56], [300, 244, 68, 60], [420, 220, 84, 80], [552, 216, 80, 90], [682, 220, 70, 70], [420, 340, 84, 86], [556, 350, 70, 90],
      [20, 350, 110, 70], [182, 350, 70, 76], [300, 350, 66, 76], [680, 500, 80, 80], [20, 930, 106, 90], [176, 930, 76, 90], [296, 930, 90, 96],
      [20, 1066, 106, 80], [176, 1066, 76, 80], [296, 1066, 90, 80], [450, 1076, 60, 76], [20, 1196, 106, 66], [176, 1196, 76, 70], [296, 1200, 86, 70],
      [20, 1310, 106, 60], [176, 1310, 76, 60], [296, 1310, 86, 60], [440, 1220, 76, 130], [660, 1220, 110, 130], [20, 20, 110, 180], [182, 30, 70, 150],
      [300, 30, 66, 150], [420, 30, 84, 140], [552, 30, 80, 140], [690, 30, 80, 130], [20, 1410, 106, 110], [176, 1410, 76, 110], [440, 1400, 160, 120], [650, 1400, 120, 120],
    ]
      .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`)
      .join("");
    const river = "M-60 548C150 560 250 640 330 700S560 760 680 800S800 850 860 850";
    return `<svg viewBox="0 0 780 1528" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="780" height="1528" fill="#f4f1e8"/>
      <path d="M28 474h106q16 0 16 16v104q0 16-16 16H28q-16 0-16-16V490q0-16 16-16z" fill="#d3e6c8"/>
      <path d="M560 892h190q18 0 18 18v106q0 18-18 18H560q-18 0-18-18V910q0-18 18-18z" fill="#d3e6c8"/>
      <path d="M180 480h190q14 0 14 14v36q0 14-14 14H180z" fill="#d3e6c8"/>
      <g fill="#ebe6d9">${buildings}</g>
      <path d="${river}" stroke="#b6d9ea" stroke-width="104" fill="none" stroke-linecap="round"/>
      <path d="${river}" stroke="#c9e4f1" stroke-width="60" fill="none" stroke-linecap="round" opacity="0.55"/>
      ${major.map((d) => road(d, 20)).join("")}${minor.map((d) => road(d, 11)).join("")}
      ${major.map((d) => roadTop(d, 20)).join("")}${minor.map((d) => roadTop(d, 11)).join("")}
      ${plain ? "" : `      <path d="M494 690L475 804" stroke="#ffffff" stroke-width="13" stroke-linecap="round"/>
      <path d="M494 690L475 804" stroke="#d5573f" stroke-width="7" stroke-linecap="round"/>
      <g font-family="Instrument Sans, sans-serif" font-size="17" fill="#8f8b7f" font-weight="600">
        <text x="40" y="556">Ginkgo park</text>
        <text x="556" y="930">Old garden</text>
        <text x="218" y="664" fill="#6f9fb8" transform="rotate(26 218 664)">River walk</text>
        <text x="186" y="1008" font-size="15">Bakery lane</text>
      </g>`}
    </svg>`;
  }

  window.Art = { star, bakery, bridge, map };
})();
