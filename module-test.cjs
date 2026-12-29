const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(11000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const fill = (n, v) => p.fill("[name=" + n + "]", v);
    await p.goto(process.env.LOOP_URL || "http://127.0.0.1:4178/");
    const state = await p.evaluate(() =>
      fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      }).then((r) => r.json()),
    );
    assert(!state.live);
    await click("Sign up");
    const number = "98" + String(Date.now()).slice(-8);
    await fill("phone", number);
    await click("Get verification code");
    const code = await p.locator(".sample strong").innerText();
    await fill("code", code);
    await click("Verify & continue");
    await fill("name", "Mira Test");
    await click("Set address later");

    await p.waitForSelector(".navDock");
    for (const tab of await p.locator(".navDock button").all()) {
      await tab.click();
      await p.waitForTimeout(200);
    }
    await p.reload();
    await p.waitForSelector(".navDock");
    console.log(
      await p.innerText("header"),
      await p.innerText("main").then((x) => x.slice(0, 80)),
    );
    assert.equal(await p.evaluate(() => typeof switchMode), "undefined");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
