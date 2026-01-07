// get_token.js
require("dotenv").config();
const fs = require("fs");
const readline = require("readline");
const { google } = require("googleapis");

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = "urn:ietf:wg:oauth:2.0:oob";

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error("CLIENT_ID / CLIENT_SECRET が .env にありません");
  process.exit(1);
}

const oAuth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

const SCOPES = ["https://www.googleapis.com/auth/youtube.readonly"];

const authUrl = oAuth2Client.generateAuthUrl({
  access_type: "offline",
  scope: SCOPES,
  prompt: "consent",
});

console.log("➡ このURLを開いてGoogleログインしてください:\n");
console.log(authUrl);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
rl.question("\nログイン後に表示された「認証コード」を貼り付けてください: ", async (code) => {
  try {
    const { tokens } = await oAuth2Client.getToken(code);
    console.log("\n=== 取得した Token ===");
    console.log(tokens);

    fs.writeFileSync(
      "oauth_tokens.json",
      JSON.stringify(tokens, null, 2)
    );
    console.log("\n保存しました → oauth_tokens.json\n");

    rl.close();
  } catch (err) {
    console.error("Error retrieving access token", err);
  }
});
