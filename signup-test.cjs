const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(11000);
    p.on("pageerror", (e) => console.log("error", e.message));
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
    if (process.env.OWNER_FIRST) await click("Shop owner");
    const number = "98" + String(Date.now()).slice(-8);
    await fill("phone", number);
    await click("Get verification code");
    const code = await p.locator(".sample strong").innerText();
    await fill("code", "000000");
    await click("Verify & continue");
    await p
      .getByText(/Incorrect (verification )?code/i, { exact: false })
      .waitFor();
    await fill("code", code);
    await click("Verify & continue");
    await fill("name", "Mira Test");
    if (!process.env.OWNER_FIRST) await click("Choose delivery location");
    async function address() {
      await p.locator("#streetMap").click({ position: { x: 140, y: 140 } });
      await p.waitForTimeout(1100);
      await p.screenshot({ path: "/private/tmp/localmap.png" });
      await click("Use this pin");
      await fill("unit", "12");
      await fill("street", "Indiranagar");
      await fill("post", "560038");
      await click("Save address");
    }
    if (!process.env.OWNER_FIRST) {
      await address();
      await click("Business");
    }
    await fill("email", "mira@example.org");
    await click("Continue to shop details");
    await fill("business", "Mira Market");
    await fill("description", "Fresh produce");
    await p.setInputFiles(".photos", "assets/1.jpg");
    await p.setInputFiles(".brochure", "assets/2.jpg");
    await p.locator("input.qrFile").setInputFiles({
      name: "mock.png",
      mimeType: "image/png",
      buffer: await p
        .evaluate(() => {
          const c = qrcode(0, "M");
          c.addData("Test only");
          c.make();
          const el = document.createElement("canvas");
          el.width = el.height = 300;
          const ctx = el.getContext("2d");
          ctx.fillStyle = "white";
          ctx.fillRect(0, 0, 300, 300);
          ctx.fillStyle = "black";
          for (let i = 0; i < c.getModuleCount(); i++)
            for (let j = 0; j < c.getModuleCount(); j++)
              if (c.isDark(i, j))
                ctx.fillRect(40 + j * 10, 40 + i * 10, 10, 10);
          return el.toDataURL().split(",")[1];
        })
        .then((x) => Buffer.from(x, "base64")),
    });
    await p.waitForSelector("#qrPreview img");
    await click("Choose shop location");
    await address();
    await p.getByText("We’ve got your listing.").waitFor();
    await p.locator(".approval button").click();
    await click("Go to dashboard");
    await p.getByText("Mira Market").waitFor();
    assert(
      await p.evaluate(() =>
        db.shops
          .find((s) => s.name === "Mira Market")
          .qr.startsWith("data:image/png"),
      ),
    );
    assert.equal(await p.locator("article").count(), 1);
    await p.reload();
    await click("Customer");
    if (process.env.OWNER_FIRST) {
      await click("Choose delivery location");
      await address();
    }
    await click("Mira Market");
    await p.getByText("View brochure").waitFor();
    await p.screenshot({ path: "/private/tmp/localshop.png" });
    await click("Back to shops");
    await p.locator("nav .avatar").click();
    await click("Sign out");
    await p.locator(".signup").waitFor();
    await click("Log in");
    await fill("phone", "+91 " + number);
    await click("Get verification code");
    await fill("code", await p.locator(".sample strong").innerText());
    await click("Verify & continue");
    await p.locator("nav .avatar").click();
    await p.getByRole("heading", { name: "Mira Test" }).waitFor();
    console.log("signup and returning login ok");
  } finally {
    await browser.close();
  }
})();
