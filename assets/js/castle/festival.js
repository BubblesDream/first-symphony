// 節日裝飾（依訪客電腦的日期）：聖誕節、跨年、農曆新年、萬聖節。
// 只是「看起來的樣子」：不改地圖、不加碰撞，裝飾畫在牆面與盆栽上，戶外另外加下雪。
// 網址加 ?date=2026-12-25 可以測試（hall.js 讀取）。新增節日：在 FESTIVALS 加一筆，畫法沿用下面幾種。
import { TILE } from './config.js';

// 農曆正月初一（國曆）。過了表上的年份就不會出現農曆新年裝飾，記得補。
const LUNAR_NEW_YEAR = {
  2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13',
  2030: '2030-02-03', 2031: '2031-01-23', 2032: '2032-02-11',
};

const DAY = 24 * 60 * 60 * 1000;
const dayNumber = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / DAY);

/**
 * 每個節日：
 * - when(date)：今天是不是這個節日
 * - lights：牆上燈串的顏色（沒有就不掛）
 * - lanterns：牆上掛紅燈籠
 * - plant：盆栽換成什麼（tree 聖誕樹、pumpkin 南瓜）
 * - snow：戶外下雪
 */
export const FESTIVALS = [
  {
    id: 'christmas', name: '聖誕節', greeting: '聖誕快樂！城堡掛上燈串了，外庭也下雪了。',
    when: (d) => d.getMonth() === 11 && d.getDate() >= 20 && d.getDate() <= 26,
    lights: [0xe0463a, 0xf2c14e, 0x4f9a4a, 0x4f86c6], plant: 'tree', snow: true,
  },
  {
    id: 'newyear', name: '跨年', greeting: '新年快樂！今年也一起合奏吧。',
    when: (d) => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() <= 2),
    lights: [0xf2c14e, 0xfff1c2, 0xe8a23a],
  },
  {
    id: 'lunar', name: '農曆新年', greeting: '新年快樂！城堡掛上紅燈籠了。',
    when: (d) => {
      const key = LUNAR_NEW_YEAR[d.getFullYear()];
      if (!key) return false;
      const [y, m, day] = key.split('-').map(Number);
      const diff = dayNumber(d.getFullYear(), d.getMonth() + 1, d.getDate()) - dayNumber(y, m, day);
      return diff >= -1 && diff <= 14; // 除夕到元宵
    },
    lanterns: true,
  },
  {
    id: 'halloween', name: '萬聖節', greeting: '萬聖節快樂！小心盆栽變成南瓜了。',
    when: (d) => d.getMonth() === 9 && d.getDate() >= 25,
    lights: [0xe8822a, 0x8a4fb0], plant: 'pumpkin',
  },
];

/** 今天的節日（沒有就回傳 null） */
export function festivalOn(date = new Date()) {
  return FESTIVALS.find((f) => f.when(date)) || null;
}

/** 讀 ?date=YYYY-MM-DD（測試用），格式不對就回傳 undefined */
export function parseTestDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  if (!m) return undefined;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** 在房間裡畫節日裝飾。grid：buildGrid 的結果；room：房間定義 */
export function drawFestival(scene, grid, room, festival) {
  if (!festival) return;
  const faces = wallFaces(grid);
  if (festival.lights) drawLights(scene, faces, festival.lights);
  if (festival.lanterns) drawLanterns(scene, faces);
  if (festival.plant) {
    for (const [x, y] of plantTiles(grid)) {
      if (festival.plant === 'tree') drawTree(scene, x, y);
      else if (festival.plant === 'pumpkin') drawPumpkin(scene, x, y);
    }
  }
  if (festival.snow && room.outdoor) drawSnow(scene, grid.w * TILE, grid.h * TILE);
}

/** 牆的正面（正下方是房間）一格一格列出來，依列分段 */
function wallFaces(grid) {
  const runs = [];
  for (let y = 0; y < grid.h - 1; y++) {
    let run = null;
    for (let x = 0; x < grid.w; x++) {
      const c = grid.cell(x, y);
      const below = grid.cell(x, y + 1);
      const face = c?.kind === 'wall' && below && below.kind !== 'wall' && below.kind !== 'door';
      if (face) {
        if (!run) { run = { y, x0: x, x1: x }; runs.push(run); }
        run.x1 = x;
      } else {
        run = null;
      }
    }
  }
  return runs.filter((r) => r.x1 - r.x0 >= 1);
}

function plantTiles(grid) {
  const out = [];
  for (let y = 0; y < grid.h; y++) {
    for (let x = 0; x < grid.w; x++) {
      if (grid.legend[grid.cell(x, y).ch]?.sprite === 'plant') out.push([x, y]);
    }
  }
  return out;
}

