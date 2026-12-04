// Render index.html frame by frame (30 fps) with Playwright, then join the frames into a 1080x1920 MP4 with ffmpeg.
// Usage: node render.js [--from=0] [--to=<seconds>] [--frames-only] [--still=<seconds>]
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { chromium } = require("playwright");

const ROOT = __dirname;
const FRAMES = path.join(ROOT, "frames");
const OUT = path.join(ROOT, "output", "peta-dunia-4-negara.mp4");
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; }));

const MIME = { ".html": "text/html", ".js": "application/javascript", ".json": "application/json", ".jpg": "image/jpeg" };
function serve() {
  const server = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r(server)));
}

(async () => {
  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}/index.html?render`;
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("console", m => console.log("[page]", m.text()));
  page.on("pageerror", e => { console.error("[page error]", e); process.exit(1); });
  await page.goto(url);
  await page.evaluate(() => window.ready);
  const { DURATION, FPS } = await page.evaluate(() => ({ DURATION: window.DURATION, FPS: window.FPS }));
  const canvas = page.locator("#view");

  if (args.still) {
    for (const s of String(args.still).split(",")) {
      await page.evaluate(t => window.renderFrame(t), Number(s));
      const f = path.join(ROOT, "output", `still-${s}.png`);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      await canvas.screenshot({ path: f });
      console.log("wrote", f);
    }
    await browser.close(); server.close(); return;
  }

  fs.mkdirSync(FRAMES, { recursive: true });
  const total = Math.round(DURATION * FPS);
  const from = Math.round((Number(args.from) || 0) * FPS);
  const to = args.to ? Math.min(total, Math.round(Number(args.to) * FPS)) : total;
  const t0 = Date.now();
  for (let f = from; f < to; f++) {
    await page.evaluate(t => window.renderFrame(t), f / FPS);
    await canvas.screenshot({ path: path.join(FRAMES, `f${String(f).padStart(5, "0")}.png`) });
    if (f % 30 === 0) console.log(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await browser.close(); server.close();
  if (args["frames-only"]) return;

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const r = spawnSync("ffmpeg", ["-y", "-framerate", String(FPS), "-i", path.join(FRAMES, "f%05d.png"),
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p",
    "-vf", "scale=1080:1920:flags=lanczos,setsar=1", "-r", String(FPS), "-movflags", "+faststart", OUT], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status);
  console.log("wrote", OUT);
})();
