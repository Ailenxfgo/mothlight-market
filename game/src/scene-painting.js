// Painted scene for Mothlight Market: night market, characters, hotspots,
// dialogue box and inventory strip, all drawn on one canvas.

import { ITEM_NAMES, DIAL_SYMBOLS, currentObjective } from './story-state.js';

export const HOTSPOTS = [
  { id: 'mira', label: 'Mira', verb: 'Talk to Mira', x: 292, y: 252, w: 150, h: 196, walkX: 368, tagX: 367, tagY: 238 },
  { id: 'cat', label: 'Biscuit the cat', verb: 'Look at Biscuit', x: 540, y: 100, w: 126, h: 84, walkX: 592, tagX: 603, tagY: 92 },
  { id: 'stove', label: 'Stove & kettle', verb: 'Use the stove', x: 104, y: 372, w: 150, h: 96, walkX: 190, tagX: 179, tagY: 360 },
  { id: 'drawer', label: 'Spice drawer', verb: 'Open the spice drawer', x: 462, y: 438, w: 168, h: 72, walkX: 545, tagX: 546, tagY: 428 },
  { id: 'chart', label: 'Star chart', verb: 'Read the star chart', x: 662, y: 244, w: 112, h: 150, walkX: 716, tagX: 718, tagY: 232 },
  { id: 'bell', label: 'Ferry bell', verb: 'Ring the ferry bell', x: 800, y: 330, w: 96, h: 150, walkX: 846, tagX: 848, tagY: 318 },
  { id: 'clock', label: 'Moon-clock', verb: 'Examine the moon-clock', x: 942, y: 98, w: 228, h: 244, walkX: 1010, tagX: 1056, tagY: 86 },
];

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rounded(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function label(ctx, text, x, y, size = 16, color = '#fff7e0', align = 'center') {
  ctx.font = `700 ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function paintSky(ctx, state, time) {
  const dawn = state.flags.ended;
  const sky = ctx.createLinearGradient(0, 0, 0, 548);
  if (dawn) {
    sky.addColorStop(0, '#35507e');
    sky.addColorStop(0.55, '#c96f5a');
    sky.addColorStop(1, '#f2b879');
  } else {
    sky.addColorStop(0, '#10173d');
    sky.addColorStop(0.55, '#1d2a5e');
    sky.addColorStop(1, '#33506e');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 548);
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % 1280;
    const y = (i * 67) % 300;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time / 900 + i));
    ctx.globalAlpha = dawn ? twinkle * 0.25 : twinkle;
    circle(ctx, x, y, i % 7 === 0 ? 2.2 : 1.3, '#ffeec2');
  }
  ctx.globalAlpha = 1;
  // The moon, half hidden behind the clock tower.
  circle(ctx, 1188, 82, 46, '#f7e8bd');
  circle(ctx, 1170, 70, 40, dawn ? '#46608c' : '#141c47');
  // Distant rooftops.
  ctx.fillStyle = dawn ? '#4a3a55' : '#18204a';
  const roofs = [[0, 330, 150], [130, 300, 170], [650, 320, 180], [800, 285, 150], [1120, 330, 180]];
  for (const [x, y, w] of roofs) {
    ctx.beginPath();
    ctx.moveTo(x, 548);
    ctx.lineTo(x, y + 50);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w, y + 50);
    ctx.lineTo(x + w, 548);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 16; i++) ctx.fillRect(40 + (i * 79) % 1200, 380 + (i * 37) % 90, 10, 14);
}

function paintLanterns(ctx, time) {
  const strings = [
    { y: 58, sag: 46, colors: ['#ff9d5c', '#ffd166', '#ef6f8b', '#7bd8c3', '#ffd166', '#ff9d5c'] },
    { y: 118, sag: 34, colors: ['#7bd8c3', '#ef6f8b', '#ffd166', '#ff9d5c', '#7bd8c3'] },
  ];
  for (const [row, s] of strings.entries()) {
    ctx.strokeStyle = 'rgba(20,16,40,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, s.y);
    ctx.quadraticCurveTo(640, s.y + s.sag * 2, 1290, s.y - 8);
    ctx.stroke();
    s.colors.forEach((color, i) => {
      const t = (i + 0.7) / (s.colors.length + 0.4);
      const x = t * 1280;
      const y = s.y + Math.sin(t * Math.PI) * s.sag + Math.sin(time / 700 + i + row) * 2;
      const glow = ctx.createRadialGradient(x, y + 16, 2, x, y + 16, 42);
      glow.addColorStop(0, color + 'cc');
      glow.addColorStop(1, color + '00');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 44, y - 28, 88, 88);
      ctx.strokeStyle = '#241a33';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 8);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y + 24, 17, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,40,30,0.45)';
      ctx.beginPath();
      ctx.ellipse(x, y + 24, 8, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
  }
}

function paintStall(ctx, state, time) {
  // Posts and striped awning.
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(96, 210, 16, 300);
  ctx.fillRect(624, 210, 16, 300);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#f2d8a7' : '#c94f5e';
    ctx.beginPath();
    const x = 66 + i * 68;
    ctx.moveTo(x, 226);
    ctx.lineTo(x + 34, 158);
    ctx.lineTo(x + 102, 158);
    ctx.lineTo(x + 68, 226);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#a83a4a';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(100 + i * 68, 228, 34, 0, Math.PI);
    ctx.fill();
  }
  // Shelves of jars behind Mira.
  ctx.fillStyle = '#4a2e22';
  ctx.fillRect(120, 330, 500, 12);
  const jarColors = ['#7bd8c3', '#ffd166', '#ef6f8b', '#9db4ff', '#ffb26b', '#b8e986'];
  jarColors.forEach((color, i) => {
    const x = 140 + i * 78;
    if (x > 260 && x < 470) return; // keep Mira clear
    rounded(ctx, x, 282, 44, 50, 10, color);
    rounded(ctx, x + 6, 272, 32, 14, 5, '#6b4630');
    circle(ctx, x + 15, 300, 6, 'rgba(255,255,255,0.55)');
  });
  // Counter.
  const wood = ctx.createLinearGradient(0, 438, 0, 548);
  wood.addColorStop(0, '#8a5a36');
  wood.addColorStop(1, '#5f3b24');
  ctx.fillStyle = wood;
  ctx.fillRect(70, 438, 600, 110);
  ctx.fillStyle = '#a87448';
  ctx.fillRect(58, 424, 624, 22);
  ctx.strokeStyle = 'rgba(60,32,18,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(90 + i * 86, 452);
    ctx.lineTo(90 + i * 86, 542);
    ctx.stroke();
  }
  // The spice drawer, front and centre.
  rounded(ctx, 462, 452, 168, 66, 8, state.flags.drawerOpen ? '#3d2718' : '#7a4a2c');
  ctx.strokeStyle = '#e8b877';
  ctx.lineWidth = 3;
  ctx.strokeRect(474, 462, 144, 46);
  circle(ctx, 546, 485, 9, '#ffd166');
  if (state.flags.drawerOpen) {
    label(ctx, 'moonpetal · matches', 546, 485, 15, '#ffe9b8');
  }
  paintStove(ctx, state, time);
}

function paintStove(ctx, state, time) {
  rounded(ctx, 118, 398, 116, 30, 8, '#37404f');
  ctx.fillStyle = '#232a36';
  ctx.fillRect(132, 424, 14, 18);
  ctx.fillRect(204, 424, 14, 18);
  if (state.flags.stoveLit) {
    for (let i = 0; i < 5; i++) {
      const flicker = Math.sin(time / 90 + i * 1.7) * 4;
      ctx.fillStyle = i % 2 ? '#ffb26b' : '#ff7b54';
      ctx.beginPath();
      ctx.ellipse(140 + i * 18, 398 - flicker, 8, 16 + flicker, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Brass kettle with a curl of steam.
  ctx.fillStyle = '#c98f3d';
  ctx.beginPath();
  ctx.ellipse(176, 372, 42, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(212, 362);
  ctx.lineTo(244, 338);
  ctx.lineTo(252, 350);
  ctx.lineTo(220, 380);
  ctx.fill();
  ctx.strokeStyle = '#8a5a24';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(176, 356, 30, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  circle(ctx, 176, 340, 8, '#8a5a24');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  const sway = Math.sin(time / 600) * 6;
  ctx.moveTo(246, 332);
  ctx.bezierCurveTo(232 + sway, 308, 262 - sway, 292, 248 + sway, 266);
  ctx.stroke();
}

function paintMira(ctx, state, time) {
  const bob = Math.sin(time / 800) * 2;
  // Shawl and dress behind the counter.
  ctx.fillStyle = '#5e4b9e';
  ctx.beginPath();
  ctx.moveTo(306, 448);
  ctx.quadraticCurveTo(320, 348 + bob, 367, 340 + bob);
  ctx.quadraticCurveTo(414, 348 + bob, 428, 448);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ef6f8b';
  ctx.beginPath();
  ctx.moveTo(322, 372 + bob);
  ctx.quadraticCurveTo(367, 404 + bob, 412, 372 + bob);
  ctx.quadraticCurveTo(400, 448, 367, 448);
  ctx.quadraticCurveTo(334, 448, 322, 372 + bob);
  ctx.fill();
  // Arms: folded while cold, raised in delight once warmed.
  ctx.strokeStyle = '#8a5a44';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (state.flags.miraWarmed) {
    ctx.moveTo(326, 386 + bob);
    ctx.lineTo(282, 330 + bob);
    ctx.moveTo(408, 386 + bob);
    ctx.lineTo(452, 330 + bob);
  } else {
    ctx.moveTo(326, 392 + bob);
    ctx.lineTo(392, 424 + bob);
    ctx.moveTo(408, 392 + bob);
    ctx.lineTo(342, 424 + bob);
  }
  ctx.stroke();
  // Head, silver bun and spectacles.
  circle(ctx, 367, 306 + bob, 40, '#a9714f');
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(367, 292 + bob, 42, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  circle(ctx, 367, 256 + bob, 19, '#e8e4da');
  circle(ctx, 367, 256 + bob, 8, '#ffd166');
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 3;
  circle(ctx, 351, 308 + bob, 13, 'rgba(255,255,255,0.14)');
  ctx.stroke();
  circle(ctx, 383, 308 + bob, 13, 'rgba(255,255,255,0.14)');
  ctx.stroke();
  circle(ctx, 351, 308 + bob, 3.4, '#241a20');
  circle(ctx, 383, 308 + bob, 3.4, '#241a20');
  ctx.strokeStyle = '#6e3b2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (state.flags.miraWarmed) ctx.arc(367, 326 + bob, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(367, 340 + bob, 10, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  circle(ctx, 332, 326 + bob, 7, 'rgba(239,111,139,0.55)');
  circle(ctx, 402, 326 + bob, 7, 'rgba(239,111,139,0.55)');
}

function paintCat(ctx, state, time) {
  const x = 600;
  const y = 138 + Math.sin(time / 500) * 1.5;
  ctx.strokeStyle = '#2e2a3a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 12);
  ctx.quadraticCurveTo(x + 76, y - 18, x + 62, y - 44 + Math.sin(time / 300) * 5);
  ctx.stroke();
  ctx.fillStyle = '#3a3550';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 46, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x - 38, y - 8, 24, '#3a3550');
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 22);
  ctx.lineTo(x - 52, y - 46);
  ctx.lineTo(x - 38, y - 28);
  ctx.moveTo(x - 30, y - 30);
  ctx.lineTo(x - 18, y - 48);
  ctx.lineTo(x - 12, y - 24);
  ctx.fill();
  circle(ctx, x - 46, y - 10, 4, '#ffd166');
  circle(ctx, x - 30, y - 10, 4, '#ffd166');
  circle(ctx, x - 38, y + 1, 3, '#ef6f8b');
  if (!state.flags.catDroppedKey) {
    // The brass key Biscuit is batting between her paws.
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 5;
    circle(ctx, x - 8, y + 30, 9, 'rgba(0,0,0,0)');
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 30);
    ctx.lineTo(x + 26, y + 30);
    ctx.moveTo(x + 20, y + 30);
    ctx.lineTo(x + 20, y + 40);
    ctx.stroke();
  }
}

function paintChartAndBell(ctx, state, time) {
  // Star chart pinned to a board.
  rounded(ctx, 662, 244, 112, 150, 8, '#6b4630');
  rounded(ctx, 672, 254, 92, 130, 5, '#f2e3bb');
  label(ctx, 'third chime', 718, 272, 15, '#5a3a28');
  paintSymbol(ctx, 'Moth', 718, 304, 17, '#7a4a9e');
  paintSymbol(ctx, 'Star', 718, 338, 15, '#c98f3d');
  paintSymbol(ctx, 'River', 718, 368, 16, '#3d7ea6');
  // Ferry bell on its post, rope swaying.
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(840, 352, 14, 196);
  ctx.fillRect(796, 340, 104, 14);
  const sway = Math.sin(time / 700) * (state.flags.ferryCalled ? 0.16 : 0.04);
  ctx.save();
  ctx.translate(848, 354);
  ctx.rotate(sway);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-30, 58);
  ctx.quadraticCurveTo(-26, 8, 0, 0);
  ctx.quadraticCurveTo(26, 8, 30, 58);
  ctx.closePath();
  ctx.fill();
  rounded(ctx, -36, 56, 72, 12, 6, '#b97f2c');
  circle(ctx, 0, 76, 9, '#8a5a24');
  ctx.strokeStyle = '#e8d8ae';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 82);
  ctx.lineTo(4, 150);
  ctx.stroke();
  ctx.restore();
}

export function paintSymbol(ctx, symbol, x, y, size, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size / 7);
  if (symbol === 'Moon') {
    ctx.beginPath();
    ctx.arc(x, y, size, Math.PI * 0.42, Math.PI * 1.58);
    ctx.quadraticCurveTo(x - size * 0.25, y, x + size * 0.66, y + size * 0.75);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'Star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? size * 0.45 : size;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'Moth') {
    ctx.beginPath();
    ctx.ellipse(x - size * 0.62, y - size * 0.25, size * 0.62, size * 0.4, -0.6, 0, Math.PI * 2);
    ctx.ellipse(x + size * 0.62, y - size * 0.25, size * 0.62, size * 0.4, 0.6, 0, Math.PI * 2);
    ctx.ellipse(x - size * 0.5, y + size * 0.42, size * 0.5, size * 0.32, 0.5, 0, Math.PI * 2);
    ctx.ellipse(x + size * 0.5, y + size * 0.42, size * 0.5, size * 0.32, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.22, size * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.lineCap = 'round';
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const px = x - size + (i / 20) * size * 2;
        const py = y + row * size * 0.55 + Math.sin(i / 3.2) * size * 0.18;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
}

function paintClockTower(ctx, state, time) {
  ctx.fillStyle = '#3d3358';
  ctx.beginPath();
  ctx.moveTo(946, 548);
  ctx.lineTo(966, 300);
  ctx.lineTo(1146, 300);
  ctx.lineTo(1166, 548);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2447';
  ctx.beginPath();
  ctx.moveTo(930, 306);
  ctx.lineTo(1056, 226);
  ctx.lineTo(1182, 306);
  ctx.closePath();
  ctx.fill();
  // Glowing clock face, the scene's focal point.
  const running = state.flags.clockRunning;
  const glow = ctx.createRadialGradient(1056, 210, 20, 1056, 210, 170);
  glow.addColorStop(0, running ? 'rgba(255,214,120,0.75)' : 'rgba(255,214,120,0.34)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(876, 30, 360, 360);
  circle(ctx, 1056, 210, 112, '#8a5a24');
  circle(ctx, 1056, 210, 100, running ? '#ffe9b8' : '#e8dcc0');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 1056 + Math.cos(a) * 84, 210 + Math.sin(a) * 84, i % 3 === 0 ? 6 : 3.5, '#7a4a2c');
  }
  const minute = running ? time / 4000 : Math.PI * 0.5;
  const hour = running ? time / 48000 : 0;
  ctx.strokeStyle = '#3a2a3a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(1056, 210);
  ctx.lineTo(1056 + Math.cos(hour - Math.PI / 2) * 52, 210 + Math.sin(hour - Math.PI / 2) * 52);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1056, 210);
  ctx.lineTo(1056 + Math.cos(minute - Math.PI / 2) * 76, 210 + Math.sin(minute - Math.PI / 2) * 76);
  ctx.stroke();
  circle(ctx, 1056, 210, 10, '#c94f5e');
  paintSymbol(ctx, 'Moth', 1056, 146, 16, '#7a4a9e');
  // Arched door and the crank socket.
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.moveTo(1012, 548);
  ctx.lineTo(1012, 452);
  ctx.quadraticCurveTo(1056, 408, 1100, 452);
  ctx.lineTo(1100, 548);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 1056, 392, 17, '#1d1730');
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.stroke();
  if (state.flags.crankFitted) {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(1056, 392);
    ctx.lineTo(1096, 392);
    ctx.lineTo(1096, 424);
    ctx.stroke();
    circle(ctx, 1096, 430, 10, '#8a5a24');
  }
}

function paintGroundAndFerry(ctx, state, time) {
  ctx.fillStyle = '#2a2444';
  ctx.fillRect(0, 500, 1280, 48);
  ctx.fillStyle = 'rgba(255,217,138,0.16)';
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.ellipse(30 + i * 50, 524 + (i % 3) * 8, 21, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.flags.ferryCalled || state.flags.ended) {
    const x = state.flags.ended ? 930 : 1150;
    const bob = Math.sin(time / 600) * 3;
    ctx.fillStyle = '#241a33';
    ctx.beginPath();
    ctx.moveTo(x - 120, 512 + bob);
    ctx.lineTo(x + 130, 512 + bob);
    ctx.lineTo(x + 92, 542 + bob);
    ctx.lineTo(x - 84, 542 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 58, 468 + bob, 104, 46);
    ctx.beginPath();
    ctx.moveTo(x - 70, 470 + bob);
    ctx.lineTo(x, 432 + bob);
    ctx.lineTo(x + 60, 470 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 44 + i * 26, 482 + bob, 14, 16);
    circle(ctx, x + 86, 452 + bob, 10, '#ffd166');
  }
}

function paintHero(ctx, view, time) {
  const x = view.heroX;
  const feet = 548;
  const step = view.walking ? Math.sin(time / 90) * 12 : 0;
  const bob = view.walking ? Math.abs(Math.sin(time / 90)) * 4 : Math.sin(time / 900) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, feet + 2, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots and legs.
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 8, feet - 58 - bob);
  ctx.lineTo(x - 12 + step, feet - 8);
  ctx.moveTo(x + 10, feet - 58 - bob);
  ctx.lineTo(x + 14 - step, feet - 8);
  ctx.stroke();
  ctx.fillStyle = '#5a3428';
  rounded(ctx, x - 26 + step, feet - 14, 30, 12, 6, '#5a3428');
  rounded(ctx, x + 2 - step, feet - 14, 30, 12, 6, '#5a3428');
  // Yellow raincoat, readable by silhouette.
  const coat = ctx.createLinearGradient(x, feet - 150, x, feet - 40);
  coat.addColorStop(0, '#ffd166');
  coat.addColorStop(1, '#e89b3c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 34, feet - 46 - bob);
  ctx.quadraticCurveTo(x - 40, feet - 128 - bob, x, feet - 138 - bob);
  ctx.quadraticCurveTo(x + 40, feet - 128 - bob, x + 34, feet - 46 - bob);
  ctx.quadraticCurveTo(x, feet - 32 - bob, x - 34, feet - 46 - bob);
  ctx.fill();
  ctx.strokeStyle = '#c47b28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, feet - 132 - bob);
  ctx.lineTo(x, feet - 44 - bob);
  ctx.stroke();
  // Arms swinging as she walks.
  ctx.strokeStyle = '#e8a83c';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(x - 30, feet - 118 - bob);
  ctx.lineTo(x - 44 - step * 0.7, feet - 66 - bob);
  ctx.moveTo(x + 30, feet - 118 - bob);
  ctx.lineTo(x + 44 + step * 0.7, feet - 66 - bob);
  ctx.stroke();
  circle(ctx, x - 45 - step * 0.7, feet - 62 - bob, 8, '#c98a5e');
  circle(ctx, x + 45 + step * 0.7, feet - 62 - bob, 8, '#c98a5e');
  // Head, dark bob hair, red scarf.
  circle(ctx, x, feet - 162 - bob, 27, '#c98a5e');
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.arc(x, feet - 170 - bob, 29, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();
  ctx.fillRect(x - 29, feet - 172 - bob, 12, 42);
  ctx.fillRect(x + 17, feet - 172 - bob, 12, 42);
  circle(ctx, x + view.facing * 9, feet - 160 - bob, 3.2, '#241a20');
  ctx.strokeStyle = '#8a4a34';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x + view.facing * 6, feet - 150 - bob, 7, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  rounded(ctx, x - 24, feet - 140 - bob, 48, 15, 7, '#c94f5e');
  ctx.fillStyle = '#a83a4a';
  ctx.beginPath();
  ctx.moveTo(x + 14, feet - 128 - bob);
  ctx.lineTo(x + 34 + Math.sin(time / 500) * 4, feet - 92 - bob);
  ctx.lineTo(x + 16, feet - 88 - bob);
  ctx.closePath();
  ctx.fill();
}

function paintHotspotTags(ctx, view, time) {
  for (const spot of HOTSPOTS) {
    const hovered = view.hoverId === spot.id;
    const pulse = 0.55 + 0.45 * Math.sin(time / 450 + spot.x);
    ctx.globalAlpha = hovered ? 1 : 0.82;
    const w = spot.label.length * 9 + 26;
    rounded(ctx, spot.tagX - w / 2, spot.tagY - 14, w, 28, 14, hovered ? '#ffd166' : 'rgba(24,20,48,0.78)');
    ctx.strokeStyle = hovered ? '#fff3cf' : `rgba(255,209,102,${pulse})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(spot.tagX - w / 2, spot.tagY - 14, w, 28, 14);
    ctx.stroke();
    label(ctx, spot.label, spot.tagX, spot.tagY + 1, 15, hovered ? '#3a2a1a' : '#ffeec2');
    ctx.globalAlpha = 1;
    if (hovered) {
      ctx.strokeStyle = 'rgba(255,209,102,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
      ctx.setLineDash([]);
    }
  }
}

