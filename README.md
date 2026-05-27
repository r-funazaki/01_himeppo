# 姫っぽ転生占い - Node.js モック

魂の鑑定書シリーズ Site1。Express ベースのローカル開発用モックサーバ。

## 起動方法

```bash
npm install
npm start
```

→ http://localhost:3001 を開く

開発時はファイル変更を自動再起動：

```bash
npm run dev
```

ポートを変えたい場合：

```bash
PORT=4001 npm start
```

## 構成

```
site1_himeppo/
├── package.json
├── server.js           # Expressサーバ + OAuth/SNSモックAPI
├── README.md
└── public/
    └── index.html      # 元のSPA(そのまま配置)
```

## エンドポイント

| メソッド | パス | 説明 |
|---|---|---|
| GET | `/` | SPA本体配信。SNS連携URLを実行時に自前OAuthモックへ書き換えて返す |
| GET | `/api/oauth/:provider/start` | 模擬OAuth同意画面 |
| GET | `/api/oauth/:provider/callback` | コールバック。`window.opener` へ `postMessage` で連携完了通知して自動で閉じる |
| GET | `/api/sns/providers` | 利用可能プロバイダ一覧 |
| GET | `/api/sns/:provider/profile` | 連携済モックプロフィール |
| POST | `/api/diagnosis/log` | 診断結果ログ受け取り（任意） |

`:provider` には `tiktok` / `ig` / `spotify` / `setlog` / `bereal` / `x` / `line` / `linemusic` / `applemusic` / `youtube` / `fb` / `google` が入る。

## 動作の流れ

1. ユーザーがSNSアイコンをタップ
2. `window.open()` で `/api/oauth/:provider/start` を別ウィンドウで開く
3. 模擬同意画面で「許可して続行」をクリック
4. `/api/oauth/:provider/callback` へリダイレクト
5. `window.opener.postMessage()` で親ウィンドウに連携完了を通知
6. 子ウィンドウは自動で閉じる
7. 元のフロントでSNSアイコンが「連携済」表示に切り替わる

> **注意**: 元HTMLのフロント側は `setTimeout` で連携完了をシミュレートしている部分があります。
> よりリアルな挙動が必要な場合は `window.addEventListener('message', ...)` でコールバックを受ける実装に
> 差し替えてください（必要なら別途パッチを当てる方針も可）。

## カスタマイズポイント

`server.js` の `SNS_PROVIDERS` を変更するとモックユーザー名・色などを調整できる。
本物のOAuth・API応答を再現したい場合はここに JSON ペイロードを足す。
