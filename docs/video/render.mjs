#!/usr/bin/env node
// Renders the tagtag videos: serves the repository, seeks each HTML scene frame by frame in
// headless Chrome, and encodes the frames with FFmpeg.
//
//   node render.mjs                         all four videos
//   node render.mjs --video demo --orient portrait
//   node render.mjs --still 5,20,40         PNG stills in .cache/stills instead of video
//   node render.mjs --serve                 preview server only (add ?play to the URL)
import { spawn, spawnSync } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../..");
const cache = join(here, ".cache");
const out = join(here, "out");

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const fps = Number(flag("fps", 60));
const workers = Number(flag("workers", 4));
const videos = flag("video", "all") === "all" ? ["demo", "marketing"] : [flag("video")];
const orients = flag("orient", "all") === "all" ? ["portrait", "landscape"] : [flag("orient")];
const stills = flag("still", "");

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".ttf": "font/ttf", ".svg": "image/svg+xml" };
function serve() {
  const server = createServer((req, res) => {
    const path = normalize(join(repo, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!path.startsWith(repo) || !existsSync(path) || !statSync(path).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream", "cache-control": "no-store" });
    createReadStream(path).pipe(res);
  });
  return new Promise((done) => server.listen(Number(flag("port", 0)), "127.0.0.1", () => done(server)));
}

function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const shells = join(homedir(), ".cache/puppeteer/chrome-headless-shell");
  if (existsSync(shells)) {
    const versions = readdirSync(shells).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    for (const version of versions.reverse()) {
      const dir = join(shells, version);
      for (const sub of readdirSync(dir)) {
        const bin = join(dir, sub, "chrome-headless-shell");
        if (existsSync(bin)) return bin;
      }
    }
  }
  const app = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (existsSync(app)) return app;
  throw new Error("No Chrome found. Set CHROME_PATH to a Chrome or chrome-headless-shell binary.");
}

// The login screen plays the app's own Taggi clip; the scene draws it from extracted frames.
function loginFrames() {
  const dir = join(cache, "login");
  if (existsSync(join(dir, "f_145.jpg"))) return;
  mkdirSync(dir, { recursive: true });
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", join(repo, "Assets/Resources/Tagtag/Login/Background.mp4"), "-vf", "fps=24", "-q:v", "2", join(dir, "f_%03d.jpg")], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("Could not extract the login clip frames.");
}

async function openScene(browser, base, video, orient) {
  const page = await browser.newPage();
  const size = orient === "portrait" ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 };
  await page.setViewport({ ...size, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error(`[page error] ${e.message}`));
  page.on("console", (m) => m.type() === "error" && console.error(`[console] ${m.text()}`));
  await page.goto(`${base}/docs/video/src/index.html?video=${video}&orient=${orient}`, { waitUntil: "load" });
  await page.evaluate(() => window.__ready);
  return page;
}

const launch = () => {
  const executablePath = chromePath();
  return puppeteer.launch({
    executablePath,
    headless: executablePath.includes("headless-shell") ? "shell" : true,
    args: ["--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-lcd-text"],
  });
};

async function renderStills(base, video, orient, times) {
  const browser = await launch();
  const dir = join(cache, "stills");
  mkdirSync(dir, { recursive: true });
  try {
    const page = await openScene(browser, base, video, orient);
    for (const t of times) {
      await page.evaluate((s) => window.__seek(s), t);
      await page.screenshot({ path: join(dir, `${video}-${orient}-${t.toFixed(2).padStart(6, "0")}.png`) });
    }
  } finally {
    await browser.close();
  }
}

async function renderVideo(base, video, orient) {
  const name = `tagtag-${video}-${orient}`;
  const frames = join(cache, "frames", name);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  mkdirSync(out, { recursive: true });

  const started = Date.now();
  let total = 0;
  let done = 0;
  await Promise.all(
    Array.from({ length: workers }, async (_, w) => {
      const browser = await launch();
      try {
        const page = await openScene(browser, base, video, orient);
        const { duration } = await page.evaluate(() => window.__meta);
        total = Math.round(duration * fps);
        const from = Math.floor((total * w) / workers);
        const to = Math.floor((total * (w + 1)) / workers);
        for (let f = from; f < to; f++) {
          await page.evaluate((s) => window.__seek(s), f / fps);
          await page.screenshot({ path: join(frames, `f_${String(f).padStart(6, "0")}.png`), optimizeForSpeed: true });
          if (++done % 300 === 0) console.log(`  ${name}: ${done}/${total} frames`);
        }
      } finally {
        await browser.close();
      }
    }),
  );
  console.log(`  ${name}: ${total} frames in ${((Date.now() - started) / 1000).toFixed(0)}s, encoding`);

  const target = join(out, `${name}.mp4`);
  const encode = spawn(
    "ffmpeg",
    [
      "-v", "error", "-y", "-framerate", String(fps), "-i", join(frames, "f_%06d.png"),
      "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
      "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-r", String(fps),
      "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
      "-c:a", "aac", "-b:a", "96k", "-shortest", "-movflags", "+faststart", target,
    ],
    { stdio: "inherit" },
  );
  const code = await new Promise((r) => encode.on("close", r));
  if (code !== 0) throw new Error(`FFmpeg failed for ${name}`);
  rmSync(frames, { recursive: true, force: true });
  console.log(`  wrote ${target}`);
}

loginFrames();
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
if (args.includes("--serve")) {
  console.log(`Preview: ${base}/docs/video/src/index.html?video=demo&orient=portrait&play`);
} else {
  try {
    for (const video of videos) {
      for (const orient of orients) {
        if (stills) await renderStills(base, video, orient, stills.split(",").map(Number));
        else await renderVideo(base, video, orient);
      }
    }
  } finally {
    server.close();
  }
}
