# YT-Live-Chat-Overlay

YouTubeライブ配信のチャットをOBSなどでオーバーレイ表示するためのツール。

## 機能

- YouTubeライブチャットのリアルタイム取得
- WebSocket経由でオーバーレイに配信
- カスタマイズ可能なオーバーレイHTML

## 必要なもの

- Node.js 18+
- Google Cloud Console プロジェクト（YouTube Data API v3 有効化）
- OBSなどの配信ソフト

## セットアップ

### 1. リポジトリのクローン

```bash
git clone https://github.com/slime08/YT-Live-Chat-Overlay.git
cd YT-Live-Chat-Overlay
```

### 2. 依存パッケージのインストール

```bash
npm install
```

### 3. Google Cloud Console の設定

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクトを作成
2. YouTube Data API v3 を有効化
3. OAuth 2.0 クライアントIDを作成（デスクトップアプリ）
4. CLIENT_ID と CLIENT_SECRET を取得

### 4. 環境変数の設定

```bash
cp .env.example .env
# .env を編集
```

### 5. トークンの取得

```bash
node get_token.js
# ブラウザで認証し、refresh_token を .env に設定
```

### 6. Live Chat ID の取得

```bash
node get_live_chat_id.js
# 配信中のLive Chat IDを .env に設定
```

## 使い方

### サーバー起動

```bash
node server.js
```

### OBSでの設定

1. ブラウザソースを追加
2. URL: `http://127.0.0.1:3000/penguin_overlay.html`
3. 幅・高さを配信に合わせて設定

## ファイル構成

```
YT-Live-Chat-Overlay/
├── server.js              # メインサーバー
├── get_token.js           # OAuth トークン取得
├── get_live_chat_id.js    # Live Chat ID 取得
├── penguin_overlay.html   # オーバーレイHTML
├── comments-overlay.html  # シンプルなコメントオーバーレイ
└── .env.example           # 環境変数テンプレート
```

## ライセンス

MIT License
