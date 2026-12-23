// A touch-enabled Chromium viewport exercises the mobile-only paths.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
});
try {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:3100");
  await page.waitForSelector(".intro.gone", { state: "attached" });
  const urls = await page.evaluate(() =>
    performance.getEntriesByType("resource").map((r) => r.name),
  );
  assert(
    !urls.some((s) => s.endsWith(".mp3") || s.endsWith(".mp4")),
    "Unexpected initial media request",
  );
  assert(await page.evaluate(() => document.querySelector("audio").paused));
  const tap = (s) => page.locator(s).first().tap();
  await tap(".reel-link");
  await page.waitForFunction(
    () => document.querySelector("dialog video")?.currentTime > 0,
  );
  await page.screenshot({ path: "test-results/mobile-reel.jpg" });
  await tap(".close");
  await tap(".hamb");
  await page.screenshot({ path: "test-results/mobile-menu.jpg" });
  await tap(".menu button:nth-child(3)");
  await page.waitForURL("**/#sound");
  await tap(".tracks button:nth-child(2)");
  await page.waitForFunction(() => !document.querySelector("audio").paused);
  await page.locator("#sound .wave input").focus();
  await page.keyboard.press("End");
  await page.waitForFunction(
    () => document.querySelector("audio").currentTime > 50,
  );
  await tap(".excerpt-options button:first-child");
  await page.waitForFunction(() =>
    document.querySelector("audio").currentSrc.endsWith("0.mp3"),
  );
  await tap(".excerpt-options button:first-child");
  await page.waitForFunction(() =>
    document.querySelector("audio").currentSrc.endsWith("1.mp3"),
  );
  assert(await page.evaluate(() => document.querySelector("audio").paused));
  await tap("#archive .strip button");
  await page.keyboard.press("ArrowRight");
  await page.getByRole("img", { name: "Signal red" }).waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "hidden" });
  await tap("header .pill");
  await page.waitForURL("**/#booking");
  await page.fill("input[name=name]", "Demo");
  await page.locator("form button").first().tap();
  assert.equal(await page.evaluate(() => document.activeElement.name), "email");
  assert.deepEqual(errors, []);
  console.log("Mobile touch, keyboard, media and booking checks passed");
} finally {
  await browser.close();
}
