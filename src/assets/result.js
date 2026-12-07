const $ = (id) => document.getElementById(id);
const box = $('share');
const { title, url, image, file, kakao, og, testUrl } = box.dataset;
const mine = new URLSearchParams(location.search).has('me');

// 링크로 들어온 친구에게는 '나도 테스트하기'를 먼저 보여 준다
if (mine) {
  $('rlabel').textContent = '나의 결과';
  history.replaceState(null, '', location.pathname); // 주소를 복사해도 ?me=1이 따라가지 않게
} else {
  $('friend-cta').hidden = false;
  $('retry').textContent = '나도 테스트하기';
}

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 2000);
}

async function copy() {
  try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요'); }
  catch { prompt('이 주소를 복사하세요', url); }
}

$('share-btn').addEventListener('click', async () => {
  if (navigator.share) {
    try { await navigator.share({ title, text: title, url }); } catch {}
  } else copy();
});
$('copy-btn').addEventListener('click', copy);

$('save-btn').addEventListener('click', async () => {
  // 휴대폰: 이미지 파일을 공유 시트로 보내면 '사진에 저장', 인스타 스토리 올리기가 바로 된다
  try {
    const blob = await (await fetch(image)).blob();
    const f = new File([blob], file, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f] });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('이미지를 저장했어요');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    window.open(image, '_blank');
  }
});

const kb = $('kakao-btn');
if (kb && kakao && window.Kakao) {
  if (!Kakao.isInitialized()) Kakao.init(kakao);
  kb.addEventListener('click', () => {
    Kakao.Share.sendDefault({
      objectType: 'feed',
      content: { title, description: '나는 어떤 유형일까?', imageUrl: og, link: { mobileWebUrl: url, webUrl: url } },
      buttons: [
        { title: '결과 보기', link: { mobileWebUrl: url, webUrl: url } },
        { title: '나도 해 보기', link: { mobileWebUrl: testUrl, webUrl: testUrl } },
      ],
    });
  });
}
