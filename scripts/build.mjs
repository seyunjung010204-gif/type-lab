// 정적 사이트 생성: data/*.mjs → dist/
// 테스트마다 /t/{slug}/ 페이지, 결과마다 /t/{slug}/r/{id}/ 페이지를 만든다.
// 결과 페이지가 따로 있어야 카카오톡·인스타 링크 미리보기에 결과 이름과 이미지가 뜬다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from '../site.config.mjs';
import { tests } from '../data/index.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const base = cfg.baseUrl.replace(/\/$/, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const write = (rel, body) => {
  const f = path.join(dist, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, body);
};

fs.rmSync(dist, { recursive: true, force: true });
// 공유 이미지는 scripts/images.mjs가 static/에 미리 만들어 둔다 (데이터를 바꾸면 npm run images)
fs.cpSync(path.join(root, 'static'), dist, { recursive: true });

// 글꼴(Pretendard, SIL 오픈 폰트 라이선스): 필요한 글자 조각만 내려받는 버전을 같이 배포
const fontSrc = path.join(root, 'node_modules/pretendard/dist/web/variable');
fs.cpSync(path.join(fontSrc, 'woff2-dynamic-subset'), path.join(dist, 'fonts/woff2-dynamic-subset'), { recursive: true });
fs.copyFileSync(path.join(fontSrc, 'pretendardvariable-dynamic-subset.css'), path.join(dist, 'fonts/pretendard.css'));
fs.copyFileSync(path.join(root, 'node_modules/pretendard/dist/LICENSE.txt'), path.join(dist, 'fonts/LICENSE.txt'));

fs.cpSync(path.join(root, 'src/assets'), path.join(dist, 'assets'), { recursive: true });
fs.copyFileSync(path.join(root, 'src/score.mjs'), path.join(dist, 'assets/score.mjs'));

const version = Date.now().toString(36);

