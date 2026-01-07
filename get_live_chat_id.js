require("dotenv").config();
const { google } = require("googleapis");

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REFRESH_TOKEN = process.env.YT_REFRESH_TOKEN;

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  "urn:ietf:wg:oauth:2.0:oob"
);

oauth2Client.setCredentials({
  refresh_token: REFRESH_TOKEN
});

async function getLiveChatId() {
  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

  const res = await youtube.liveBroadcasts.list({
    part: ["snippet", "contentDetails"],
    broadcastStatus: "active"
  });

  if (res.data.items.length === 0) {
    console.log("⚠ ライブ配信が見つかりません（ライブ中ですか？）");
    return;
  }

  const live = res.data.items[0];
  const liveChatId = live.snippet.liveChatId;

  console.log("🎯 liveChatId:", liveChatId);
}

getLiveChatId().catch(console.error);
