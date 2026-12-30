const http = require("node:http"),
  fs = require("node:fs");
process.chdir(__dirname);
const auth = require("./auth.cjs");
const host = "127.0.0.1:4178";
const types = {
  css: "text/css",
  js: "text/javascript",
  html: "text/html",
  jpg: "image/jpeg",
  svg: "image/svg+xml",
  woff2: "font/woff2",
};
// An extraction can suggest form values, never submit an order.
const {reply,extractDraft}=require("./services.cjs");
http
  .createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const end = (code, data = "") => {
      res.statusCode = code;
      res.end(data);
    };
    if (req.headers.host !== host) return end(403);
    if (req.method === "GET" && req.url.startsWith("/api/place?")) {
      const params = new URLSearchParams(req.url.slice(11));
      const q = params.get("q")?.trim();
      const lat = Number(params.get("lat")),
        lon = Number(params.get("lon"));
      if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180) || q?.length > 130)
        return end(400);
      const url = new URL(
        q
          ? "https://photon.komoot.io/api/"
          : "https://photon.komoot.io/reverse",
      );
      url.search = new URLSearchParams({
        lat,
        lon,
        lang: "en",
        ...(q ? { q, limit: 5, countrycode: "IN" } : {}),
      });
      try {
        const result = await fetch(url, { signal: AbortSignal.timeout(6500) });
        if (!result.ok) return end(502);
        res.setHeader("Content-Type", "application/json");
        return end(200, JSON.stringify(await result.json()));
      } catch {
        return end(502);
      }
    }
    let path = req.url === "/" ? "index.html" : req.url.slice(1);
    if (
      req.method === "GET" &&
      /^(index\.html|style\.css|join\.js|journeys\.js|support\.js|shops\.js|leaflet\.(css|js)|language\.js|icons\.js|app\.js|assets\/[\w-]+\.(jpg|svg|woff2))$/.test(
        path,
      )
    ) {
      res.setHeader("Content-Type", types[path.split(".").pop()]);
      return fs.readFile(path, (err, data) =>
        err ? end(404) : end(200, data),
      );
    }
    const action = path.match(/^api\/(session|send|check|logout)$/)?.[1];
    if (
      (!action && path !== "api/chat" && path !== "api/draft") ||
      req.method !== "POST"
    )
      return end(404);
    if (
      req.headers.origin !== "http://" + host ||
      req.headers["content-type"] !== "application/json"
    )
      return end(403);
    res.setHeader("Content-Type", "application/json");
    try {
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 100000) return end(413);
      }
      if (action)
        return end(
          200,
          JSON.stringify(await auth(action, req, res, JSON.parse(body))),
        );
      const session = await auth("session", req, res, {});
      if (!session.account)
        return end(401, JSON.stringify({ error: "Sign in to chat." }));
      const out = await (path === "api/draft" ? extractDraft : reply)(
        {...JSON.parse(body),respondAs:1},
      );
      end(out.error ? 502 : 200, JSON.stringify(out));
    } catch (e) {
      console.error(e.cause?.code || e.name);
      end(
        502,
        JSON.stringify({
          error: action
            ? "Verification unavailable. Please retry."
            : "Your message is saved. We couldn’t get a reply this time.",
        }),
      );
    }
  })
  .listen(4178, "127.0.0.1", () => console.log("LocalLoop http://" + host));
