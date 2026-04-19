const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors({ origin: "https://WOVY.github.io" }));

const CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

app.get("/auth", (req, res) => {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    scope: "repo,user",
    state: Math.random().toString(36).slice(2),
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

app.get("/callback", async (req, res) => {
  const { code } = req.query;
  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code }),
  });
  const data = await response.json();
  const token = data.access_token;

  const script = token
    ? `<script>
        window.opener.postMessage(
          'authorization:github:success:${JSON.stringify({ token, provider: "github" })}',
          'https://WOVY.github.io'
        );
        window.close();
       </script>`
    : `<script>
        window.opener.postMessage('authorization:github:error:token exchange failed', 'https://WOVY.github.io');
        window.close();
       </script>`;

  res.send(script);
});

app.listen(process.env.PORT || 3000);
