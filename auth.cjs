const { randomInt, randomUUID } = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync("accounts.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS accounts(phone TEXT PRIMARY KEY, id TEXT UNIQUE); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, id TEXT, expires INTEGER)",
);
const attempts = new Map(),
  recent = [];
const {
  TWILIO_ACCOUNT_SID: sid,
  TWILIO_AUTH_TOKEN: key,
  TWILIO_VERIFY_SERVICE_SID: service,
} = process.env;
const live = !!(sid && key && service);
if (!live && (sid || key || service)) throw Error("Incomplete Twilio settings");
async function verify(phone, code) {
  const r = await fetch(
    "https://verify.twilio.com/v2/Services/" +
      service +
      (code ? "/VerificationCheck" : "/Verifications"),
    {
      method: "POST",
      headers: {
        Authorization:
          "Basic " + Buffer.from(sid + ":" + key).toString("base64"),
      },
      body: new URLSearchParams({
        To: "+91" + phone,
        ...(code ? { Code: code } : { Channel: "sms" }),
      }),
      signal: AbortSignal.timeout(12000),
    },
  );
  if (!r.ok) throw Error();
  return (await r.json()).status === (code ? "approved" : "pending");
}
module.exports = async function auth(action, req, res, { phone, code }) {
  const token = req.headers.cookie?.match(/(?:^|; )ll=([a-f0-9-]+)/)?.[1] || "";
  const now = Date.now();
  const account = db
    .prepare(
      "SELECT accounts.id, phone FROM sessions JOIN accounts USING(id) WHERE token=? AND expires>?",
    )
    .get(token, now);
  const cookie = (v) =>
    res.setHeader(
      "Set-Cookie",
      "ll=" +
        v +
        "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
        (v ? 604800 : 0),
    );
  if (action === "session") return { account, live };
  if (action === "logout") {
    db.prepare("DELETE FROM sessions WHERE token=?").run(token);
    cookie("");
    return {};
  }
  if (typeof phone !== "string" || /\D/.test(phone) || phone.length !== 10)
    return {
      error: "Enter a 10-digit Indian mobile number using digits only (no +91 or spaces).",
    };
  if (!/^[6-9]/.test(phone))
    return { error: "Indian mobile numbers must start with 6, 7, 8, or 9." };
  const old = attempts.get(phone);
  if (action === "send") {
    while (recent.length && recent[0] < now - 3600000) recent.shift();
    if (old && now - old.time < 30000)
      return { error: "Please wait 30 seconds before requesting another code." };
    if (recent.length >= 20)
      return {
        error: "Too many verification requests right now. Please try again later.",
      };
    recent.push(now);
    const challenge = {
      time: now,
      left: 5,
      code: String(randomInt(100000, 1000000)),
    };
    attempts.set(phone, challenge);
    if (live && !(await verify(phone))) throw Error();
    return live ? {} : { demo: challenge.code };
  }
  if (action !== "check" || !old)
    return {
      error: "No active code found for this number. Request a new verification code.",
    };
  if (now - old.time > 300000)
    return { error: "This verification code has expired. Request a new one." };
  if (old.left <= 0)
    return {
      error: "Too many incorrect attempts. Request a new verification code.",
    };
  old.left--;
  if (typeof code !== "string" || !/^\d{6}$/.test(code))
    return { error: "Enter all 6 digits of the verification code." };
  if (
    !(live ? await verify(phone, code) : code === old.code) ||
    attempts.get(phone) !== old
  )
    return {
      error: "Incorrect verification code. Check the 6-digit code and try again.",
    };
  attempts.delete(phone);
  const identity = (live ? "sms:" : "demo:") + phone;
  db.prepare("INSERT OR IGNORE INTO accounts VALUES(?,?)").run(
    identity,
    randomUUID(),
  );
  const { id } = db
    .prepare("SELECT id FROM accounts WHERE phone=?")
    .get(identity);
  const next = randomUUID();
  db.prepare("DELETE FROM sessions WHERE token=? OR expires<=?").run(
    token,
    now,
  );
  db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
    next,
    id,
    now + 604800000,
  );
  cookie(next);
  return { account: { id, phone: identity } };
};
