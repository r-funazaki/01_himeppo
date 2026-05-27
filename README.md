# 姫っぽ転生占い｜魂の鑑定書 (Node.js モック)

シングルHTMLで動く診断アプリ「姫っぽ転生占い」を、Node.js + Express でローカル配信するモック環境です。

## ディレクトリ構成

```
01_himeppo_mock/
├── package.json
├── server.js              # Express サーバー (ポート 3001)
├── public/
│   └── index.html         # オリジナルの診断アプリ本体
├── .gitignore
└── README.md
```

## 必要環境

- Node.js v18 以上
- npm

## セットアップ

```bash
# 依存関係インストール
npm install

# サーバー起動
npm start
```

起動後、ブラウザで以下を開く:

```
http://localhost:3001
```

## 提供エンドポイント

| メソッド | パス               | 内容                                       |
| -------- | ------------------ | ------------------------------------------ |
| GET      | `/`                | 診断アプリ本体 (`public/index.html`)       |
| GET      | `/api/health`      | サーバーヘルスチェック                     |
| POST     | `/api/sns/connect` | SNS連携モック (`{ id: 'tiktok' }` 等を受領) |
| POST     | `/api/result`      | 診断結果保存ダミー                         |

## 主な機能 (フロントのみで完結)

- 15問の診断
- SNS連携 UI (TikTok / Instagram / Spotify / X / LINE 等 12種)
- 8種類のお姫さまタイプ判定
- 自己紹介テンプレ コピペ機能

## カスタマイズ

- ポート変更: `PORT=8080 npm start`
- HTML編集: `public/index.html` を直接編集
- キャッシュ無効化済み (リロードで即反映)

## ライセンス

ISC
