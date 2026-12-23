import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
});
const errors = [];
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  await page.goto(process.env.TEST_URL || "http://localhost:3100", {
    waitUntil: "domcontentloaded",
  });
  await page.locator(".gone").waitFor({ state: "attached" });
  await page.waitForTimeout(1200);
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 600],
    [1024, 768],
    [844, 390],
    [768, 1024],
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(150);
    if ([1440, 390, 1366, 768].includes(width))
      await page.screenshot({ path: "test-results/" + width + ".jpg" });
    const title = await page.locator("h1").boundingBox();
    assert(title.height > 130, "Artist name lost display size at " + width);
    assert(
      title.y + title.height <
        (await page.locator(".heroFoot").boundingBox()).y,
      "Title overlaps transport",
    );
    if (width >= 1024)
      assert(
        (await page.locator(".hero-meter .wave i").first().boundingBox())
          .width >= 0.8,
        "Missing wave",
      );
    console.log(width, title);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.setViewportSize({ width: 1280, height: 800 });

  const click = (s) => page.locator(s).first().click();
  assert(await page.locator("audio").evaluate((a) => a.paused));
  await click(".featured button");
  await page.waitForFunction(
    () => document.querySelector("audio").currentTime > 0.1,
  );
  const canvas = page.locator(".portrait canvas");
  await page.waitForTimeout(360);
  if (await canvas.evaluate((node) => node.getContext("webgl") !== null)) {
    assert.equal(await canvas.evaluate((node) => node.style.opacity), "1");
    assert.equal(
      await canvas.evaluate((node) => node.getContext("webgl").getError()),
      0,
    );
  }
  await click(".featured button");
  await page.mouse.move(640, 400);
  await click(".reel-link");
  await page.locator("dialog video").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "hidden" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector(".portrait canvas")).opacity ===
      "0",
  );
  await click(".hamb");
  await click(".menu button:nth-child(3)");
  await page.waitForURL("**/#sound");
  await click(".tracks button:nth-child(2)");
  await page.waitForFunction(() =>
    document.querySelector("audio").currentSrc.endsWith("1.mp3"),
  );
  await click(".stage button");
  await page.locator("dialog video").waitFor();
  assert(await page.locator("audio").evaluate((a) => a.paused));
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "hidden" });
  await click(".strip button");
  await click("button[aria-label='Next image']");
  await click(".close");
  await click(".tour-filter button:nth-child(2)");
  await page.getByText("No past shows listed yet.").waitFor();
  await click(".tour-filter button");
  await page.getByText("No upcoming dates announced.").waitFor();
  for (const link of await page.locator("a.press-file").all()) {
    const download = page.waitForEvent("download");
    await link.click();
    const file = await download;
    assert.equal(await file.failure(), null);
  }
  await click("form button");
  await page.getByText("Check the highlighted fields.").waitFor();
  assert.equal(
    (
      await page.request.post(new URL("/api/booking", page.url()).href, {
        data: {},
      })
    ).status(),
    400,
  );
  await page.route("**/api/booking", (route) =>
    route.fulfill({ status: 503, json: { ok: false } }),
  );
  for (const [name, value] of Object.entries({
    name: "Demo user",
    email: "demo@example.com",
    city: "Mumbai",
    event: "Festival",
    message: "Demo enquiry only",
  }))
    await page.fill('[name="' + name + '"]', value);
  if (await page.getByText("Prepare draft").count()) {
    await click("form button");
    assert.match(
      await page.getByLabel("Booking draft").inputValue(),
      /Demo enquiry only/,
    );
    await page.getByText("Draft ready. Nothing has been sent.").waitFor();
  } else {
    await click("form button");
    await page.getByText(/Online booking is currently unavailable/).waitFor();
    assert.equal(await page.inputValue("[name=city]"), "Mumbai");
    await page.route("**/api/booking", (route) =>
      route.fulfill({ status: 200, json: { ok: true } }),
    );
    await click("form button");
    await page.getByText(/Enquiry submitted/).waitFor();
  }
  assert.deepEqual(errors, []);
  console.log("Interaction checks passed");
} finally {
  await browser.close();
}
