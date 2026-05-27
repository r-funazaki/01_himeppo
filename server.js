/**
 * 姫っぽ転生占い - モックサーバ
 * - public/index.html を配信
 * - SNS連携URLを実行時に自前OAuthモックへ書き換え
 * - /api/oauth/:provider/start → 模擬同意画面
 * - /api/oauth/:provider/callback → postMessage で連携完了通知
 */
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

/* ───── このサイトで使う SNS プロバイダ定義 ───── */
const SNS_PROVIDERS = {
  tiktok:     { name: 'TikTok',      user: 'demo_user_tt',     color: '#000' },
  ig:         { name: 'Instagram',   user: 'demo.user_ig',     color: 'linear-gradient(135deg,#F58529,#DD2A7B,#8134AF)' },
  spotify:    { name: 'Spotify',     user: 'hime_listener',    color: '#1DB954' },
  setlog:     { name: 'Setlog',      user: 'oshikatsu_user',   color: '#7C3AED' },
  bereal:     { name: 'BeReal',      user: 'real_me',          color: '#000' },
  x:          { name: 'X',           user: '@hime_demo',       color: '#000' },
  line:       { name: 'LINE VOOM',   user: 'LINE デモユーザー',  color: '#06C755' },
  linemusic:  { name: 'LINE MUSIC',  user: 'LINE Music ユーザー', color: '#06C755' },
  applemusic: { name: 'Apple Music', user: 'AM デモユーザー',     color: 'linear-gradient(135deg,#FA233B,#FB5C74)' },
  youtube:    { name: 'YouTube',     user: 'demo_youtube',     color: '#FF0000' },
  fb:         { name: 'Facebook',    user: 'Demo User',        color: '#1877F2' },
  google:     { name: 'Google',      user: 'demo@gmail.com',   color: 'linear-gradient(135deg,#4285F4,#34A853,#FBBC04,#EA4335)' },
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ───── アクセスログ ───── */
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

/* ───── トップ: HTML 配信(SNS外部URL → 自前OAuthモックへ書き換え) ───── */
app.get('/', (req, res) => {
  const htmlPath = path.join(__dirname, 'public', 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf-8');

  // {id:'xxx', ..., url:'https://...'} の url 部分のみを /api/oauth/xxx/start に置換
  html = html.replace(
    /(\{id:'([a-z]+)',[^}]*?url:)'https?:\/\/[^']+'/g,
    (_m, prefix, id) => `${prefix}'/api/oauth/${id}/start'`
  );

  res.type('html').send(html);
});

/* ───── OAuth 開始: 模擬同意画面を表示 ───── */
app.get('/api/oauth/:provider/start', (req, res) => {
  const { provider } = req.params;
  const info = SNS_PROVIDERS[provider] || { name: provider, user: 'demo_user', color: '#666' };
  res.type('html').send(buildOAuthConsentPage(provider, info));
});

/* ───── OAuth コールバック: 親ウィンドウに postMessage で通知して閉じる ───── */
app.get('/api/oauth/:provider/callback', (req, res) => {
  const { provider } = req.params;
  const { code, status } = req.query;
  const ok = status !== 'cancel';

  res.type('html').send(`<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>連携${ok ? '完了' : 'キャンセル'}</title>
<style>body{font-family:system-ui,sans-serif;text-align:center;padding:60px 20px;color:#444}</style>
</head><body>
<p style="font-size:14px">${ok ? '✅ 連携が完了しました。' : '❌ 連携をキャンセルしました。'}</p>
<p style="font-size:11px;color:#999">このウィンドウは自動で閉じます…</p>
<script>
  try {
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage({
        type: 'sns_oauth_callback',
        provider: ${JSON.stringify(provider)},
        status: ${JSON.stringify(ok ? 'connected' : 'cancelled')},
        code: ${JSON.stringify(code || null)}
      }, '*');
    }
  } catch (e) {}
  setTimeout(() => { try { window.close(); } catch(e) {} }, 600);
</script>
</body></html>`);
});

/* ───── SNS プロバイダ一覧 API(任意の参照用) ───── */
app.get('/api/sns/providers', (_req, res) => {
  res.json(Object.entries(SNS_PROVIDERS).map(([id, v]) => ({ id, ...v })));
});

/* ───── 連携済データの取得(モック) ───── */
app.get('/api/sns/:provider/profile', (req, res) => {
  const { provider } = req.params;
  const info = SNS_PROVIDERS[provider];
  if (!info) return res.status(404).json({ error: 'unknown provider' });
  res.json({
    provider,
    name: info.name,
    user: info.user,
    connectedAt: new Date().toISOString(),
    mock: true,
  });
});

/* ───── 診断結果ログ(オプション) ───── */
app.post('/api/diagnosis/log', (req, res) => {
  console.log('[diagnosis log]', JSON.stringify(req.body));
  res.json({ ok: true, savedAt: new Date().toISOString() });
});

/* ───── 静的ファイル(画像等を追加した場合用) ───── */
app.use(express.static(path.join(__dirname, 'public')));

/* ───── 起動 ───── */
app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`  姫っぽ転生占い モック起動: http://localhost:${PORT}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});

/* ───── OAuth 同意画面 HTML ───── */
function buildOAuthConsentPage(provider, info) {
  return `<!DOCTYPE html>
<html lang="ja"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${info.name} と連携 - モック</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:system-ui,'Hiragino Sans',sans-serif;background:#f3f5f8;color:#222;min-height:100vh;display:grid;place-items:center;padding:20px}
  .card{background:#fff;border-radius:14px;padding:28px 24px;max-width:380px;width:100%;box-shadow:0 6px 24px rgba(0,0,0,.1)}
  .brand{display:flex;align-items:center;gap:10px;margin-bottom:14px}
  .ic{width:34px;height:34px;border-radius:8px;background:${info.color};display:grid;place-items:center;color:#fff;font-weight:700;font-size:13px}
  h1{font-size:17px;font-weight:600;line-height:1.4}
  p.desc{font-size:13px;color:#555;line-height:1.7;margin:8px 0 18px}
  .user{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #ececec;border-radius:10px;margin-bottom:16px;background:#fafafa}
  .avatar{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#FFB3CC,#C9B8FF);flex-shrink:0}
  .uname{font-weight:600;font-size:13.5px}
  .ulabel{font-size:11px;color:#888;margin-top:2px}
  .perms{font-size:11.5px;color:#666;line-height:1.7;background:#f7f7f9;border-radius:8px;padding:10px 12px;margin-bottom:18px}
  .perms li{margin-left:18px}
  .btn{display:block;width:100%;padding:13px;border:none;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;margin-bottom:8px;font-family:inherit}
  .btn.primary{background:#1F2A44;color:#fff}
  .btn.primary:hover{background:#36436B}
  .btn.cancel{background:#fff;color:#666;border:1px solid #ddd}
  .notice{font-size:11px;color:#999;text-align:center;margin-top:14px;line-height:1.6}
</style></head>
<body>
  <div class="card">
    <div class="brand">
      <div class="ic">${info.name.slice(0,2)}</div>
      <h1>${info.name} と連携しますか？</h1>
    </div>
    <p class="desc">「魂の鑑定書」が以下の情報にアクセスします。</p>
    <div class="user">
      <div class="avatar"></div>
      <div>
        <div class="uname">${info.user}</div>
        <div class="ulabel">${info.name} アカウント（モック）</div>
      </div>
    </div>
    <div class="perms">
      <strong style="font-size:11.5px;color:#444">アクセス許可項目</strong>
      <ul>
        <li>プロフィール基本情報</li>
        <li>公開コンテンツ・履歴の閲覧</li>
        <li>診断目的での読み取りのみ</li>
      </ul>
    </div>
    <button class="btn primary" onclick="approve()">許可して続行</button>
    <button class="btn cancel" onclick="cancel()">キャンセル</button>
    <p class="notice">⚠️ これは <b>開発用モック画面</b> です。<br>実際の認証・データ取得は行われません。</p>
  </div>
<script>
  function approve() {
    const code = 'mock_' + Math.random().toString(36).slice(2, 12);
    location.href = '/api/oauth/${provider}/callback?code=' + code + '&status=ok';
  }
  function cancel() {
    location.href = '/api/oauth/${provider}/callback?status=cancel';
  }
</script>
</body></html>`;
}
