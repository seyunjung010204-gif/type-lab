// 공유 이미지 생성 (Playwright 크로미움으로 HTML을 찍는다)
//  - dist/og/*.png      1200x630  카카오톡·트위터 링크 미리보기
//  - dist/story/*.png   1080x1920 인스타 스토리·사진 저장용
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import cfg from '../site.config.mjs';
import { tests } from '../data/index.mjs';

// 컨테이너에 미리 깔린 Playwright를 쓴다 (없으면 npm i -D playwright)
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// 결과물은 static/에 저장해 git에 올린다 (배포 서버에는 브라우저가 없으므로)
const dist = path.join(root, 'static');
// setContent로 연 페이지는 file:// 글꼴을 못 읽으므로 글꼴을 data URL로 넣는다
const font = 'data:font/ttf;base64,' + fs.readFileSync(path.join(root, 'node_modules/pretendard/dist/public/variable/PretendardVariable.ttf')).toString('base64');
const host = cfg.baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const css = (c) => `@font-face { font-family: P; src: url('${font}'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body { font-family: P, 'Noto Color Emoji', sans-serif; word-break: keep-all; color: #23201c; }
.bg { position: absolute; inset: 0; background: linear-gradient(160deg, ${c} 0%, color-mix(in srgb, ${c} 70%, #000) 100%); }`;

// 링크 미리보기: 왼쪽 이모지, 오른쪽 글
const og = ({ color, emoji, kicker, title, line }) => `<html><head><style>${css(color)}
.card { position: absolute; inset: 40px; background: #fff; border-radius: 40px; display: flex; align-items: center; padding: 0 64px; gap: 56px; }
.e { font-size: 200px; line-height: 1; }
.k { font-size: 34px; font-weight: 700; color: ${color}; margin-bottom: 12px; }
.t { font-size: ${title.length > 9 ? 72 : 88}px; font-weight: 800; letter-spacing: -0.04em; line-height: 1.15; }
.l { font-size: 34px; color: #6b635b; margin-top: 18px; line-height: 1.4; }
.f { position: absolute; right: 64px; bottom: 34px; font-size: 26px; color: #a39a90; font-weight: 600; }
</style></head><body><div class="bg"></div><div class="card"><div class="e">${emoji}</div><div><div class="k">${esc(kicker)}</div><div class="t">${esc(title)}</div><div class="l">${esc(line)}</div></div><div class="f">${esc(cfg.name)} · ${esc(host)}</div></div></body></html>`;

// 스토리: 세로 카드
const story = ({ color, emoji, kicker, title, line, points }) => `<html><head><style>${css(color)}
.card { position: absolute; left: 72px; right: 72px; top: 220px; bottom: 260px; background: #fff; border-radius: 56px; padding: 96px 80px; text-align: center; display: flex; flex-direction: column; align-items: center; }
.k { font-size: 40px; font-weight: 700; color: color-mix(in srgb, ${color} 80%, #000); background: color-mix(in srgb, ${color} 12%, white); border-radius: 99px; padding: 10px 32px; }
.e { font-size: 260px; line-height: 1.1; margin: 56px 0 24px; }
.t { font-size: ${title.length > 8 ? 96 : 116}px; font-weight: 800; letter-spacing: -0.04em; line-height: 1.15; }
.l { font-size: 44px; font-weight: 600; margin-top: 28px; line-height: 1.4; color: #4a433c; }
ul { list-style: none; padding: 0; margin-top: 64px; text-align: left; width: 100%; }
li { font-size: 40px; line-height: 1.4; padding: 14px 0 14px 60px; position: relative; color: #4a433c; }
li::before { content: '✓'; position: absolute; left: 0; color: ${color}; font-weight: 800; }
.top { position: absolute; top: 96px; left: 0; right: 0; text-align: center; color: #fff; font-size: 44px; font-weight: 800; }
.f { position: absolute; bottom: 110px; left: 0; right: 0; text-align: center; color: #fff; font-size: 40px; font-weight: 700; }
.f small { display: block; font-size: 32px; font-weight: 500; opacity: .85; margin-top: 8px; }
</style></head><body><div class="bg"></div><div class="top">${esc(cfg.name)}</div><div class="card"><div class="k">${esc(kicker)}</div><div class="e">${emoji}</div><div class="t">${esc(title)}</div><div class="l">${esc(line)}</div><ul>${points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div><div class="f">나는 어떤 유형일까?<small>${esc(host)}</small></div></body></html>`;

const jobs = [
  { file: 'og/site.png', w: 1200, h: 630, html: og({ color: '#ff6b4a', emoji: '🧪', kicker: cfg.name, title: '유형 테스트', line: cfg.tagline }) },
];
for (const T of tests) {
  jobs.push({ file: `og/${T.slug}.png`, w: 1200, h: 630, html: og({ color: T.color, emoji: T.emoji, kicker: `${T.questions.length}문항 · 약 ${T.minutes}분`, title: T.title, line: T.subtitle }) });
  for (const [id, r] of Object.entries(T.results)) {
    jobs.push({ file: `og/${T.slug}-${id}.png`, w: 1200, h: 630, html: og({ color: T.color, emoji: r.emoji, kicker: T.title, title: r.name, line: r.line }) });
    jobs.push({ file: `story/${T.slug}-${id}.jpg`, w: 1080, h: 1920, html: story({ color: T.color, emoji: r.emoji, kicker: T.title, title: r.name, line: r.line, points: r.points }) });
  }
}

const only = process.argv[2]; // 예: node scripts/images.mjs joseon-job
const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: 1 });
const pg = await ctx.newPage();
let n = 0;
for (const j of jobs) {
  if (only && !j.file.includes(only)) continue;
  await pg.setViewportSize({ width: j.w, height: j.h });
  await pg.setContent(j.html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  const out = path.join(dist, j.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await pg.screenshot(out.endsWith('.jpg') ? { path: out, type: 'jpeg', quality: 88 } : { path: out });
  n++;
}
await browser.close();
console.log(`이미지 ${n}장 생성`);
