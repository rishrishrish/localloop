const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(26000);
    p.on("pageerror", console.error);
    const calls = [];
    await p.route("**/api/chat", async (route) => {
      const payload = route.request().postDataJSON();
      calls.push(payload);
      const data = process.env.LIVE_REPLY
        ? await require("./services.cjs").reply(payload)
        : {
            text: "Sorry the food arrived cold. Would you prefer a replacement?",
          };
      console.log(data.text || data.error);
      await route.fulfill({ json: data });
    });
    await p.goto(process.env.LOOP_URL || "http://127.0.0.1:4178");
    await require("./offline-member.cjs")(p);
    await p.evaluate(() => {
      connect(0);
      db.threads[idx].state = 3;
      inbox();
    });
    await p.click(".issueBar button");
    await p.fill(
      ".issueForm textarea",
      "The packaging was torn and my food arrived cold.",
    );
    await p.setInputFiles(".photos", "assets/2.jpg");
    await p.click(".issueForm .primary");
    await p.waitForSelector(".aiMark");
    await p.fill("#msg", "Can you replace it instead of giving me a refund?");
    await p.click(".compose .primary");
    await p.waitForFunction(
      () => document.querySelectorAll(".aiMark").length === 2,
    );
    assert.equal(calls[0].issue.photoCount, 1);
    assert.equal(calls[1].history.length, 3);
    assert(!JSON.stringify(calls).includes("blob:"));
    await p.screenshot({ path: "/tmp/ll-issue-replies.png" });
    await p.evaluate(() => {
      switchMode();
      go(1);
    });
    await p.fill("#msg", "Would a fresh order in half an hour work?");
    await p.click(".compose .primary");
    await p.waitForFunction(
      () => document.querySelectorAll(".aiMark").length === 3,
    );
    assert.equal(calls[2].respondAs, 0);
    console.log("Issue conversation passed");
  } finally {
    await b.close();
  }
})();
