// 점수 계산 (브라우저와 검사 스크립트가 같이 씀)
// 1) 결과마다 받을 수 있는 최대 점수로 나눠서, 선택지에 많이 등장하는 결과가 유리하지 않게 한다
// 2) 동점이면 더 최근 질문에서 점수를 받은 결과를 고른다 (같은 답이면 항상 같은 결과)
export function scoreTest(T, answers) {
  const ids = Object.keys(T.results);
  const max = Object.fromEntries(ids.map((k) => [k, 0]));
  for (const q of T.questions) for (const k of ids) max[k] += Math.max(0, ...q.a.map((a) => a.s[k] || 0));
  const sc = Object.fromEntries(ids.map((k) => [k, 0]));
  const last = Object.fromEntries(ids.map((k) => [k, -1]));
  answers.forEach((ai, qi) => {
    const a = T.questions[qi].a[ai];
    for (const [k, v] of Object.entries(a.s)) { sc[k] += v; last[k] = qi; }
  });
  let out = ids[0], best = -1;
  for (const k of ids) {
    const v = max[k] ? sc[k] / max[k] : 0;
    if (v > best + 1e-9 || (Math.abs(v - best) < 1e-9 && last[k] > last[out])) { best = v; out = k; }
  }
  return out;
}
