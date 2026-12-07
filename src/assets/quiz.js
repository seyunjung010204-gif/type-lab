import { scoreTest } from './score.mjs';

const T = JSON.parse(document.getElementById('test-data').textContent);
const $ = (id) => document.getElementById(id);
const answers = [];
let i = 0;

function show() {
  const q = T.questions[i];
  $('bar').style.width = `${(i / T.questions.length) * 100}%`;
  $('qnum').textContent = `${i + 1} / ${T.questions.length}`;
  $('q').textContent = q.q;
  const box = $('answers');
  box.replaceChildren(...q.a.map((a, ai) => {
    const b = document.createElement('button');
    b.className = 'answer';
    b.textContent = a.t;
    b.addEventListener('click', () => choose(ai, b));
    return b;
  }));
  $('back').hidden = i === 0;
  box.classList.remove('in');
  void box.offsetWidth; // 애니메이션 다시 시작
  box.classList.add('in');
}

let busy = false;
function choose(ai, btn) {
  if (busy) return;
  busy = true;
  btn.classList.add('picked');
  answers[i] = ai;
  setTimeout(() => {
    busy = false;
    if (i + 1 < T.questions.length) { i++; show(); } else finish();
  }, 180);
}

function finish() {
  $('bar').style.width = '100%';
  $('quiz').hidden = true;
  $('loading').hidden = false;
  const id = scoreTest(T, answers);
  try { localStorage.setItem(`result:${T.slug}`, id); } catch {}
  setTimeout(() => { location.href = `/t/${T.slug}/r/${id}/?me=1`; }, 1400);
}

$('start').addEventListener('click', () => {
  $('intro').hidden = true;
  $('quiz').hidden = false;
  show();
  window.scrollTo(0, 0);
});
$('back').addEventListener('click', () => { if (i > 0) { i--; show(); } });