function page({ title, desc, url, image, color = '#ff6b4a', body, scripts = '', noindex = false }) {
  const full = title === cfg.name ? title : `${title} | ${cfg.name}`;
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${base}${url}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${base}${url}">
<meta property="og:image" content="${base}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${color}">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/fonts/pretendard.css">
<link rel="stylesheet" href="/assets/style.css?v=${version}">
${cfg.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(cfg.adsenseClient)}" crossorigin="anonymous"></script>` : ''}
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body style="--c:${color}">
<header class="top"><a href="/" class="brand">${esc(cfg.name)}</a></header>
<main>
${body}
</main>
<footer class="foot">
  <p>모든 테스트는 재미로 보는 콘텐츠이며 심리·의학적 진단이 아닙니다.</p>
  <p><a href="/about/">소개</a> · <a href="/privacy/">개인정보처리방침</a>${cfg.contactEmail ? ` · <a href="mailto:${esc(cfg.contactEmail)}">문의</a>` : ''}</p>
  <p>© ${new Date().getFullYear()} ${esc(cfg.name)}</p>
</footer>
${scripts}
</body>
</html>`;
}

const card = (T) => `<a class="tcard" href="/t/${T.slug}/" style="--c:${T.color}">
  <span class="tcard-emoji">${T.emoji}</span>
  <span class="tcard-text">
    ${T.season ? `<span class="badge">${esc(T.season)}</span>` : ''}
    <strong>${esc(T.title)}</strong>
    <span>${esc(T.subtitle)}</span>
    <small>${T.questions.length}문항 · 약 ${T.minutes}분</small>
  </span>
</a>`;

// 첫 화면
write('index.html', page({
  title: cfg.name,
  desc: `${cfg.tagline}. ${tests.map((t) => t.title).join(', ')}`,
  url: '/',
  image: '/og/site.png',
  body: `<section class="hero">
  <h1>${esc(cfg.tagline)}</h1>
  <p>2분이면 끝나요. 결과는 친구에게 보내 보세요.</p>
</section>
<section class="tlist">
${tests.map(card).join('\n')}
</section>`,
}));

for (const T of tests) {
  const ids = Object.keys(T.results);
  // 테스트 화면: 시작 → 질문 → 결과 페이지로 이동
  write(`t/${T.slug}/index.html`, page({
    title: T.title,
    desc: `${T.subtitle} · ${T.questions.length}문항, 약 ${T.minutes}분`,
    url: `/t/${T.slug}/`,
    image: `/og/${T.slug}.png`,
    color: T.color,
    body: `<section id="intro" class="intro">
  <div class="big-emoji">${T.emoji}</div>
  ${T.season ? `<span class="badge">${esc(T.season)}</span>` : ''}
  <h1>${esc(T.title)}</h1>
  <p class="sub">${esc(T.subtitle)}</p>
  <p class="meta">${T.questions.length}문항 · 약 ${T.minutes}분 · 결과 ${ids.length}가지</p>
  <button class="btn primary" id="start">시작하기</button>
</section>
<section id="quiz" class="quiz" hidden>
  <div class="progress"><div class="bar" id="bar"></div></div>
  <p class="qnum" id="qnum"></p>
  <h2 class="q" id="q"></h2>
  <div class="answers" id="answers"></div>
  <button class="back" id="back" hidden>← 이전 질문</button>
</section>
<section id="loading" class="loading" hidden>
  <div class="spinner"></div>
  <p>결과를 정리하고 있어요…</p>
</section>`,
    scripts: `<script type="application/json" id="test-data">${JSON.stringify({ slug: T.slug, questions: T.questions, results: Object.fromEntries(ids.map((k) => [k, {}])) }).replace(/</g, '\\u003c')}</script>
<script type="module" src="/assets/quiz.js?v=${version}"></script>`,
  }));

  // 결과 페이지
  for (const id of ids) {
    const r = T.results[id];
    const good = T.results[r.good], bad = T.results[r.bad];
    const others = tests.filter((x) => x !== T);
    write(`t/${T.slug}/r/${id}/index.html`, page({
      title: `${r.name} - ${T.title}`,
      desc: `${r.line}. 나는 어떤 유형일까? ${T.title} 테스트 해 보기`,
      url: `/t/${T.slug}/r/${id}/`,
      image: `/og/${T.slug}-${id}.png`,
      color: T.color,
      body: `<section class="result">
  <p class="rlabel" id="rlabel">${esc(T.title)}</p>
  <div class="big-emoji">${r.emoji}</div>
  <h1>${esc(r.name)}</h1>
  <p class="rline">${esc(r.line)}</p>
  <div class="friend-cta" id="friend-cta" hidden>
    <p>친구가 받은 결과예요. 나는 어떤 유형일까?</p>
    <a class="btn primary" href="/t/${T.slug}/">나도 테스트하기</a>
  </div>
  <p class="rdesc">${esc(r.desc)}</p>
  <ul class="points">${r.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
  <p class="next">${esc(r.next)}</p>
  <div class="match">
    <a href="/t/${T.slug}/r/${r.good}/"><small>잘 맞는 유형</small><span>${good.emoji}</span><strong>${esc(good.name)}</strong></a>
    <a href="/t/${T.slug}/r/${r.bad}/"><small>정반대 유형</small><span>${bad.emoji}</span><strong>${esc(bad.name)}</strong></a>
  </div>
</section>
<section class="share" id="share" data-title="${esc(`나는 「${r.name}」! ${T.title}`)}" data-url="${base}/t/${T.slug}/r/${id}/" data-image="/story/${T.slug}-${id}.jpg" data-file="${esc(`${T.title}-${r.name}.jpg`)}" data-kakao="${esc(cfg.kakaoKey)}" data-og="${base}/og/${T.slug}-${id}.png" data-test-url="${base}/t/${T.slug}/">
  <button class="btn primary" id="share-btn">결과 공유하기</button>
  <div class="share-row">
    ${cfg.kakaoKey ? '<button class="btn" id="kakao-btn">카카오톡</button>' : ''}
    <button class="btn" id="copy-btn">링크 복사</button>
    <button class="btn" id="save-btn">이미지 저장</button>
  </div>
  <a class="btn ghost" href="/t/${T.slug}/" id="retry">다시 하기</a>
  <p class="toast" id="toast" hidden></p>
</section>
<section class="all">
  <h2>${esc(T.title)}의 모든 유형</h2>
  <div class="all-grid">
    ${ids.map((k) => `<a href="/t/${T.slug}/r/${k}/"${k === id ? ' class="on"' : ''}><span>${T.results[k].emoji}</span>${esc(T.results[k].name)}</a>`).join('')}
  </div>
</section>
<section class="more">
  <h2>이런 테스트도 있어요</h2>
  ${others.map(card).join('\n')}
</section>`,
      scripts: `${cfg.kakaoKey ? '<script src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js" crossorigin="anonymous"></script>' : ''}
<script type="module" src="/assets/result.js?v=${version}"></script>`,
    }));
  }
}

// 소개, 개인정보처리방침 (광고 심사에 필요)
write('about/index.html', page({
  title: '소개',
  desc: `${cfg.name} 소개`,
  url: '/about/',
  image: '/og/site.png',
  body: `<article class="doc">
<h1>${esc(cfg.name)} 소개</h1>
<p>${esc(cfg.name)}은 누구나 가볍게 즐길 수 있는 유형 테스트를 만드는 곳입니다. 질문은 모두 직접 쓰고, 결과가 한쪽으로 몰리지 않도록 점수를 검사한 뒤 공개합니다.</p>
<p>모든 테스트는 재미를 위한 콘텐츠입니다. 심리 검사, 의학적 진단, 운세, 투자 조언이 아니며 결과로 사람을 평가하지 않습니다.</p>
<p>우울·불안 같은 건강 상태를 판정하는 테스트와 외모를 점수로 매기는 테스트는 만들지 않습니다.</p>
${cfg.contactEmail ? `<p>문의: <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a></p>` : ''}
</article>`,
}));

write('privacy/index.html', page({
  title: '개인정보처리방침',
  desc: `${cfg.name} 개인정보처리방침`,
  url: '/privacy/',
  image: '/og/site.png',
  body: `<article class="doc">
<h1>개인정보처리방침</h1>
<p>시행일: 2026년 12월 7일</p>
<h2>1. 수집하는 정보</h2>
<p>${esc(cfg.name)}은 회원 가입이 없으며 이름, 연락처 같은 개인정보를 받지 않습니다. 테스트 답변은 사용자의 브라우저 안에서만 계산되고 서버에 저장되지 않습니다.</p>
<h2>2. 방문 통계</h2>
<p>사이트 개선을 위해 쿠키를 쓰지 않는 방문 통계(Vercel Web Analytics)를 사용합니다. 방문한 페이지, 브라우저 종류, 국가 같은 익명 정보만 집계하며 개인을 식별하지 않습니다.</p>
<h2>3. 광고</h2>
<p>사이트 운영을 위해 Google 애드센스 광고를 게재할 수 있습니다. Google을 포함한 제3자 광고 사업자는 쿠키를 사용해 사용자의 이전 방문 기록을 바탕으로 광고를 게재할 수 있습니다. 사용자는 <a href="https://adssettings.google.com" rel="noopener">Google 광고 설정</a>에서 맞춤 광고를 끌 수 있으며, <a href="https://policies.google.com/technologies/ads" rel="noopener">Google 광고 정책</a>에서 자세한 내용을 확인할 수 있습니다.</p>
<h2>4. 공유 기능</h2>
<p>결과 공유 버튼을 누르면 사용자가 고른 앱(카카오톡 등)으로 결과 페이지 주소가 전달됩니다. 이때 각 서비스의 개인정보처리방침이 적용됩니다.</p>
<h2>5. 문의</h2>
<p>${cfg.contactEmail ? `개인정보 관련 문의는 <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a>로 보내 주세요.` : '문의 창구는 준비 중입니다.'}</p>
</article>`,
}));

write('404.html', page({
  title: '페이지를 찾을 수 없어요',
  desc: '페이지를 찾을 수 없어요',
  url: '/404.html',
  image: '/og/site.png',
  noindex: true,
  body: `<section class="hero"><h1>페이지를 찾을 수 없어요</h1><p><a class="btn primary" href="/">처음으로</a></p></section>`,
}));

// 검색 엔진용
const urls = ['/', '/about/', '/privacy/', ...tests.flatMap((T) => [`/t/${T.slug}/`, ...Object.keys(T.results).map((k) => `/t/${T.slug}/r/${k}/`)])];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${base}${u}</loc></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
if (cfg.adsenseClient) write('ads.txt', `google.com, ${cfg.adsenseClient.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);

console.log(`빌드 완료: 테스트 ${tests.length}개, 페이지 ${urls.length + 1}개 → dist/`);
