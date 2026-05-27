# 姫っぽ転生占い — Node.js モックサーバ

開発／デモ用の最小モック。SNS／音楽サービス連携を外部に飛ばさず、ローカルで擬似ログイン＋擬似データ取得を完結させる。

## ファイル構成

```
01_himeppo_mock/
├── package.json              依存（express のみ）
├── server.js                 静的配信＋モックエンドポイント
├── public/
│   ├── index.html            プロトタイプ本体（無改変）
│   └── mock-client.js        window.open を横取りしてモックOAuthへ飛ばす
└── README.md                 このファイル
```

## 起動

```bash
cd 01_himeppo_mock
npm install
npm start                    # http://localhost:3001
PORT=4001 npm start          # ポート変更
npm run dev                  # node --watch で変更時に自動再起動
```

## エンドポイント

| メソッド | パス | 用途 |
|---|---|---|
| GET | `/` | `index.html` を配信。末尾に `mock-client.js` を自動注入 |
| GET | `/mock-auth/:provider` | 擬似OAuth画面（1.5秒後に自動クローズ） |
| GET | `/api/mock-data/:provider` | 擬似的に取得した投稿／視聴データを JSON で返す |
| GET | `/healthz` | ヘルスチェック |

`:provider` は `tiktok / ig / spotify / setlog / bereal / x / line / linemusic / applemusic / youtube / fb / google` のいずれか。

## 動作フロー

1. ブラウザで `/` を開く
2. 「SNS／音楽サービスを連携」枠のアイコンをタップ
3. 既存コードは `window.open('https://外部URL')` を呼ぶが、`mock-client.js` がこれを横取りし `/mock-auth/google`（など）に書き換え
4. 別タブで「Google と連携しました（モック）」画面が表示され、1.5秒後に自動で閉じる
5. メインタブに戻ると 700ms後に既存ロジックが `connected[id] = true` を立て「✓ 連携済」表示
6. 並行して `mock-client.js` が `/api/mock-data/:provider` を fetch し、結果を `window.__mockActivity[provider]` に保存（右下にトーストも表示）

## 取得した擬似データを診断結果に使いたい場合

現在 `index.html` の診断ロジックは `connected[id]` のブール値しか見ていない。`window.__mockActivity[provider].data` の中身（例: Google の `topSearches`）を結果画面の説明文に差し込みたい場合は、`computeAndShow()` 付近で `window.__mockActivity` を参照する処理を足してください。

## 重要

- これは **演出用モック** です。実際の OAuth フローや外部API呼び出しは一切行いません。
- `mock-client.js` は `localhost / 127.0.0.1` でのみ有効。本番ホストでは no-op。
- 注入される `<script>` タグはサーバ側で動的に挿入しているだけなので、`public/index.html` 自体は無改変のまま残ります。
