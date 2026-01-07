// server_unified.js
const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");
const path = require("path");

const app = express();
const server = http.createServer(app);

// 静的ファイル（penguin_overlay.html など）を配信
app.use(express.static(__dirname));

// WebSocket サーバー（同じポート）
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  console.log("WS client connected");
  ws.send(JSON.stringify({ message: "WS OK" }));
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log("Server UP:", "http://127.0.0.1:" + PORT + "/penguin_overlay.html");
});