function paintItemIcon(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (item === 'cup' || item === 'tea') {
    ctx.fillStyle = item === 'tea' ? '#7bd8c3' : '#c97b4a';
    ctx.beginPath();
    ctx.moveTo(-20, -14);
    ctx.lineTo(20, -14);
    ctx.lineTo(14, 18);
    ctx.lineTo(-14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = item === 'tea' ? '#3d8a7a' : '#8a4a28';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(24, 0, 11, -1.2, 1.2);
    ctx.stroke();
    if (item === 'tea') {
      circle(ctx, -6, -20, 5, 'rgba(255,255,255,0.85)');
      circle(ctx, 7, -27, 4, 'rgba(255,255,255,0.7)');
    }
  } else if (item === 'key') {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-14, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(28, 0);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 12);
    ctx.moveTo(28, 0);
    ctx.lineTo(28, 14);
    ctx.stroke();
  } else if (item === 'petal') {
    ctx.fillStyle = '#b8a6ff';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 13, Math.sin(a) * 13, 13, 8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    circle(ctx, 0, 0, 8, '#ffd166');
  } else if (item === 'matches') {
    rounded(ctx, -24, -14, 48, 30, 5, '#c94f5e');
    label(ctx, 'matches', 0, 2, 11, '#fff3cf');
    ctx.strokeStyle = '#e8c98a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, -14);
    ctx.lineTo(22, -30);
    ctx.stroke();
    circle(ctx, 23, -31, 5, '#ff7b54');
  } else if (item === 'crank') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 12);
    ctx.lineTo(8, 12);
    ctx.lineTo(8, -16);
    ctx.lineTo(26, -16);
    ctx.stroke();
    circle(ctx, -26, 12, 9, '#8a5a24');
    rounded(ctx, 18, -24, 18, 16, 7, '#8a5a24');
  }
  ctx.restore();
}

