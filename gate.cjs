const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(4000);
    p.on("pageerror", console.error);
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await p.goto(process.env.LOOP_URL || "http://127.0.0.1:4178/");
    await p.waitForSelector(".guestNav");
    assert(
      !(await p
        .locator("nav")
        .getByText(/Chats|Bookings/)
        .count()),
    );
    assert.equal(
      await p.evaluate(
        async () =>
          (
            await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: "{}",
            })
          ).status,
      ),
      401,
    );
    assert(!(await p.evaluate(async () => (await api("session")).live)));
    await p.screenshot({ path: "/tmp/guest.png" });
    await click("Chat");
    await click("Close");
    await click("Fresh Basket");
    await p.click('[aria-label^="Add Bananas"]');
    await p.click("#review");
    await click("Get verification code");
    await p.waitForSelector(".fieldHint");
    await p.fill("[name=phone]", "98" + String(Date.now()).slice(-8));
    await click("Get verification code");
    await p.fill("[name=code]", await p.innerText(".sample strong"));
    await click("Verify & continue");
    await p.fill("[name=name]", "Demo");
    await click("Close");
    await p.screenshot({ path: "/tmp/notice.png" });
    await click("Keep editing");
    assert.equal(await p.inputValue("[name=name]"), "Demo");
    await click("Set address later");
    assert.match(await p.inputValue("#detail"), /Bananas/);
    await click("Close");
    await p.screenshot({ path: "/tmp/chat.png" });
    await p.click(".prompt");
    assert(await p.inputValue("#msg"));
    await p.setViewportSize({ width: 1360, height: 900 });
    await click("Explore");
    await p.screenshot({ path: "/tmp/wide.png" });
    console.log("gate ok");
  } finally {
    await b.close();
  }
})();
