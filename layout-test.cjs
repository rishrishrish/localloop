const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ reducedMotion: "reduce" });
    for (const width of [320, 390, 500, 740, 768, 980, 1360]) {
      await p.setViewportSize({ width, height: 800 });
      await p.goto("file://" + __dirname + "/index.html");
      await p.waitForSelector(".guestNav");
      await p.evaluate(() => document.fonts.ready);
      if ([320, 390, 768].includes(width))
        await p
          .locator("header")
          .screenshot({ path: "/tmp/guest" + width + ".png" });
      assert(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        "guest " + width,
      );
      await require("./offline-member.cjs")(p);
      let previous;
      for (const tab of [1, 2]) {
        await p.evaluate((tab) => go(tab), tab);
        await p.waitForSelector(".customerWelcome");
        await p.waitForTimeout(350);
        const current = await p.evaluate(() =>
          [
            ".deskTitle h2",
            ".customerWelcome img",
            ".customerWelcome p",
            ".customerWelcome button",
            "#siteFooter",
          ].map((selector) => {
            const el = document.querySelector(selector),
              r = el.getBoundingClientRect();
            return [
              Math.round(r.top),
              Math.round(r.height),
              selector.includes("img") ? r.width : 0,
              getComputedStyle(el).fontSize,
            ];
          }),
        );
        console.log(width, tab, JSON.stringify(current));
        if (width === 390)
          await p.screenshot({ path: "/tmp/lltab" + tab + ".png" });
        assert(current.at(-1)[1] > 0);
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth),
          "member " + width,
        );
        if (previous) assert.deepEqual(current, previous);
        previous = current;
      }
    }
  } finally {
    await b.close();
  }
})();