/** 燈串：每段牆面拉一條往下垂的線，燈泡輪流換顏色、慢慢閃 */
function drawLights(scene, runs, colors) {
  for (const run of runs) {
    const g = scene.add.graphics().setDepth(-3.5);
    const top = run.y * TILE + TILE - 12;
    const left = run.x0 * TILE + 4;
    const right = (run.x1 + 1) * TILE - 4;
    g.lineStyle(1, 0x3a2a1f, 0.7);
    g.beginPath();
    const points = [];
    for (let x = left; x <= right; x += 2) {
      const t = ((x - left) % TILE) / TILE;
      const y = top + Math.sin(t * Math.PI) * 4;
      points.push([x, y]);
    }
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokePath();
    let i = 0;
    for (let x = left + TILE / 4; x < right; x += TILE / 2, i += 1) {
      const t = ((x - left) % TILE) / TILE;
      const bulb = scene.add.circle(x, top + Math.sin(t * Math.PI) * 4 + 2, 2, colors[i % colors.length]).setDepth(-3.4);
      scene.tweens.add({ targets: bulb, alpha: 0.35, duration: 700 + (i % 3) * 250, yoyo: true, repeat: -1, delay: (i % 4) * 180 });
    }
  }
}

/** 紅燈籠：每段牆面每隔 4 格掛一個 */
function drawLanterns(scene, runs) {
  for (const run of runs) {
    for (let x = run.x0 + 1; x <= run.x1 - 1; x += 4) {
      const cx = x * TILE + TILE / 2;
      const cy = run.y * TILE + TILE - 10;
      const g = scene.add.graphics().setDepth(-3.5);
      g.lineStyle(1, 0x3a2a1f, 0.8).lineBetween(cx, run.y * TILE + 4, cx, cy - 6);
      g.fillStyle(0xc8352b).fillEllipse(cx, cy, 12, 10);
      g.fillStyle(0xf2c14e).fillRect(cx - 4, cy - 6, 8, 2).fillRect(cx - 4, cy + 4, 8, 2);
      g.lineStyle(1, 0xf2c14e).lineBetween(cx, cy + 6, cx, cy + 10);
    }
  }
}

/** 聖誕樹：蓋在盆栽上 */
function drawTree(scene, x, y) {
  const cx = x * TILE + TILE / 2;
  const bottom = (y + 1) * TILE;
  const g = scene.add.graphics().setDepth(bottom + 0.2);
  g.fillStyle(0x6b4429).fillRect(cx - 3, bottom - 8, 6, 6);
  g.fillStyle(0x2f6b3a);
  g.fillTriangle(cx, bottom - 40, cx - 9, bottom - 24, cx + 9, bottom - 24);
  g.fillTriangle(cx, bottom - 32, cx - 12, bottom - 16, cx + 12, bottom - 16);
  g.fillTriangle(cx, bottom - 24, cx - 15, bottom - 8, cx + 15, bottom - 8);
  g.fillStyle(0xf2c14e).fillCircle(cx, bottom - 41, 3);
  const dots = [[-5, -27, 0xe0463a], [4, -20, 0x4f86c6], [-8, -13, 0xf2c14e], [7, -11, 0xe0463a], [0, -17, 0xfff1c2]];
  for (const [dx, dy, color] of dots) g.fillStyle(color).fillCircle(cx + dx, bottom + dy, 1.6);
}

/** 南瓜：蓋在盆栽上 */
function drawPumpkin(scene, x, y) {
  const cx = x * TILE + TILE / 2;
  const bottom = (y + 1) * TILE;
  const g = scene.add.graphics().setDepth(bottom + 0.2);
  g.fillStyle(0xd8732a).fillEllipse(cx, bottom - 9, 22, 15);
  g.lineStyle(1, 0xa8521c).strokeEllipse(cx, bottom - 9, 10, 15);
  g.fillStyle(0x4f6b2a).fillRect(cx - 1, bottom - 19, 3, 4);
  g.fillStyle(0x3a2a1f).fillTriangle(cx - 6, bottom - 12, cx - 3, bottom - 12, cx - 4.5, bottom - 9)
    .fillTriangle(cx + 3, bottom - 12, cx + 6, bottom - 12, cx + 4.5, bottom - 9);
}

/** 下雪：小白點從上往下飄，到底再從上面開始 */
function drawSnow(scene, width, height) {
  const count = Math.round((width * height) / 9000);
  for (let i = 0; i < count; i++) {
    const x = Math.random() * width;
    const flake = scene.add.circle(x, -8, Math.random() < 0.3 ? 1.5 : 1, 0xffffff, 0.85).setDepth(99400);
    scene.tweens.add({
      targets: flake,
      y: height + 8,
      x: x + (Math.random() * 40 - 20),
      duration: 6000 + Math.random() * 6000,
      delay: Math.random() * 8000,
      repeat: -1,
    });
  }
}
