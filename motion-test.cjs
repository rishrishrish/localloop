const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const reducedMotion of ["reduce", "no-preference"]) {
      const p = await b.newPage({
        viewport: { width: 320, height: 765 },
        reducedMotion,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto("file://" + __dirname + "/index.html");
      await require("./offline-member.cjs")(p);
      await p.evaluate(() => {
        switchMode();
        go(2);
      });
      await p.waitForTimeout(300);
      for (const page of [2, 1]) {
        const result = await p.evaluate(async (page) => {
          const dock = $(".navDock");
          dock.querySelector('[data-page="' + page + '"]').click();
          const rail = $(".queueTabs"),
            tabs = rail.querySelectorAll("button");
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          for (const i of [1, 0, 2, tabs.length - 1]) {
            tabs[i].click();
            await wait(55);
          }
          const bar = $(".tab-indicator"),
            animating = bar.getAnimations().length > 0;
          await wait(450);
          const r = bar.getBoundingClientRect(),
            t = tabs[tabs.length - 1].getBoundingClientRect();
          return [
            dock === $(".navDock"),
            rail === $(".queueTabs"),
            animating,
            Math.abs(r.left - t.left) < 1,
            t.right <= innerWidth + 1,
            !$(".skeleton-ledger"),
          ];
        }, page);
        console.log(reducedMotion, page, result);
        assert.deepEqual(result, [
          true,
          true,
          reducedMotion === "no-preference",
          true,
          true,
          true,
        ]);
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
