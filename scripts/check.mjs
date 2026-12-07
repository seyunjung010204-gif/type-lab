// 테스트 데이터 검사: 결과 id 오타, 궁합 참조, 무작위 응답 시 결과 분포
import { tests } from '../data/index.mjs';
import { scoreTest } from '../src/score.mjs';
let bad = 0;
for (const T of tests) {
  const ids = Object.keys(T.results);
  for (const [i, q] of T.questions.entries()) for (const a of q.a) for (const k of Object.keys(a.s))
    if (!ids.includes(k)) { console.log(`✗ ${T.slug} Q${i + 1} 알 수 없는 결과 ${k}`); bad++; }
  for (const [k, r] of Object.entries(T.results)) for (const f of ['good', 'bad'])
    if (!ids.includes(r[f]) || r[f] === k) { console.log(`✗ ${T.slug} ${k}.${f}=${r[f]}`); bad++; }
  const cnt = Object.fromEntries(ids.map((k) => [k, 0]));
  const N = 100000;
  for (let n = 0; n < N; n++) {
    const ans = T.questions.map((q) => Math.floor(Math.random() * q.a.length));
    cnt[scoreTest(T, ans)]++;
  }
  const pct = ids.map((k) => `${k} ${((cnt[k] / N) * 100).toFixed(1)}%`);
  const max = Math.max(...Object.values(cnt)) / N, min = Math.min(...Object.values(cnt)) / N;
  console.log(`${T.slug}: ${pct.join(' · ')}  (최소 ${(min * 100).toFixed(1)} / 최대 ${(max * 100).toFixed(1)})`);
  if (min < 0.08 || max > 0.18) { console.log(`  ⚠ 분포 치우침`); bad++; }
}
process.exit(bad ? 1 : 0);
