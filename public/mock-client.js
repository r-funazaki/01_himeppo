/**
 * 姫っぽ転生占い モッククライアント
 *
 * server.js が </body> 直前に自動注入するスクリプト。
 *  - 既存の connectSNS() が呼ぶ window.open(externalURL) を横取りし、
 *    /mock-auth/:provider に飛ばす
 *  - 連携成功後に /api/mock-data/:provider を取得して
 *    window.__mockActivity[id] に格納（既存の診断ロジックは未参照だが、
 *    後で拡張する際の足がかりとして残す）
 *  - 右下に小さなトースト表示
 */
(function () {
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)/.test(location.origin)) return;

  // URLパターン → プロバイダID への対応表（HTMLのSNS配列と一致）
  const URL_TO_PROVIDER = [
    ['tiktok.com',                  'tiktok'],
    ['instagram.com',               'ig'],
    ['accounts.spotify.com',        'spotify'],
    ['setlog.com',                  'setlog'],
    ['bereal.com',                  'bereal'],
    ['x.com',                       'x'],
    ['music.line.me',               'linemusic'],
    ['manager.line.biz',            'line'],
    ['music.apple.com',             'applemusic'],
    ['youtube.com',                 'youtube'],
    ['facebook.com',                'fb'],
    ['myactivity.google.com',       'google'],
  ];

  window.__mockActivity = window.__mockActivity || {};

  const origOpen = window.open.bind(window);
  window.open = function (url, target, features) {
    if (typeof url === 'string') {
      const hit = URL_TO_PROVIDER.find(([k]) => url.includes(k));
      if (hit) {
        const provider = hit[1];
        // 擬似OAuth画面を別タブで
        const w = origOpen(`/mock-auth/${provider}`, target || '_blank', features || 'noopener,noreferrer,width=420,height=560');
        // 並行してモックデータを取得しておく
        fetch(`/api/mock-data/${provider}`)
          .then(r => r.json())
          .then(d => {
            window.__mockActivity[provider] = d;
            showToast(`${d.providerName} の擬似データを取得しました`);
          })
          .catch(() => {});
        return w;
      }
    }
    return origOpen(url, target, features);
  };

  /* ───── トーストUI ───── */
  function showToast(text) {
    const t = document.createElement('div');
    t.textContent = text;
    Object.assign(t.style, {
      position: 'fixed', right: '16px', bottom: '16px',
      background: 'rgba(255,107,157,.95)', color: '#fff',
      padding: '10px 14px', borderRadius: '12px',
      font: '12px/1.4 system-ui,sans-serif',
      boxShadow: '0 6px 20px rgba(220,90,140,.35)',
      zIndex: 99999, opacity: '0', transition: 'opacity .25s',
      maxWidth: '240px',
    });
    document.body.appendChild(t);
    requestAnimationFrame(() => (t.style.opacity = '1'));
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 2400);
  }

  console.log('%c[mock-client] active', 'color:#FF6B9D;font-weight:bold');
})();