function paintDialogueAndInventory(ctx, state, view) {
  ctx.fillStyle = '#141233';
  ctx.fillRect(0, 548, 1280, 172);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, 548, 1280, 3);
  // Dialogue line with a speaker portrait.
  rounded(ctx, 24, 562, 820, 66, 16, '#221d4d');
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(24, 562, 820, 66, 16);
  ctx.stroke();
  const portrait = state.speaker === 'Mira' ? '#a9714f' : state.speaker === 'Biscuit' ? '#3a3550' : '#c98a5e';
  circle(ctx, 66, 595, 25, portrait);
  if (state.speaker === 'Mira') circle(ctx, 66, 572, 11, '#e8e4da');
  if (state.speaker === 'Biscuit') {
    circle(ctx, 58, 592, 3.5, '#ffd166');
    circle(ctx, 74, 592, 3.5, '#ffd166');
  } else {
    circle(ctx, 58, 592, 3, '#241a20');
    circle(ctx, 74, 592, 3, '#241a20');
    ctx.strokeStyle = '#6e3b2e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(66, 602, 8, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
  label(ctx, state.speaker, 104, 580, 17, '#ffd166', 'left');
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff7e0';
  wrapText(ctx, state.line, 104, 606, 716, 24, 2);
  // Objective and controls, right of the dialogue.
  rounded(ctx, 862, 562, 394, 66, 16, '#1b1742');
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = '#ffeec2';
  wrapText(ctx, currentObjective(state), 882, 584, 356, 21, 2);
  label(ctx, 'Click to walk & use · H hint · M mute', 882, 616, 13, '#9db4ff', 'left');
  // Inventory strip.
  label(ctx, 'INVENTORY', 24, 652, 14, '#9db4ff', 'left');
  for (let i = 0; i < 6; i++) {
    const x = 24 + i * 132;
    const item = state.inventory[i];
    const selected = item && state.selectedItem === item;
    rounded(ctx, x, 664, 120, 46, 12, selected ? '#4a3a6e' : '#221d4d');
    ctx.strokeStyle = selected ? '#ffd166' : 'rgba(157,180,255,0.4)';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x, 664, 120, 46, 12);
    ctx.stroke();
    if (item) {
      ctx.save();
      ctx.translate(x + 26, 687);
      ctx.scale(0.78, 0.78);
      ctx.translate(-(x + 26), -687);
      paintItemIcon(ctx, item, x + 26, 687);
      ctx.restore();
      label(ctx, ITEM_NAMES[item], x + 52, 688, 12.5, '#fff7e0', 'left');
    }
  }
  label(ctx, view.hoverLabel || 'Select an item, then click where to use it.', 1256, 688, 16, '#ffeec2', 'right');
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let drawn = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + drawn * lineHeight);
      drawn++;
      if (drawn >= maxLines) return;
      line = word;
    } else line = trial;
  }
  if (line && drawn < maxLines) ctx.fillText(line, x, y + drawn * lineHeight);
}

