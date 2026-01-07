// server.js
require("dotenv").config();
const { WebSocketServer } = require("ws");
const { google } = require("googleapis");
const express = require("express");
const path = require("path");

// ===== 環境変数 =====
const {
  CLIENT_ID,
  CLIENT_SECRET,
  YT_REFRESH_TOKEN,
  YT_LIVE_CHAT_ID,
  WS_PORT = 8080,
  HTTP_PORT = 3000,
} = process.env;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error("CLIENT_ID / CLIENT_SECRET が .env にありません");
  process.exit(1);
}
if (!YT_REFRESH_TOKEN) {
  console.error("YT_REFRESH_TOKEN が .env にありません");
  process.exit(1);
}
if (!YT_LIVE_CHAT_ID) {
  console.error("YT_LIVE_CHAT_ID が .env にありません");
  process.exit(1);
}

// ===== OAuth2 クライアント =====
const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  "urn:ietf:wg:oauth:2.0:oob"
);

oauth2Client.setCredentials({
  refresh_token: YT_REFRESH_TOKEN,
});

const youtube = google.youtube({
  version: "v3",
  auth: oauth2Client,
});

// ===== HTTP サーバー（penguin_overlay.html を配信） =====
const app = express();
app.use(express.static(__dirname));

app.listen(HTTP_PORT, () => {
  console.log(
    `Overlay Web Server running -> http://127.0.0.1:${HTTP_PORT}/penguin_overlay.html`
  );
});

// ===== WebSocket サーバー =====
const wss = new WebSocketServer({ port: Number(WS_PORT) });

wss.on("listening", () => {
  console.log(`WebSocket サーバー起動: ws://127.0.0.1:${WS_PORT}`);
});

wss.on("connection", (ws) => {
  console.log("WebSocket: クライアント接続");
  ws.on("close", () => console.log("WebSocket: クライアント切断"));
});

function broadcast(obj) {
  const json = JSON.stringify(obj);
  for (const client of wss.clients) {
    if (client.readyState === 1) client.send(json);
  }
}

// ===== YouTube Live Chat ポーリング =====
const seenMessageIds = new Set();
const MIN_INTERVAL = 3000;
let currentInterval = MIN_INTERVAL;

async function pollOnce() {
  try {
    const res = await youtube.liveChatMessages.list({
      liveChatId: YT_LIVE_CHAT_ID,
      part: "id,snippet,authorDetails",
      maxResults: 200,
    });

    const items = res.data.items || [];

    currentInterval = Math.max(
      res.data.pollingIntervalMillis || MIN_INTERVAL,
      MIN_INTERVAL
    );

    for (const item of items) {
      if (!item || !item.id) continue;
      if (seenMessageIds.has(item.id)) continue;
      seenMessageIds.add(item.id);

      const snippet = item.snippet || {};
      const authorDetails = item.authorDetails || {};

      const message = snippet.displayMessage || "";
      const author = authorDetails.displayName || "unknown";

      if (!message) continue;

      let color = "#ffffff";
      const payload = { message, author, color };
      broadcast(payload);
      console.log("SEND:", payload);
    }

    setTimeout(pollOnce, currentInterval);
  } catch (err) {
    const msg =
      err?.response?.data?.error?.message ||
      err?.message ||
      String(err);
    console.error("liveChat API error:", msg);

    currentInterval = Math.min(currentInterval * 2, 60_000);
    setTimeout(pollOnce, currentInterval);
  }
}

// ===== 起動 =====
console.log("YouTube Live Chat 取得開始 (liveChatId =", YT_LIVE_CHAT_ID, ")");
pollOnce();

// 念のため例外もログに出す
process.on("uncaughtException", (err) => {
  console.error("uncaughtException:", err);
});
process.on("unhandledRejection", (reason) => {
  console.error("unhandledRejection:", reason);
});
