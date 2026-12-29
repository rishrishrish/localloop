const fs = require("node:fs");
fs.mkdirSync("public", { recursive: true });
for (const file of [
  "assets",
  "index.html",
  "app.js",
  "shops.js",
  "join.js",
  "journeys.js",
  "support.js",
  "icons.js",
  "leaflet.css",
  "leaflet.js",
  "style.css",
])
  fs.cpSync(file, "public/" + file, { recursive: true });
