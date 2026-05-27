/**
 * 姫っぽ転生占い — モックサーバ
 *
 * 起動:  npm install && npm start
 * URL:   http://localhost:3001
 *
 * 役割:
 *  1. public/index.html を配信。末尾に mock-client.js を自動注入。
 *  2. /mock-auth/:provider  … 外部OAuth画面の代わりに表示する擬似ログインページ
 *  3. /api/mock-data/:provider … 連携完了後にクライアントが取得する擬似データ
 *
 * 「連携した感」を出すための演出用モック。実データは取得していません。
 */

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

/* ───────── プロバイダ情報 ───────── */
const PROVIDERS = {
  tiktok:     { name: 'TikTok',      color: '#000' },
  ig:         { name: 'Instagram',   color: '#DD2A7B' },
  spotify:    { name: 'Spotify',     color: '#1DB954' },
  setlog:     { name: 'Setlog',      color: '#7C3AED' },
  bereal:     { name: 'BeReal',      color: '#000' },
  x:          { name: 'X',           color: '#000' },
  line:       { name: 'LINE VOOM',   color: '#06C755' },
  linemusic:  { name: 'LINE MUSIC',  color: '#06C755' },
  applemusic: { name: 'Apple Music', color: '#FA233B' },
  youtube:    { name: 'YouTube',     color: '#FF0000' },
  fb:         { name: 'Facebook',    color: '#1877F2' },
  google:     { name: 'Google',      color: '#4285F4' },
};

/* ───────── 擬似データ（姫っぽトーン） ───────── */
const MOCK_DATA = {
  tiktok: {
    topCategories: ['推し活', 'ASMR', 'メイクHowTo'],
    weeklyMinutes: 412,
    vibe: '深夜2時にFYP沼り',
  },
  ig: {
    storyOpenRate: 0.78,
    postedThisMonth: 4,
    vibe: 'カフェ写真と心の闇のバランス型',
  },
  spotify: {
    topGenres: ['シティポップ', 'Lo-Fi', 'K-POP'],
    nightLoop: 'Vaundy「怪獣の花唄」',
    moodScore: 0.62,
  },
  setlog: {
    livesThisYear: 7,
    topOshi: '推しA',
    vibe: '推しのためなら遠征も即決',
  },
  bereal: {
    streak: 18,
    avgPostHour: 23,
    vibe: '夜更かし族・部屋でゴロゴロ多め',
  },
  x: {
    repostTone: '共感系',
    nightTweetRatio: 0.61,
    vibe: '深夜の言語化が冴えるタイプ',
  },
  line: {
    avgReplyMin: 14,
    stampLove: 'ぴえん系',
  },
  linemusic: {
    topMood: '失恋・余韻',
  },
  applemusic: {
    heavyRotation: ['Ado', 'YOASOBI', '藤井 風'],
  },
  youtube: {
    topChannels: ['Vlog系', '美容', 'ゲーム実況'],
    avgDailyMinutes: 64,
  },
  fb: {
    friendsCount: 187,
    lastPost: '半年以上前',
  },
  google: {
    topSearches: ['週末 池袋 カフェ', '韓国コスメ おすすめ', '副業 在宅 高校生バレない'],
    youtubeCategories: ['美容', 'Vlog', 'カフェ巡り'],
    aiSummary: 'トレンドを能動的に取りに行く検索強者タイプ',
  },
};

/* ───────── ミドルウェア ───────── */
app.use(express.json());

/* ルート: index.html を読み込み、mock-client.js を自動注入して返す */
app.get('/', (req, res) => {
  const htmlPath = path.join(__dirname, 'public', 'index.html');
  fs.readFile(htmlPath, 'utf8', (err, html) => {
    if (err) return res.status(500).send('index.html を読めません');
    const injected = html.replace(
      '</body>',
      '<script src="/mock-client.js"></script>\n</body>'
    );
    res.type('html').send(injected);
  });
});

/* それ以外の静的ファイル(mock-client.js等) */
app.use(express.static(path.join(__dirname, 'public')));

/* ───────── モックOAuthページ ───────── */
app.get('/mock-auth/:provider', (req, res) => {
  const p = PROVIDERS[req.params.provider];
  if (!p) return res.status(404).send('unknown provider');
  res.type('html').send(`<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><title>${p.name} 連携（モック）</title>
<style>
  body{font-family:system-ui,sans-serif;background:linear-gradient(135deg,#FFF6FA,#FCEEF5);
    margin:0;height:100vh;display:flex;align-items:center;justify-content:center;color:#3D2536}
  .box{background:#fff;border-radius:24px;padding:32px 28px;box-shadow:0 12px 40px rgba(220,150,180,.2);text-align:center;max-width:320px}
  .badge{display:inline-block;background:${p.color};color:#fff;border-radius:50%;width:64px;height:64px;
    line-height:64px;font-weight:700;font-size:22px;margin-bottom:16px}
  h1{font-size:17px;margin:0 0 8px}
  p{font-size:13px;color:#7B5468;margin:6px 0 18px;line-height:1.6}
  .ok{background:#FF6B9D;color:#fff;border:0;border-radius:999px;padding:10px 24px;font-weight:600;cursor:pointer}
</style></head><body>
<div class="box">
  <div class="badge">${p.name[0]}</div>
  <h1>${p.name} と連携しました（モック）</h1>
  <p>これは開発用の擬似ログイン画面です。<br>実際のデータ取得は行っていません。</p>
  <button class="ok" onclick="window.close()">閉じる</button>
</div>
<script>setTimeout(()=>window.close(), 1500);</script>
</body></html>`);
});

/* ───────── モック取得データAPI ───────── */
app.get('/api/mock-data/:provider', (req, res) => {
  const id = req.params.provider;
  if (!PROVIDERS[id]) return res.status(404).json({ error: 'unknown provider' });
  res.json({
    provider: id,
    providerName: PROVIDERS[id].name,
    connected: true,
    fetchedAt: new Date().toISOString(),
    data: MOCK_DATA[id] || {},
    notice: 'これはモックデータです。実データではありません。',
  });
});

/* ヘルスチェック */
app.get('/healthz', (req, res) => res.json({ ok: true, site: 'himeppo' }));

app.listen(PORT, () => {
  console.log(`\n🌸 姫っぽ転生占い (mock) → http://localhost:${PORT}\n`);
});
