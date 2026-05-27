/**
 * 姫っぽ転生占い｜魂の鑑定書 - モックサーバー
 *
 * 起動:
 *   npm install
 *   npm start
 *
 * ブラウザで http://localhost:3001 を開く
 */

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// 静的ファイル配信 (public/index.html を含む)
app.use(express.static(path.join(__dirname, 'public'), {
  // index.html を / でも返す
  index: 'index.html',
  // CSS/JS が更新されたときにキャッシュさせない (モック用途)
  etag: false,
  lastModified: false,
  maxAge: 0,
  setHeaders: (res) => {
    res.set('Cache-Control', 'no-store');
  }
}));

// JSON 受け取れる用 (将来 API 化したいとき用に保険)
app.use(express.json());

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', site: 'himeppo-tensei-uranai', timestamp: new Date().toISOString() });
});

// SNS 連携のモック API (本HTMLはフロントだけで動くがダミーを置いておく)
app.post('/api/sns/connect', (req, res) => {
  const { id } = req.body || {};
  res.json({ ok: true, id: id || 'unknown', connectedAt: Date.now() });
});

// 診断結果保存のダミー
app.post('/api/result', (req, res) => {
  console.log('[diagnosis result]', req.body);
  res.json({ ok: true, savedAt: new Date().toISOString() });
});

// ルートに当たらないものは index.html にフォールバック
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('=================================================');
  console.log('  姫っぽ転生占い - モックサーバー起動');
  console.log(`  http://localhost:${PORT}`);
  console.log('=================================================');
});