function paintDialPanel(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,32,0.62)';
  ctx.fillRect(0, 0, 1280, 548);
  rounded(ctx, 330, 118, 620, 330, 24, '#221d4d');
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(330, 118, 620, 330, 24);
  ctx.stroke();
  label(ctx, 'The moon-clock dials', 640, 158, 30, '#ffeec2');
  label(ctx, 'Click each dial. The star chart reads: Moth · Star · River', 640, 194, 18, '#cdd8ff');
  state.dials.forEach((dial, i) => {
    const x = 460 + i * 180;
    circle(ctx, x, 300, 72, '#f2e3bb');
    ctx.strokeStyle = '#8a5a24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, 300, 72, 0, Math.PI * 2);
    ctx.stroke();
    paintSymbol(ctx, DIAL_SYMBOLS[dial], x, 292, 34, '#5e4b9e');
    label(ctx, DIAL_SYMBOLS[dial], x, 348, 20, '#3a2a4a');
  });
  label(ctx, 'Esc closes the panel', 640, 414, 15, '#9db4ff');
}

function paintEnding(ctx, state) {
  if (!state.flags.ended) return;
  rounded(ctx, 340, 54, 600, 104, 22, 'rgba(24,20,48,0.82)');
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(340, 54, 600, 104, 22);
  ctx.stroke();
  label(ctx, '✦ The Dawn Ferry ✦', 640, 92, 38, '#ffeec2');
  label(ctx, 'The third chime rang, and the market woke in gold.  Press R to play again.', 640, 130, 17, '#cdd8ff');
}

export function paintScene(ctx, state, view, time) {
  paintSky(ctx, state, time);
  paintLanterns(ctx, time);
  paintClockTower(ctx, state, time);
  paintStall(ctx, state, time);
  paintMira(ctx, state, time);
  paintCat(ctx, state, time);
  paintChartAndBell(ctx, state, time);
  paintGroundAndFerry(ctx, state, time);
  paintHero(ctx, view, time);
  paintHotspotTags(ctx, view, time);
  label(ctx, 'MOTHLIGHT MARKET', 28, 34, 26, '#ffeec2', 'left');
  label(ctx, 'a point & click tale', 30, 62, 15, '#cdd8ff', 'left');
  if (state.dialPanelOpen) paintDialPanel(ctx, state);
  paintEnding(ctx, state);
  paintDialogueAndInventory(ctx, state, view);
}
