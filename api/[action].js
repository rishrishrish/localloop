const { createHmac, randomInt, timingSafeEqual } = require("node:crypto");
const sign = (s) =>
  createHmac("sha256", process.env.SESSION_SECRET)
    .update(s)
    .digest("base64url");
function read(req, key) {
  const value = (req.headers.cookie || "")
    .split(/;\s*/)
    .find((v) => v.startsWith(key + "="))
    ?.slice(key.length + 1);
  if (!value) return;
  const [data, sig] = value.split(".");
  const check = Buffer.from(sign(data));
  if (
    !sig ||
    Buffer.byteLength(sig) !== check.length ||
    !timingSafeEqual(Buffer.from(sig), check)
  )
    return;
  const obj = JSON.parse(Buffer.from(data, "base64url").toString());
  if (obj.until > Date.now()) return obj;
}
function cookie(key, body, ttl) {
  const data = Buffer.from(
    JSON.stringify({ ...body, until: Date.now() + ttl * 1000 }),
  ).toString("base64url");
  return (
    key +
    "=" +
    data +
    "." +
    sign(data) +
    "; Max-Age=" +
    ttl +
    "; Path=/api; HttpOnly; Secure; SameSite=Strict"
  );
}
const limits = new Map();
function allowed(req, kind, limit) {
  const key = kind + ":" + req.headers["x-real-ip"];
  const now = Date.now();
  if (limits.size > 4000)
    for (const [k, v] of limits) if (v.exp < now) limits.delete(k);
  if (!limits.has(key) || limits.get(key).exp < now)
    limits.set(key, { n: 0, exp: now + 60000 });
  return ++limits.get(key).n <= limit;
}
function auth(action, req, res, { phone, code }) {
  if (action === "session")
    return { live: false, account: read(req, "ll")?.account };
  if (action === "logout") {
    res.setHeader("Set-Cookie", [cookie("ll", {}, 0), cookie("otp", {}, 0)]);
    return {};
  }
  if (!/^[6-9]\d{9}$/.test(phone))
    return { error: "Enter a 10-digit demo number." };
  if (action === "send") {
    const demo = String(randomInt(100000, 1000000));
    res.setHeader("Set-Cookie", cookie("otp", { phone, code: demo }, 300));
    return { demo };
  }
  const old = read(req, "otp");
  if (!old || old.phone !== phone)
    return { error: "Code expired. Request a new one." };
  if (old.code !== code)
    return { error: "Incorrect verification code. Try again." };
  const account = { phone: "demo:" + phone, id: sign("demo:" + phone) };
  res.setHeader("Set-Cookie", [
    cookie("ll", { account }, 604800),
    cookie("otp", {}, 0),
  ]);
  return { account };
}
const { reply, extractDraft } = require("../services.cjs");
module.exports = async function (req, res) {
  const host = req.headers.host;
  res.setHeader("Cache-Control", "no-store");
  const end = (code, data = "") => {
    res.statusCode = code;
    res.end(data);
  };
  if (!allowed(req, "all", 100)) return end(429);
  if (req.method === "GET" && req.url.startsWith("/api/place?")) {
    const params = new URLSearchParams(req.url.slice(11));
    const q = params.get("q")?.trim();
    const lat = Number(params.get("lat")),
      lon = Number(params.get("lon"));
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180) || q?.length > 130)
      return end(400);
    const url = new URL(
      q ? "https://photon.komoot.io/api/" : "https://photon.komoot.io/reverse",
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
  const path = req.url.split("?")[0].slice(1);
  const action = path.match(/^api\/(session|send|check|logout)$/)?.[1];
  if (
    (!action && path !== "api/chat" && path !== "api/draft") ||
    req.method !== "POST"
  )
    return end(404);
  if (
    req.headers.origin !== "https://" + host ||
    req.headers["content-type"] !== "application/json"
  )
    return end(403);
  res.setHeader("Content-Type", "application/json");
  try {
    const body =
      typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    if (body.length > 100000) return end(413);
    if (!allowed(req, action || "ai", action === "send" ? 6 : 25))
      return end(
        429,
        JSON.stringify({ error: "Please wait a minute and retry." }),
      );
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
};
